async function loadShifts() {
  const date = el("filter-date").value;
  const sort = el("sort-shifts").value;
  const { ok, data } = await api(`/shifts?date=${date}&sort=${sort}`);
  const body = document.querySelector("#shift-table tbody");

  if (!ok) {
    showMessage(data.error, true);
    body.innerHTML = `<tr><td colspan="6" class="empty">Could not load shifts.</td></tr>`;
    return;
  }
  if (data.length === 0) {
    body.innerHTML = `<tr><td colspan="6" class="empty">No shifts found.</td></tr>`;
    return;
  }

  body.innerHTML = data.map(s => `
    <tr>
      <td>${s.id}</td>
      <td>${escapeHtml(s.staff_name)}</td>
      <td>${escapeHtml(s.shift_date)}</td>
      <td>${escapeHtml(s.start_time)}</td>
      <td>${escapeHtml(s.end_time)}</td>
      <td>
        <div class="actions">
          <a class="btn btn-secondary btn-small" href="shift-edit.html?id=${s.id}">Edit</a>
          <button class="btn btn-danger btn-small" onclick="deleteShift(${s.id})">Delete</button>
        </div>
      </td>
    </tr>`).join("");
}

async function deleteShift(id) {
  if (!confirm("Delete this shift?")) return;
  const { ok, data } = await api("/shifts/" + id, { method: "DELETE" });
  showMessage(data.message || data.error, !ok);
  loadShifts();
}

el("filter-date").addEventListener("change", loadShifts);
el("sort-shifts").addEventListener("change", loadShifts);
el("clear-btn").addEventListener("click", () => {
  el("filter-date").value = "";
  el("sort-shifts").value = "date";
  loadShifts();
});

showFlash();
loadShifts();
