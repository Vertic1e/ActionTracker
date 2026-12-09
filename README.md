# ActionTracker

A lightweight project-management workspace for security assessment, penetration testing, OS hardening, and remediation coordination.

## Run locally

No build step or third-party dependencies are required. From the repository root, start a static server:

```bash
python3 -m http.server 4173 --bind 0.0.0.0
```

Open `http://localhost:4173` in your browser.

## Features

- Project board and 6-week Gantt schedule with project/task dates, status colors, and a current-day marker.
- Status-aging alerts for non-complete projects, with an admin-configurable threshold (3, 7, 14, or 30 days).
- Role-aware preview sign-in for normal user and admin; admin can manage projects and inventory, while users can work on checklists and activity logs.
- Filterable task checklist, activity timeline, and asset inventory.
- Custom-period or one-click weekly reports grouped by project and task, with copy and Markdown download.
- Browser `localStorage` persistence for workspace data; no backend or external service is used.
- Sample records to make the first-run experience useful. Edit or delete them as needed.

## Preview sign-ins

- Normal user: `user@actiontracker.local` / `User123!`
- Admin: `admin@actiontracker.local` / `Admin123!`

## Security and privacy limitations

This is a local prototype. The role checks and demo credentials are implemented in browser JavaScript and are **not a security boundary**; there is no server-side identity, authorization, or shared-user data store. Do not use the demo credentials or enter real client data, passwords, API tokens, or sensitive exploit payloads. A production deployment needs server-side authentication, authorization, secure session handling, and an appropriate data store. Clearing browser site data removes the local workspace. The included sample hostnames and IP ranges are synthetic documentation examples.
