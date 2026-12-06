async function loadStats() {
  const [staff, shifts] = await Promise.all([api("/staff"), api("/shifts")]);
  if (!staff.ok || !shifts.ok) {
    showMessage((staff.data.error || shifts.data.error), true);
    return;
  }
  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
  el("stat-staff").textContent = staff.data.length;
  el("stat-active").textContent = staff.data.filter(s => s.status === "Active").length;
  el("stat-shifts").textContent = shifts.data.length;
  el("stat-today").textContent = shifts.data.filter(s => s.shift_date === today).length;
}

loadStats();
