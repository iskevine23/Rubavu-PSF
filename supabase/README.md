# Supabase Schema (`rubavu_psf`)

This portal uses an isolated PostgreSQL schema named **`rubavu_psf`** with strict Row-Level Security (RLS) enabled on every table.

Applied migrations:
1. `create_rubavu_psf_schema` — Creates tables (`role_permissions`, `user_profiles`, `sectors`, `partners`, `district_imihigo`, `partner_action_plans`, `action_plan_linkages`, `members`, `contributions`, `audit_logs`), RBAC helper functions, non-PII public views (`public_partners`, `public_stats`), RLS policies, and PostgREST schema exposure (`pgrst.db_schemas`).
2. `seed_rubavu_psf_data` — Adds `guard_member_self_update()` trigger, `handle_new_auth_user()` trigger (scoped to `raw_user_meta_data.app = 'rubavu_psf'`), role permissions matrix, all 12 Rubavu District Imirenge, and illustrative demo records.

Auth demo accounts (`superadmin@rubavu-demo.rw`, `admin@rubavu-demo.rw`, `member@rubavu-demo.rw`) are seeded directly in Supabase Auth with confirmed emails and linked to `rubavu_psf.user_profiles` without committing credentials to Git.
