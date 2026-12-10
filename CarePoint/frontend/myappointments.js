document.addEventListener('DOMContentLoaded', () => {
  const user = requireUser('patient'); if (!user) return;
  $('#patient_name').textContent = user.name;
  const box = $('#appt_list');

  function draw() {
    const list = load('appointments', []).filter(a => a.patientEmail === user.email)
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    ['booked', 'done', 'cancelled'].forEach(s => $('#s_' + s).textContent = list.filter(a => a.status === s).length);

    box.innerHTML = list.length ? list.map(a => `
      <div class="appt ${a.status}">
        <div><div class="appt-time">${a.time}</div><div class="appt-date">${a.date}</div></div>
        <div>
          <div class="appt-name">Dr. ${a.doctorName}<span class="badge ${a.status}">${a.status}</span></div>
          <div class="appt-info">${a.reason || 'No reason given'}</div>
          ${a.note ? `<div class="appt-info">Message from the doctor: ${a.note}</div>` : ''}
        </div>
        <div class="appt-actions">
          ${a.status === 'booked' ? `<button class="btn btn-ghost btn-small" data-id="${a.id}">Cancel</button>` : ''}
        </div>
      </div>`).join('')
      : '<div class="empty">No appointments yet. <a href="doctors.html">Find a doctor</a> to book your first one.</div>';
  }

  box.onclick = e => {
    const id = e.target.dataset.id; if (!id) return;
    const all = load('appointments', []);
    all.find(a => a.id == id).status = 'cancelled';
    save('appointments', all);
    toast('Appointment cancelled');
    draw();
  };
  draw();
});