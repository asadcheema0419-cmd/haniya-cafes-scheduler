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
    body.innerHTML += `<tr>
      <td>${s.id}</td><td>${s.name}</td><td>${s.phone}</td><td>${s.role}</td><td>${s.status}</td>
      <td>
        <button onclick="editStaff(${s.id})">Edit</button>
        <button onclick="toggleStatus(${s.id})">${s.status === "Active" ? "Make Inactive" : "Make Active"}</button>
        <button onclick="deleteStaff(${s.id})">Delete</button>
      </td></tr>`;
  });
}

async function editStaff(id) {
  const response = await fetch(API + "/staff/" + id);
  const s = await response.json();
  document.getElementById("staff-id").value = s.id;
  document.getElementById("staff-name").value = s.name;
  document.getElementById("staff-phone").value = s.phone;
  document.getElementById("staff-role").value = s.role;
  editingStatus = s.status;
  showMessage("Change the details and press Save Staff", false);
}

async function toggleStatus(id) {
  const response = await fetch(API + "/staff/" + id);
  const s = await response.json();
  s.status = s.status === "Active" ? "Inactive" : "Active";
  await fetch(API + "/staff/" + id, {
    method: "PUT",
    headers: JSON_HEADERS,
    body: JSON.stringify(s),
  });
  loadStaff();
}

async function deleteStaff(id) {
  if (!confirm("Are you sure you want to delete?")) return;
  const response = await fetch(API + "/staff/" + id, { method: "DELETE" });
  const result = await response.json();
  showMessage(result.message || result.error, !response.ok);
  loadStaff();
}


