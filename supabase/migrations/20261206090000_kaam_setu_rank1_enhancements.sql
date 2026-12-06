-- KAAM-SETU Security Hardening & Problem-Statement Schema Alignment Migration
-- 1. Restrict SECURITY DEFINER trigger helper from public REST execution (advisors 0028/0029).
revoke all on function public.rls_auto_enable() from public, anon, authenticated;

-- 2. Prevent customers from reopening withdrawn applications & prevent workers altering accepted rates.
create or replace function private.enforce_application_update_rules()
returns trigger
language plpgsql
set search_path to ''
as $function$
declare
  caller_id uuid := (select auth.uid());
begin
  if caller_id is null then
    return new;
  end if;

  if new.job_id is distinct from old.job_id or new.worker_id is distinct from old.worker_id then
    raise exception 'Application job_id and worker_id cannot be reassigned.';
  end if;

  if caller_id = old.worker_id then
    if new.customer_note is distinct from old.customer_note then
      raise exception 'Workers cannot modify customer review notes.';
    end if;
    if old.status <> 'pending'
       and (
         new.cover_note is distinct from old.cover_note
         or new.proposed_rate_inr is distinct from old.proposed_rate_inr
       ) then
      raise exception 'Application rate and cover note cannot be edited after review.';
    end if;
    if new.status is distinct from old.status then
      if not (old.status in ('pending', 'shortlisted') and new.status = 'withdrawn') then
        raise exception 'Workers can only withdraw pending or shortlisted applications.';
      end if;
    end if;
    return new;
  end if;

  if private.is_job_owner(old.job_id) then
    if old.status = 'withdrawn' then
      raise exception 'Withdrawn applications cannot be modified by customers.';
    end if;
    if new.cover_note is distinct from old.cover_note
       or new.proposed_rate_inr is distinct from old.proposed_rate_inr then
      raise exception 'Customers cannot alter a worker''s cover note or proposed rate.';
    end if;
    if new.status not in ('pending', 'shortlisted', 'accepted', 'rejected') then
      raise exception 'Invalid status transition by customer.';
    end if;
    return new;
  end if;

  raise exception 'Not authorized to update this job application.';
end;
$function$;

-- 3. Protect customer reviews from cross-worker or cross-customer reassignment on update.
create or replace function private.enforce_review_update_rules()
returns trigger
language plpgsql
set search_path to ''
as $function$
declare
  caller_id uuid := (select auth.uid());
begin
  if caller_id is null then
    return new;
  end if;

  if new.worker_id is distinct from old.worker_id
     or new.customer_id is distinct from old.customer_id then
    raise exception 'Review worker_id and customer_id cannot be reassigned.';
  end if;

  return new;
end;
$function$;

drop trigger if exists trg_reviews_rules on public.reviews;
create trigger trg_reviews_rules
  before update on public.reviews
  for each row
  execute function private.enforce_review_update_rules();

-- 4. Optional enriched columns for preferred work type and rich before/after portfolio showcase.
alter table public.worker_profiles
  add column if not exists preferred_work_type text not null default 'Daily Wage';

alter table public.portfolio_items
  add column if not exists work_category text not null default 'Completed Site Project',
  add column if not exists before_photo_url text,
  add column if not exists after_photo_url text,
  add column if not exists video_url text;
