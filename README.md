# DGS App restructure prototype

## Included
- Updated DGS branding using the supplied DGS Identity logo (`assets/dgs-logo.webp`)
- Login and registration screens
- Separate operator and administrator dashboards
- Admin approval/rejection of new registrations
- Operator task list and admin task assignment
- Plant Checks module
- Admin User Profiles screen: view names, usernames, roles and account status; set a new temporary password; block and restore operator access
- DGS green colour scheme based on the supplied DGS Plant Checks screenshot

## Demo accounts
- Operator: `operator` / `1111`
- Administrator: `admin` / `2222`

## Important prototype limitations
This is a front-end demonstration only. Data is stored in each browser's `localStorage`, so users do not share accounts or updates across devices. Passwords are stored in browser storage and are not protected. The admin interface never displays existing passwords, but its reset function changes the local prototype password only. Blocking is also local to that browser and can be bypassed by someone with browser-storage access.

**Do not use this prototype for real staff accounts, sensitive information or live inspections.** Before production, implement Supabase Auth password reset, server-enforced account status, Row Level Security, and admin-only server-side authorization. Never store passwords in an application table or expose privileged credentials in front-end code.

## Run locally
Because this project uses JavaScript modules, serve it over HTTP rather than opening `index.html` directly. With Python installed, run `python -m http.server 8000` in this folder and visit `http://localhost:8000`. It can also be published with GitHub Pages from the repository root.

## GitHub upload structure
Upload the contents of this folder to the repository root, preserving the `modules/plant-checks/` folder structure.
