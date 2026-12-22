# Supabase setup

The repository owns the schema in `migrations/`; do not recreate these tables or buckets manually in the dashboard.

## Apply the initial migration

1. In the Supabase dashboard for `buongslrrofxxwwiavgc`, open **SQL Editor**.
2. Create a new query, paste the contents of `migrations/202612200001_initial_portfolio.sql`, and select **Run** once.
3. Confirm **Table Editor** shows `albums`, `photos`, and `admin_users`; **Storage** shows `portfolio-originals` (private) and `portfolio-public` (public).

The migration enables Row Level Security. Anonymous visitors can only read published photos. No anonymous user can create, alter, or delete portfolio data.

## Bootstrap the owner later

The protected sign-in screen is available at `/admin`. First create or invite your owner user in **Authentication → Users**. Copy that user's UUID, then run this one-time SQL statement with the UUID substituted:

```sql
insert into public.admin_users (user_id)
values ('PASTE_AUTH_USER_UUID_HERE');
```

Do not add a service-role key to `.env.local`, browser code, Git, or chat. The current public site only reads published data with the publishable key.
