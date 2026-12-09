# Admin Setup

There is **no public admin registration**. The first administrator is created from a trusted machine with the service-role key.

## Create the first admin

```bash
SUPABASE_URL=https://<ref>.supabase.co \
SUPABASE_SECRET_KEY=<secret key> \
NEXT_PUBLIC_SITE_URL=https://www.yourdomain.com \
npm run create-admin -- owner@yourdomain.com "First" "Last"
```

The script:

1. Creates the user (email pre-confirmed, random password) if the email has no account, or finds the existing account.
2. Grants the `admin` role (a `staff_profiles` row is created automatically).
3. Prints a one-time password-recovery link so the admin sets their own password. Don't share or store it.

Then sign in at `/login` — admins and staff land on `/admin`.

## Adding staff (until the Phase 4 staff manager ships)

Have the person register at `/register`, then in the Supabase SQL editor:

```sql
insert into public.user_roles (user_id, role)
select id, 'staff' from public.profiles where lower(email) = lower('staff@yourdomain.com');
```

Assign work by setting `assigned_to` on leads, projects or appointments to the staff member's profile id. Staff only see
records assigned to them, and can only change status/progress fields (enforced in the database).

## Removing access

```sql
delete from public.user_roles where user_id = '<profile id>' and role in ('staff', 'admin');
```

Every role change is recorded in `audit_logs`.

## Security notes

- Keep the secret key out of the browser, chat tools and source control. Rotate it in Supabase if exposed.
- Turn on multi-factor authentication for admin accounts in Supabase Auth.
- Review `audit_logs` periodically: `select * from audit_logs order by created_at desc limit 100;`
