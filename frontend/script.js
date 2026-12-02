const API = "http://127.0.0.1:5000";
const JSON_HEADERS = { "Content-Type": "application/json" };
let editingStatus = "Active";

function showMessage(text, isError) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.style.color = isError ? "red" : "green";
}

async function loadStaff() {
  const response = await fetch(API + "/staff");
  const staff = await response.json();
  const body = document.querySelector("#staff-table tbody");
  body.innerHTML = "";
  staff.forEach(s => {
    body.innerHTML += `<tr><td>${s.id}</td><td>${s.name}</td><td>${s.phone}</td><td>${s.role}</td><td>${s.status}</td><td></td></tr>`;
  });
}

document.getElementById("staff-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = document.getElementById("staff-id").value;
  const data = {
    name: document.getElementById("staff-name").value,
    phone: document.getElementById("staff-phone").value,
    role: document.getElementById("staff-role").value,
  };
  if (id) data.status = editingStatus;

  const response = await fetch(id ? API + "/staff/" + id : API + "/staff", {
    method: id ? "PUT" : "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(data),
  });
  const result = await response.json();

  if (response.ok) {
    showMessage(result.message, false);
    event.target.reset();
    document.getElementById("staff-id").value = "";
    editingStatus = "Active";
    loadStaff();
  } else {
    showMessage(result.error, true);
  }
});

loadStaff();

