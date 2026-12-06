// Yeh ek hi file add aur edit dono pages ke liye hai.
const isEdit = document.body.dataset.page === "staff-edit";
const staffId = getParam("id");
const form = el("staff-form");
const submitBtn = form.querySelector("button[type=submit]");

async function loadStaffForEdit() {
  if (!staffId) {
    showMessage("No staff member selected. Go back and press Edit on a staff row.", true);
    submitBtn.disabled = true;
    return;
  }
  const { ok, data } = await api("/staff/" + staffId);
  if (!ok) {
    showMessage(data.error, true);
    submitBtn.disabled = true;
    return;
  }
  el("staff-name").value = data.name;
  el("staff-phone").value = data.phone;
  el("staff-role").value = data.role;
  el("staff-status").value = data.status;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = {
    name: el("staff-name").value,
    phone: el("staff-phone").value,
    role: el("staff-role").value,
  };
  if (isEdit) payload.status = el("staff-status").value;

  const { ok, data } = await api(isEdit ? "/staff/" + staffId : "/staff", {
    method: isEdit ? "PUT" : "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(payload),
  });

  if (ok) {
    setFlash(data.message);
    window.location.href = "staff.html";
  } else {
    showMessage(data.error, true);
  }
});

if (isEdit) loadStaffForEdit();
