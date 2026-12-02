import { mountPlantChecks } from "./modules/plant-checks/plant-checks.js";

const STORAGE_KEY = "dgs_restructure_demo";
const seed = {
  users: [
    { id: "a", username: "admin", password: "2222", name: "Administrator", role: "admin", status: "approved" },
    { id: "o", username: "operator", password: "1111", name: "Operator", role: "operator", status: "approved" }
  ],
  tasks: [],
  inspections: []
};
let db = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || seed;
let me = null;
let mode = "login";
let plantForm = null;
const app = document.querySelector("#app");
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
const makeId = () => Math.random().toString(36).slice(2) + Date.now();
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const statusLabel = status => ({ approved: "Active", pending: "Pending approval", blocked: "Blocked", rejected: "Rejected" }[status] || status);

function auth(message = "") {
  app.innerHTML = `
    <main class="auth card">
      <img class="brand-logo login-logo" src="assets/dgs-logo.webp" alt="DGS – Dynamic Ground Solutions">
      <h1>DGS APP</h1>
      <p class="muted">${mode === "login" ? "Login to your dashboard" : "Register an account; admin approval is required before login."}</p>
      <div class="tabs">
        <button id="login-tab" class="btn ${mode === "login" ? "active" : "secondary"}">Login</button>
        <button id="register-tab" class="btn ${mode === "register" ? "active" : "secondary"}">Register</button>
      </div>
      <form id="auth-form">
        ${mode === "register" ? '<label class="field">Full name<input name="name" autocomplete="name" required></label>' : ""}
        <label class="field">Username<input name="username" autocomplete="username" required></label>
        <label class="field">Password<input name="password" type="password" autocomplete="current-password" required></label>
        ${mode === "register" ? '<label class="field">Confirm password<input name="confirm" type="password" autocomplete="new-password" required></label>' : ""}
        <p class="error">${esc(message)}</p>
        <button class="btn primary full">${mode === "login" ? "Login" : "Submit registration"}</button>
      </form>
      <p class="notice"><b>Demo accounts</b><br>operator / 1111<br>admin / 2222<br>New registrations await admin approval.</p>
    </main>`;
  document.querySelector("#login-tab").onclick = () => { mode = "login"; auth(); };
  document.querySelector("#register-tab").onclick = () => { mode = "register"; auth(); };
  document.querySelector("#auth-form").onsubmit = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const username = String(data.get("username")).trim().toLowerCase();
    const password = String(data.get("password"));
    if (mode === "login") {
      const user = db.users.find(item => item.username === username && item.password === password);
      if (!user) return auth("Incorrect username or password.");
      if (user.status === "blocked") return auth("Your account has been blocked. Please contact an administrator.");
      if (user.status !== "approved") return auth(user.status === "pending" ? "Awaiting admin approval." : "This account is not active.");
      me = user;
      dashboard();
      return;
    }
    if (password !== data.get("confirm")) return auth("Passwords do not match.");
    if (db.users.some(item => item.username === username)) return auth("Username already exists.");
    db.users.push({ id: makeId(), username, password, name: String(data.get("name")).trim(), role: "operator", status: "pending" });
    save();
    mode = "login";
    auth("Registration submitted; wait for admin approval.");
  };
}

function frame(content, section = "") {
  const isAdmin = me.role === "admin";
  app.innerHTML = `
    <header class="topbar">
      <div class="topbar-brand"><img class="brand-logo header-logo" src="assets/dgs-logo.webp" alt="DGS – Dynamic Ground Solutions"><strong>DGS APP</strong></div>
      <nav class="topbar-actions">
        ${isAdmin ? `<button class="btn ${section === "users" ? "active" : "secondary"}" id="user-menu">User profiles</button>` : ""}
        <span class="signed-in">${esc(me.name)}</span>
        <button id="logout" class="btn return">↩ Return to login</button>
      </nav>
    </header>
    <main class="page">${content}</main>`;
  document.querySelector("#logout").onclick = () => { me = null; auth(); };
  document.querySelector("#user-menu")?.addEventListener("click", userManagement);
}

function taskMarkup(task) {
  return `<div class="task-row"><div><b>${esc(task.title)}</b><div class="meta">${esc(task.desc)} ${task.due ? "· Due " + esc(task.due) : ""}</div></div>${task.done ? '<span class="status active-status">Complete</span>' : `<button class="btn secondary" data-done="${esc(task.id)}">Mark complete</button>`}</div>`;
}

function dashboard() {
  const isAdmin = me.role === "admin";
  const mine = db.tasks.filter(task => task.to === me.id);
  const pending = db.users.filter(user => user.status === "pending");
  frame(`
    <section class="page-heading"><p class="eyebrow">DYNAMIC GROUND SOLUTIONS</p><h1>${isAdmin ? "Admin dashboard" : "Your dashboard"}</h1><p class="muted">Welcome, ${esc(me.name)}</p></section>
    <section class="card"><div class="section-heading"><h2>My To Do List</h2></div>${mine.length ? mine.map(taskMarkup).join("") : '<div class="empty">No tasks assigned.</div>'}</section>
    <section class="card"><div class="section-heading"><h2>Available apps</h2></div><div class="app-tile"><div><h3>PUWER Plant Checks</h3><p>Daily plant inspections, defects and reporting.</p></div><button id="open-plant" class="btn primary">Open Plant Checks</button></div><div class="app-tile muted-tile"><div><h3>More apps</h3><p>Additional modules can be added here.</p></div><span class="status">Coming soon</span></div></section>
    ${isAdmin ? `
      <section class="card"><div class="section-heading"><h2>Pending registrations</h2><span class="count">${pending.length}</span></div>${pending.length ? pending.map(user => `<div class="user-row"><div><b>${esc(user.name)}</b><div class="meta">${esc(user.username)} · Operator</div></div><div class="row-actions"><button class="btn primary" data-approve="${esc(user.id)}">Approve</button><button class="btn danger" data-reject="${esc(user.id)}">Reject</button></div></div>`).join("") : '<div class="empty">No pending registrations.</div>'}</section>
      <section class="card"><h2>Assign a task</h2><form id="task-form" class="form-grid"><label class="field">Task<input name="title" required></label><label class="field">Assign to<select name="to">${db.users.filter(user => user.role === "operator" && user.status === "approved").map(user => `<option value="${esc(user.id)}">${esc(user.name)} (${esc(user.username)})</option>`).join("")}</select></label><label class="field span-all">Description<textarea name="desc"></textarea></label><label class="field">Due date<input name="due" type="date"></label><div class="form-submit"><button class="btn primary">Assign task</button></div></form></section>` : ""}
  `);
  document.querySelectorAll("[data-done]").forEach(button => button.onclick = () => { const task = db.tasks.find(item => item.id === button.dataset.done); task.done = true; save(); dashboard(); });
  document.querySelector("#open-plant").onclick = openPlantChecks;
  if (isAdmin) {
    document.querySelectorAll("[data-approve]").forEach(button => button.onclick = () => { db.users.find(user => user.id === button.dataset.approve).status = "approved"; save(); dashboard(); });
    document.querySelectorAll("[data-reject]").forEach(button => button.onclick = () => { db.users.find(user => user.id === button.dataset.reject).status = "rejected"; save(); dashboard(); });
    document.querySelector("#task-form").onsubmit = event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      if (!data.get("to")) return alert("There are no active operator accounts to assign this task to.");
      db.tasks.push({ id: makeId(), title: data.get("title"), desc: data.get("desc"), due: data.get("due"), to: data.get("to"), done: false });
      save(); dashboard();
    };
  }
}

function userManagement() {
  if (!me || me.role !== "admin") return dashboard();
  const users = [...db.users].sort((a, b) => a.name.localeCompare(b.name));
  frame(`
    <section class="page-heading"><p class="eyebrow">ADMINISTRATION</p><h1>User profiles</h1><p class="muted">View accounts, reset passwords and manage access.</p></section>
    <section class="card"><div class="section-heading"><h2>All users</h2><span class="count">${users.length}</span></div>
      <div class="table-wrap"><table class="users-table"><thead><tr><th>Name</th><th>Username</th><th>Role</th><th>Account status</th><th>Actions</th></tr></thead><tbody>
      ${users.map(user => `<tr><td data-label="Name"><strong>${esc(user.name)}</strong></td><td data-label="Username">${esc(user.username)}</td><td data-label="Role">${user.role === "admin" ? "Administrator" : "Operator"}</td><td data-label="Account status"><span class="status ${user.status === "approved" ? "active-status" : user.status === "blocked" ? "blocked-status" : user.status === "pending" ? "pending-status" : "rejected-status"}">${esc(statusLabel(user.status))}</span></td><td data-label="Actions"><div class="row-actions">${user.status !== "pending" && user.status !== "rejected" ? `<button class="btn secondary" data-reset="${esc(user.id)}">Reset password</button>` : ""}${user.id !== me.id && user.role !== "admin" && user.status !== "pending" && user.status !== "rejected" ? `<button class="btn ${user.status === "blocked" ? "primary" : "danger"}" data-block="${esc(user.id)}">${user.status === "blocked" ? "Restore access" : "Block access"}</button>` : ""}${user.status === "pending" ? `<button class="btn primary" data-approve="${esc(user.id)}">Approve</button><button class="btn danger" data-reject="${esc(user.id)}">Reject</button>` : ""}</div></td></tr>`).join("")}
      </tbody></table></div>
    </section>
    <section class="card security-note"><h3>Password privacy</h3><p>Administrators cannot view existing passwords. A reset replaces the user's password with a new temporary password chosen by the administrator. The user should change it after signing in.</p></section>
    <button id="back-dashboard" class="btn secondary">← Back to dashboard</button>
  `, "users");
  document.querySelector("#back-dashboard").onclick = dashboard;
  document.querySelectorAll("[data-reset]").forEach(button => button.onclick = () => {
    const user = db.users.find(item => item.id === button.dataset.reset);
    const newPassword = window.prompt(`Enter a new temporary password for ${user.name} (${user.username}). The existing password will not be shown.`);
    if (newPassword === null) return;
    if (newPassword.trim().length < 4) return alert("Please enter a temporary password with at least 4 characters.");
    user.password = newPassword;
    user.mustChangePassword = true;
    save();
    alert(`Temporary password set for ${user.name}. Share it with them securely.`);
    userManagement();
  });
  document.querySelectorAll("[data-block]").forEach(button => button.onclick = () => {
    const user = db.users.find(item => item.id === button.dataset.block);
    if (user.status === "blocked") {
      user.status = "approved";
    } else {
      if (!confirm(`Block ${user.name} (${user.username}) from accessing the app?`)) return;
      user.status = "blocked";
    }
    save(); userManagement();
  });
  document.querySelectorAll("[data-approve]").forEach(button => button.onclick = () => { db.users.find(user => user.id === button.dataset.approve).status = "approved"; save(); userManagement(); });
  document.querySelectorAll("[data-reject]").forEach(button => button.onclick = () => { db.users.find(user => user.id === button.dataset.reject).status = "rejected"; save(); userManagement(); });
}

function openPlantChecks() {
  frame('<button id="back-dashboard" class="btn secondary">← Dashboard</button><div id="plant-host"></div>');
  document.querySelector("#back-dashboard").onclick = () => { plantForm?.destroy?.(); dashboard(); };
  plantForm = mountPlantChecks("#plant-host", {
    onSave: data => { db.inspections.push({ ...data, id: makeId(), user: me.id }); save(); alert("Plant check saved in this browser prototype."); dashboard(); },
    onCancel: dashboard
  });
}

auth();
