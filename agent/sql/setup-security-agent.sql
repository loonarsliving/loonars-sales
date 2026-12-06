-- =====================================================================
-- Security Agent — akses database HANYA-BACA (read-only)
-- =====================================================================
-- BELUM DITERAPKAN. Ini perubahan database produksi: owner yang
-- memutuskan & menjalankannya (Supabase Dashboard → SQL Editor),
-- satu kali per project:
--   * svcmybsziaelwwdrnzcv  (loonars-private-living: villa, MK Connect, Istri, loonars)
--   * gluoioiimapyhchdasfl  (mkh-properti / loonars2)
--
-- Desain hemat & aman:
--   * Agent login sebagai role `security_agent_ro` yang TIDAK punya akses
--     ke tabel apa pun. Satu-satunya hak: EXECUTE satu fungsi
--     `security_agent.snapshot()`.
--   * Fungsi itu mengembalikan ANGKA & NAMA saja (tanpa email, IP, isi
--     pesan, atau data tamu) dalam SATU panggilan per run.
--   * Role dikunci read-only + statement_timeout 5 detik, maks 2 koneksi.
--
-- Setelah menjalankan file ini, set password di SQL Editor (JANGAN
-- disimpan di repo):
--   alter role security_agent_ro password '<password-acak-panjang>';
-- lalu isi secret GitHub `DB_URL_MAIN` / `DB_URL_MKH` dengan connection
-- string pooler (Session mode, port 5432), username
-- `security_agent_ro.<project-ref>`.
-- =====================================================================

create schema if not exists security_agent;
revoke all on schema security_agent from public;

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'security_agent_ro') then
    create role security_agent_ro login noinherit connection limit 2;
  end if;
end $$;

alter role security_agent_ro set default_transaction_read_only = on;
alter role security_agent_ro set statement_timeout = '5s';
alter role security_agent_ro set idle_in_transaction_session_timeout = '10s';

create or replace function security_agent.snapshot()
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $fn$
declare
  result jsonb;
  extra  jsonb;
begin
  select jsonb_build_object(
    'generated_at', now(),

    -- Semua job pg_cron + status run terakhir. job_run_details dibatasi
    -- 7 hari ke belakang (sesuai prune harian) supaya query tetap ringan.
    'cron_jobs', coalesce((
      select jsonb_agg(jsonb_build_object(
        'jobid', j.jobid,
        'jobname', j.jobname,
        'schedule', j.schedule,
        'active', j.active,
        'command', left(j.command, 2000),
        'last_run', r.last_run,
        'last_status', r.last_status,
        'fails_24h', coalesce(r.fails_24h, 0),
        'last_fail_msg', left(r.last_fail_msg, 200)
      ) order by j.jobname)
      from cron.job j
      left join lateral (
        select
          max(d.start_time) as last_run,
          (array_agg(d.status order by d.start_time desc))[1] as last_status,
          count(*) filter (where d.status = 'failed'
                             and d.start_time > now() - interval '24 hours') as fails_24h,
          (array_agg(d.return_message order by d.start_time desc)
             filter (where d.status = 'failed'))[1] as last_fail_msg
        from cron.job_run_details d
        where d.jobid = j.jobid
          and d.start_time > now() - interval '7 days'
      ) r on true
    ), '[]'::jsonb),

    -- Nama fungsi di schema public, untuk cek apakah cron memanggil
    -- fungsi yang sudah dihapus.
    'public_functions', coalesce((
      select jsonb_agg(distinct p.proname)
      from pg_proc p
      where p.pronamespace = 'public'::regnamespace
    ), '[]'::jsonb),

    -- Tabel di schema public tanpa RLS = bisa dibaca/diubah lewat anon key.
    'tables_without_rls', coalesce((
      select jsonb_agg(c.relname order by c.relname)
      from pg_class c
      where c.relnamespace = 'public'::regnamespace
        and c.relkind in ('r', 'p')
        and not c.relrowsecurity
    ), '[]'::jsonb)
  ) into result;

  -- Hasil panggilan HTTP keluar (pg_net) 24 jam terakhir, hanya angka.
  -- Dinamis karena tidak semua project memasang pg_net.
  if to_regclass('net._http_response') is not null then
    execute $q$
      select coalesce(jsonb_agg(jsonb_build_object('status', s, 'count', n)), '[]'::jsonb)
      from (
        select coalesce(status_code::text, 'timeout/error') as s, count(*) as n
        from net._http_response
        where created > now() - interval '24 hours'
        group by 1
      ) x
    $q$ into extra;
    result := result || jsonb_build_object('http_24h', extra);

    -- Contoh error per kelompok (status + potongan pesan) dan menit
    -- kejadiannya, supaya agent bisa mencocokkan ke jadwal cron pengirimnya.
    -- Angka diganti '#' agar pesan sejenis terkelompok; dipotong 160 karakter.
    execute $q$
      select coalesce(jsonb_agg(x order by x.n desc), '[]'::jsonb)
      from (
        select coalesce(status_code::text, 'timeout/error') as status,
               left(regexp_replace(coalesce(nullif(error_msg, ''), content, ''), '[0-9]+(\.[0-9]+)?', '#', 'g'), 160) as sample,
               count(*) as n,
               jsonb_agg(distinct extract(minute from created)::int) as minutes,
               jsonb_agg(distinct extract(hour from created)::int) as hours
        from net._http_response
        where created > now() - interval '24 hours'
          and (status_code is null or status_code >= 500)
        group by 1, 2
        order by 3 desc
        limit 5
      ) x
    $q$ into extra;
    result := result || jsonb_build_object('http_errors', extra);
  end if;

  -- Percobaan login gagal (hanya angka, tanpa email/IP). Dinamis karena
  -- tabel ini hanya ada di project utama.
  if to_regclass('public.mkc_login_attempts') is not null then
    execute $q$
      select jsonb_build_object(
        'failed_24h', (select count(*) from public.mkc_login_attempts
                       where not success and attempted_at > now() - interval '24 hours'),
        'max_failed_from_one_ip_1h', coalesce((
          select max(n) from (
            select count(*) n
            from public.mkc_login_attempts
            where not success and attempted_at > now() - interval '1 hour'
            group by ip_address
          ) t
        ), 0)
      )
    $q$ into extra;
    result := result || jsonb_build_object('login_failures', extra);
  end if;

  return result;
end;
$fn$;

revoke all on function security_agent.snapshot() from public;
grant usage on schema security_agent to security_agent_ro;
grant execute on function security_agent.snapshot() to security_agent_ro;

-- Untuk mencabut seluruhnya:
--   drop function security_agent.snapshot(); drop schema security_agent;
--   drop role security_agent_ro;
