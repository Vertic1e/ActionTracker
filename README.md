# ActionTracker

A server-backed project-management workspace for security assessment, penetration testing, OS hardening, and remediation coordination.

## Production architecture

- Static front end with Vercel serverless API routes under `/api`.
- PostgreSQL stores accounts, server-side sessions, invitation records, the shared workspace, and login throttling records.
- Project and workspace APIs require an authenticated session. Role checks are enforced in the API, not trusted from the browser.
- Admins manage projects, inventory, settings, and accounts. Normal users can update checklist work and their own activity logs.
- Signed-in users can invite collaborators to the single shared workspace. Invited accounts receive normal-user access to the whole workspace; invitations do not support project-specific visibility or administrator access.

## Required deployment configuration

This app is **fail-closed**: it will not load workspace data unless the database and account are configured.

1. Import the repository into Vercel (framework preset **Other**, project root at the repository root; no front-end build command is needed).
2. Provision a managed PostgreSQL database with TLS and backups, and add its connection string as `DATABASE_URL` in Vercel Environment Variables.
3. Set `BOOTSTRAP_ADMIN_EMAIL` and a unique `BOOTSTRAP_ADMIN_PASSWORD` in Vercel Environment Variables. `BOOTSTRAP_ADMIN_NAME` is optional (defaults to “Workspace administrator”). Use a strong password of at least 14 characters and never put the value in source control or chat.
4. Deploy. When no active administrator exists, the server attempts to insert the bootstrap account if its email is not already registered. The bootstrap account must change its temporary password on first sign-in.
5. The administrator can provision accounts from **User access**, or any signed-in user can open **Invite people** to create a single-use invitation link. The invited person chooses their name and password when accepting; invitations always create normal-user accounts and expire after seven days. The link is displayed once, so copy it and share it directly with the intended person using an approved secure channel. No email provider is configured, and the app does not send invitation emails. An invited account joins the shared workspace and can see its projects and records; per-project access restrictions are not implemented.
6. **Before sharing a preview URL**, enable Vercel **Deployment Protection** for all Preview deployments (Vercel Authentication or an approved trusted-IP policy). This blocks unauthenticated visitors from reaching the preview itself. App sign-in separately protects workspace data and APIs.

`vercel.json` sets a restrictive Content Security Policy and browser security headers. Do not commit `.env.local`; it is ignored by Git. `.env.example` lists the required variable names without values.

## Local development

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` and fill in a PostgreSQL connection string and a bootstrap admin account using local environment secrets.
3. Run `npm run dev` and open `http://localhost:4173`.

The local server serves only the public front-end files; it never exposes source, environment files, or the `lib`/`api` directories as static content. Without `DATABASE_URL`, APIs return an unavailable response; if no account has been provisioned, sign-in cannot succeed and workspace data remains inaccessible.

Run `npm test` for API authorization and browser-flow integration tests. They use an isolated in-memory PostgreSQL-compatible test database and never contact a configured production database.

## Security controls

- Passwords are salted and hashed with scrypt; plaintext passwords are not stored.
- Server-side random session tokens are stored as hashes in PostgreSQL and issued in `HttpOnly`, `SameSite=Strict`, `Secure` cookies on HTTPS. Sessions expire after eight hours and are revoked on logout, account disable, or password change.
- Password rotation is required for the bootstrap administrator and newly provisioned users.
- Login attempts are rate limited independently by account and client over a rolling window; state-changing requests require same-origin checks.
- Invitation secrets contain 256 bits of randomness, are stored only as SHA-256 hashes, expire after seven days, and can be revoked or accepted once. Acceptance is transactional and can create only a normal-user account; disabling an inviter revokes their pending links.
- The API enforces roles and protects project, inventory, user, invitation, and activity ownership changes. Workspace revisions prevent silent overwrites between sessions.
- No password-reset email, MFA, SSO, or per-client/tenant isolation is implemented yet. Complete a security review and configure monitoring, backups, and operational account recovery before handling sensitive client records.

Do not store passwords, API tokens, or sensitive exploit payloads in project notes or inventory fields.
