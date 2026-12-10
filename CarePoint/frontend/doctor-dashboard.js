/* =========================================================
   DOCTOR DASHBOARD
   There is no server in Phase 1, so all pages share data through
   localStorage (the browser's small built-in storage).

   SHARED DATA (tell your teammates to use the same keys):

   "currentUser"  -> saved by the Login page
       { id: "d1", name: "Ahmed", role: "doctor" }

   "appointments" -> saved by the Patient Booking page
       [ { id, doctorId, patientName, patientAge, patientPhone,
           date: "2026-12-01", time: "10:30", reason,
           status: "booked" | "done" | "cancelled", cancelReason } ]

   "availability_<doctorId>" -> saved HERE, read by Booking page
       { days: [0,1,2], start: "09:00", end: "14:00", slotMinutes: 30 }

   "dayoffs_<doctorId>" -> saved HERE, read by Booking page
       [ { date: "2026-12-05", reason: "..." } ]

   "profile_<doctorId>" -> saved HERE, can be shown on a doctors list page
   ========================================================= */


/* ---------- Small helpers ---------- */

// Read something from localStorage (or return a default value)
function load(key, defaultValue) {
  let saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : defaultValue;
}

// Save something to localStorage
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Date as "YYYY-MM-DD" (local time). addDays lets us get tomorrow, etc.
function dateString(addDays = 0) {
  let d = new Date();
  d.setDate(d.getDate() + addDays);
  let month = String(d.getMonth() + 1).padStart(2, "0");
  let day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// "2026-12-01" -> "Tue, 1 Dec"
function prettyDate(str) {
  let d = new Date(str + "T00:00");
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

// "14:30" -> "2:30 PM"
function prettyTime(str) {
  let [h, m] = str.split(":").map(Number);
  let ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, "0")} ${ampm}`;
}

// Stop patients' text from breaking the page (e.g. a name like "<b>")
function safe(text) {
  let div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

// Small pop-up message
function showToast(message) {
  let toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}


/* ---------- 1. Who is logged in ---------- */

let currentUser = load("currentUser", null);

// For testing before the Login page is ready: use a demo doctor
if (!currentUser) {
  currentUser = { id: "d1", name: "Ahmed", role: "doctor" };
  save("currentUser", currentUser);
}

let doctorId = currentUser.id;
let today = dateString(0);

document.getElementById("doctor_name").textContent = currentUser.name;
document.getElementById("today_date").textContent =
  new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });


/* ---------- Demo patients (only if nobody booked yet) ---------- */
// Delete this part when the Booking page is ready.

if (!localStorage.getItem("appointments")) {
  save("appointments", [
    { id: 1, doctorId: "d1", patientName: "Mona Hassan",   patientAge: 34, patientPhone: "01012345678", date: dateString(0),  time: "09:30", reason: "Chest pain",       status: "booked" },
    { id: 2, doctorId: "d1", patientName: "Omar Khaled",   patientAge: 52, patientPhone: "01198765432", date: dateString(0),  time: "10:00", reason: "Follow-up visit",  status: "booked" },
    { id: 3, doctorId: "d1", patientName: "Sara Mahmoud",  patientAge: 27, patientPhone: "01234567890", date: dateString(0),  time: "11:30", reason: "Blood test results", status: "booked" },
    { id: 4, doctorId: "d1", patientName: "Youssef Adel",  patientAge: 41, patientPhone: "01055544433", date: dateString(1),  time: "09:00", reason: "High blood pressure", status: "booked" },
    { id: 5, doctorId: "d1", patientName: "Nour Ibrahim",  patientAge: 19, patientPhone: "01122233344", date: dateString(2),  time: "12:00", reason: "Headache",         status: "booked" },
    { id: 6, doctorId: "d1", patientName: "Karim Fathy",   patientAge: 60, patientPhone: "01566677788", date: dateString(-1), time: "10:30", reason: "Check-up",         status: "done" }
  ]);
}


/* ---------- 2. Tabs ---------- */

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
  });
});


/* ---------- 3. Dark mode ---------- */

let themeButton = document.getElementById("theme_toggle");

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  themeButton.textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
}

applyTheme(load("theme", "light"));

themeButton.addEventListener("click", () => {
  let newTheme = document.body.classList.contains("dark") ? "light" : "dark";
  save("theme", newTheme);
  applyTheme(newTheme);
});


/* ---------- 4. Log out ---------- */

document.getElementById("logout_btn").addEventListener("click", () => {
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";   // the Login page your teammate builds
});


/* ---------- 5. My Patients (appointments) ---------- */

let listBox = document.getElementById("appointment_list");
let filterSelect = document.getElementById("filter_select");
let searchInput = document.getElementById("search_input");

// Only this doctor's appointments, sorted by date then time
function myAppointments() {
  return load("appointments", [])
    .filter(a => a.doctorId === doctorId)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}

function renderAppointments() {
  let all = myAppointments();

  // --- stats ---
  document.getElementById("stat_today").textContent =
    all.filter(a => a.date === today && a.status === "booked").length;
  document.getElementById("stat_upcoming").textContent =
    all.filter(a => a.date > today && a.status === "booked").length;
  document.getElementById("stat_done").textContent =
    all.filter(a => a.status === "done").length;
  document.getElementById("stat_cancelled").textContent =
    all.filter(a => a.status === "cancelled").length;

  // --- next patient banner ---
  let next = all.find(a => a.date === today && a.status === "booked");
  document.getElementById("next_patient").innerHTML = next
    ? `<strong>Next patient:</strong> ${safe(next.patientName)} at ${prettyTime(next.time)} — ${safe(next.reason)}`
    : "";

  // --- filter + search ---
  let filter = filterSelect.value;
  let search = searchInput.value.trim().toLowerCase();

  let shown = all.filter(a => {
    if (filter === "today" && a.date !== today) return false;
    if (filter === "upcoming" && a.date <= today) return false;
    if (filter === "past" && a.date >= today) return false;
    return a.patientName.toLowerCase().includes(search);
  });

  if (shown.length === 0) {
    listBox.innerHTML = `<div class="empty">No patients here.</div>`;
    return;
  }

  // --- build the cards ---
  listBox.innerHTML = shown.map(a => `
    <div class="appt ${a.status}">
      <div>
        <div class="appt-time">${prettyTime(a.time)}</div>
        <div class="appt-date">${prettyDate(a.date)}</div>
      </div>
      <div>
        <div class="appt-name">
          ${safe(a.patientName)}
          <span class="badge ${a.status}">${a.status}</span>
        </div>
        <div class="appt-info">
          ${a.patientAge ? safe(a.patientAge) + " years · " : ""}${safe(a.patientPhone)}
        </div>
        <div class="appt-info">Reason: ${safe(a.reason)}</div>
        ${a.cancelReason ? `<div class="appt-info">Note: ${safe(a.cancelReason)}</div>` : ""}
      </div>
      <div class="appt-actions">
        ${a.status === "booked" ? `
          <button class="btn btn-primary btn-small" data-action="done" data-id="${a.id}">Mark as seen</button>
          <button class="btn btn-ghost btn-small" data-action="cancel" data-id="${a.id}">Cancel</button>
        ` : ""}
      </div>
    </div>
  `).join("");
}

// One click listener for all the buttons inside the list
listBox.addEventListener("click", event => {
  let button = event.target.closest("button");
  if (!button) return;

  let id = Number(button.dataset.id);
  let appointments = load("appointments", []);
  let appt = appointments.find(a => a.id === id);

  if (button.dataset.action === "done") {
    appt.status = "done";
    showToast(`${appt.patientName} marked as seen`);
  }

  if (button.dataset.action === "cancel") {
    let reason = prompt(`Why are you cancelling ${appt.patientName}'s appointment?`);
    if (reason === null) return;           // doctor pressed "Cancel"
    appt.status = "cancelled";
    appt.cancelReason = reason || "Cancelled by doctor";
    showToast("Appointment cancelled");
  }

  save("appointments", appointments);
  renderAppointments();
});

filterSelect.addEventListener("change", renderAppointments);
searchInput.addEventListener("input", renderAppointments);

// If the patient books in another tab, update this page automatically
window.addEventListener("storage", renderAppointments);


/* ---------- 6. Availability ---------- */

let availabilityKey = "availability_" + doctorId;
let availabilityForm = document.getElementById("availability_form");

// Make a list of times: ("09:00", "11:00", 30) -> ["09:00", "09:30", "10:00", "10:30"]
function makeSlots(start, end, minutes) {
  let slots = [];
  let [sh, sm] = start.split(":").map(Number);
  let [eh, em] = end.split(":").map(Number);
  let current = sh * 60 + sm;
  let last = eh * 60 + em;

  while (current + minutes <= last) {
    let h = String(Math.floor(current / 60)).padStart(2, "0");
    let m = String(current % 60).padStart(2, "0");
    slots.push(`${h}:${m}`);
    current += minutes;
  }
  return slots;
}

function renderSlotsPreview(availability) {
  let box = document.getElementById("slots_preview");
  let slots = makeSlots(availability.start, availability.end, availability.slotMinutes);
  box.innerHTML = slots.length
    ? slots.map(s => `<span class="slot">${prettyTime(s)}</span>`).join("")
    : `<p class="muted">No slots — check your times.</p>`;
}

// Fill the form with saved values (or defaults)
let availability = load(availabilityKey, { days: [0, 1, 2, 3, 4], start: "09:00", end: "14:00", slotMinutes: 30 });

document.querySelectorAll("#days_box input").forEach(box => {
  box.checked = availability.days.includes(Number(box.value));
});
document.getElementById("start_time").value = availability.start;
document.getElementById("end_time").value = availability.end;
document.getElementById("slot_minutes").value = availability.slotMinutes;
renderSlotsPreview(availability);

availabilityForm.addEventListener("submit", event => {
  event.preventDefault();   // stop the page from reloading

  let days = [...document.querySelectorAll("#days_box input:checked")].map(b => Number(b.value));
  let start = document.getElementById("start_time").value;
  let end = document.getElementById("end_time").value;
  let slotMinutes = Number(document.getElementById("slot_minutes").value);

  if (days.length === 0) return showToast("Choose at least one day");
  if (start >= end) return showToast("End time must be after start time");

  let newAvailability = { days, start, end, slotMinutes };
  save(availabilityKey, newAvailability);
  renderSlotsPreview(newAvailability);
  showToast("Availability saved ✔");
});


/* ---------- 7. Day off / Apology ---------- */

let dayoffKey = "dayoffs_" + doctorId;
let apologyForm = document.getElementById("apology_form");
let dayoffList = document.getElementById("dayoff_list");

document.getElementById("apology_date").min = today;   // no apologies for past days

function renderDayoffs() {
  let dayoffs = load(dayoffKey, []).sort((a, b) => a.date.localeCompare(b.date));

  if (dayoffs.length === 0) {
    dayoffList.innerHTML = `<li class="muted">No days off.</li>`;
    return;
  }

  dayoffList.innerHTML = dayoffs.map(d => `
    <li>
      <div>
        <strong>${prettyDate(d.date)}</strong>
        <div class="muted">${safe(d.reason)}</div>
      </div>
      ${d.date >= today
        ? `<button class="btn btn-ghost btn-small" data-date="${d.date}">Remove</button>`
        : ""}
    </li>
  `).join("");
}

apologyForm.addEventListener("submit", event => {
  event.preventDefault();

  let date = document.getElementById("apology_date").value;
  let reason = document.getElementById("apology_reason").value.trim();
  let dayoffs = load(dayoffKey, []);

  if (dayoffs.some(d => d.date === date)) {
    return showToast("You already took this day off");
  }

  // Find patients booked on that day
  let appointments = load("appointments", []);
  let affected = appointments.filter(a =>
    a.doctorId === doctorId && a.date === date && a.status === "booked");

  if (affected.length > 0) {
    let ok = confirm(`${affected.length} patient(s) are booked on ${prettyDate(date)}. Cancel them and send your apology?`);
    if (!ok) return;
  }

  // Cancel them with the apology message (the "My Appointments" page shows it to the patient)
  affected.forEach(a => {
    a.status = "cancelled";
    a.cancelReason = "Doctor's apology: " + reason;
  });
  save("appointments", appointments);

  dayoffs.push({ date, reason });
  save(dayoffKey, dayoffs);

  apologyForm.reset();
  renderDayoffs();
  renderAppointments();
  showToast(`Day off saved. ${affected.length} patient(s) notified.`);
});

dayoffList.addEventListener("click", event => {
  let button = event.target.closest("button");
  if (!button) return;

  let dayoffs = load(dayoffKey, []).filter(d => d.date !== button.dataset.date);
  save(dayoffKey, dayoffs);
  renderDayoffs();
  showToast("Day off removed — patients can book this day again");
});


/* ---------- 8. Profile ---------- */

let profileKey = "profile_" + doctorId;
let profile = load(profileKey, {
  name: currentUser.name, specialty: "General Practice", fee: 300, phone: "", bio: ""
});

document.getElementById("p_name").value = profile.name;
document.getElementById("p_specialty").value = profile.specialty;
document.getElementById("p_fee").value = profile.fee;
document.getElementById("p_phone").value = profile.phone;
document.getElementById("p_bio").value = profile.bio;

document.getElementById("profile_form").addEventListener("submit", event => {
  event.preventDefault();

  profile = {
    name: document.getElementById("p_name").value.trim(),
    specialty: document.getElementById("p_specialty").value,
    fee: Number(document.getElementById("p_fee").value),
    phone: document.getElementById("p_phone").value.trim(),
    bio: document.getElementById("p_bio").value.trim()
  };
  save(profileKey, profile);

  // Update the "Hello, Doctor ..." header too
  currentUser.name = profile.name;
  save("currentUser", currentUser);
  document.getElementById("doctor_name").textContent = profile.name;

  showToast("Profile saved ✔");
});


/* ---------- Start ---------- */
renderAppointments();
renderDayoffs();
