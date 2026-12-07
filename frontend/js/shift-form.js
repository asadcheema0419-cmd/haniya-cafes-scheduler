// Yeh ek hi file add aur edit dono pages ke liye hai.
const isEdit = document.body.dataset.page === "shift-edit";
const shiftId = getParam("id");
const form = el("shift-form");
const submitBtn = form.querySelector("button[type=submit]");

async function init() {
  // Dropdown ma sirf Active staff
  const staff = await api("/staff?status=Active&sort=name");
  if (!staff.ok) {
    showMessage(staff.data.error, true);
    submitBtn.disabled = true;
    return;
  }
  const select = el("shift-staff");
  select.innerHTML = staff.data
    .map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
    .join("");

  if (staff.data.length === 0) {
    showMessage("There is no active staff member. Add or activate a staff member first.", true);
    submitBtn.disabled = true;
    return;
  }

  if (!isEdit) return;

  if (!shiftId) {
    showMessage("No shift selected. Go back and press Edit on a shift row.", true);
    submitBtn.disabled = true;
    return;
  }

  // Backend ma ek shift ka alag address nahi hai, is liye list ma se dhundte hain
  const all = await api("/shifts");
  if (!all.ok) {
    showMessage(all.data.error, true);
    submitBtn.disabled = true;
    return;
  }
  const shift = all.data.find(s => String(s.id) === String(shiftId));
  if (!shift) {
    showMessage("Shift not found", true);
    submitBtn.disabled = true;
    return;
  }

  // Agar is shift ka staff Inactive hai to dropdown ma alag se dikhao
  if (!staff.data.some(s => s.id === shift.staff_id)) {
    select.innerHTML += `<option value="${shift.staff_id}">${escapeHtml(shift.staff_name)} (inactive)</option>`;
  }
  select.value = shift.staff_id;
  el("shift-date").value = shift.shift_date;
  el("shift-start").value = shift.start_time;
  el("shift-end").value = shift.end_time;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = {
    staff_id: el("shift-staff").value,
    shift_date: el("shift-date").value,
    start_time: el("shift-start").value,
    end_time: el("shift-end").value,
  };

  const { ok, data } = await api(isEdit ? "/shifts/" + shiftId : "/shifts", {
    method: isEdit ? "PUT" : "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(payload),
  });

  if (ok) {
    setFlash(data.message);
    window.location.href = "shifts.html";
  } else {
    showMessage(data.error, true);
  }
});

init();
