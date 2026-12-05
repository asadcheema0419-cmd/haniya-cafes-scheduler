const API = "http://127.0.0.1:5000";
const JSON_HEADERS = { "Content-Type": "application/json" };

function el(id) {
  return document.getElementById(id);
}

// Special characters ko safe banata hai (XSS se bachata hai)
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function showMessage(text, isError) {
  const box = el("message");
  if (!box) return;
  box.textContent = text;
  box.className = "alert " + (isError ? "alert-error" : "alert-success");
  box.hidden = false;
}

// Redirect ke baad agle page par message dikhane ke liye
function setFlash(text) {
  sessionStorage.setItem("flash", text);
}

function showFlash() {
  const text = sessionStorage.getItem("flash");
  if (text) {
    sessionStorage.removeItem("flash");
    showMessage(text, false);
  }
}

function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

// Backend se baat karne ka ek hi function
async function api(path, options = {}) {
  try {
    const response = await fetch(API + path, options);
    const data = await response.json();
    return { ok: response.ok, data };
  } catch (error) {
    return { ok: false, data: { error: "Cannot reach the server. Is the backend running?" } };
  }
}

function renderNav() {
  const page = document.body.dataset.page || "";
  const link = (href, label, active) =>
    `<a href="${href}" class="${active ? "active" : ""}">${label}</a>`;
  el("navbar").className = "navbar";
  el("navbar").innerHTML = `
    <a class="brand" href="index.html">Haniya <span>Cafes</span></a>
    <nav class="nav-links">
      ${link("index.html", "Home", page === "home")}
      ${link("staff.html", "Staff", page.startsWith("staff"))}
      ${link("shifts.html", "Shifts", page.startsWith("shift"))}
    </nav>`;
}

renderNav();
