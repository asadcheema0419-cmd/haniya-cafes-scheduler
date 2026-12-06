async function loadStaff() {
  const search = encodeURIComponent(el("search").value);
  const status = el("filter-status").value;
  const sort = el("sort-staff").value;
  const { ok, data } = await api(`/staff?search=${search}&status=${status}&sort=${sort}`);
  const body = document.querySelector("#staff-table tbody");

  if (!ok) {
    showMessage(data.error, true);
    body.innerHTML = `<tr><td colspan="6" class="empty">Could not load staff.</td></tr>`;
    return;
  }
  if (data.length === 0) {
    body.innerHTML = `<tr><td colspan="6" class="empty">No staff members found.</td></tr>`;
    return;
  }

  body.innerHTML = data.map(s => `
    <tr>
      <td>${s.id}</td>
      <td>${escapeHtml(s.name)}</td>
      <td>${escapeHtml(s.phone)}</td>
      <td>${escapeHtml(s.role)}</td>
      <td><span class="badge ${s.status === "Active" ? "badge-active" : "badge-inactive"}">${escapeHtml(s.status)}</span></td>
      <td>
        <div class="actions">
          <a class="btn btn-secondary btn-small" href="staff-edit.html?id=${s.id}">Edit</a>
          <button class="btn btn-secondary btn-small" onclick="toggleStatus(${s.id})">${s.status === "Active" ? "Make Inactive" : "Make Active"}</button>
          <button class="btn btn-danger btn-small" onclick="deleteStaff(${s.id})">Delete</button>
        </div>
      </td>
    </tr>`).join("");
}

async function toggleStatus(id) {
  const one = await api("/staff/" + id);
  if (!one.ok) { showMessage(one.data.error, true); return; }
  const s = one.data;
  s.status = s.status === "Active" ? "Inactive" : "Active";
  const { ok, data } = await api("/staff/" + id, {
    method: "PUT",
    headers: JSON_HEADERS,
    body: JSON.stringify(s),
  });
  showMessage(ok ? "Status changed to " + s.status : data.error, !ok);
  loadStaff();
}

async function deleteStaff(id) {
  if (!confirm("Are you sure you want to delete this staff member?")) return;
  const { ok, data } = await api("/staff/" + id, { method: "DELETE" });
  showMessage(data.message || data.error, !ok);
  loadStaff();
}

el("search").addEventListener("input", loadStaff);
el("filter-status").addEventListener("change", loadStaff);
el("sort-staff").addEventListener("change", loadStaff);
el("clear-btn").addEventListener("click", () => {
  el("search").value = "";
  el("filter-status").value = "";
  el("sort-staff").value = "name";
  loadStaff();
});

showFlash();
loadStaff();
