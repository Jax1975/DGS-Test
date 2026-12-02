# DGS App restructure prototype

Test logins: admin / 2222 and operator / 1111.

Includes login, registration requests, admin approval/rejection, separate role dashboards, personal To Do List, admin task assignment, Available Apps and integrated Plant Checks form.

Run from this folder with `python -m http.server 8000`, then open `http://localhost:8000`.

IMPORTANT: prototype only. User/passwords, approvals, tasks and inspection records are stored in browser localStorage. They are not secure, are not shared across devices and are not protected server-side. Do not deploy for real staff or data. Production requires Supabase Auth, database persistence, RLS and server-side role/approval enforcement. Registration defaults to Operator; users cannot self-register as admin.
