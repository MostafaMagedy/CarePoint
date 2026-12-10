document.addEventListener('DOMContentLoaded', () => {
  const user = requireUser('patient');
  if (!user) return;

  const doctors = load('doctors', []);
  const spec = $('#spec_filter');

  // Add the available specialties to the filter
  [...new Set(doctors.map(d => d.specialty))].forEach(s => {
    spec.add(new Option(s, s));
  });

  // Show the doctors that match the search and specialty
  function drawDoctors() {
    const q = $('#search_input').value.toLowerCase();

    const list = doctors.filter(d =>
      (!spec.value || d.specialty === spec.value) &&
      d.name.toLowerCase().includes(q)
    );

    $('#doctor_grid').innerHTML = list.length ? list.map(d => `
      <div class="card doc-card">
        <div class="avatar">${d.name[0]}</div>
        <h2>Dr. ${d.name}</h2>
        <span class="slot">${d.specialty}</span>
        <p class="muted">${d.bio}</p>
        <p><strong>${d.fee} EGP</strong> · ${d.slot} min</p>
        <button class="btn btn-primary" data-id="${d.id}">Book appointment</button>
      </div>
    `).join('') : '<div class="empty">No doctors match your search.</div>';
  }

  // Go to the booking page with the selected doctor's ID
  $('#doctor_grid').onclick = e => {
    const button = e.target.closest('button[data-id]');
    if (!button) return;

    const doctorId = button.dataset.id;
    location.href = 'booking.html?doctorId=' + encodeURIComponent(doctorId);
  };

  spec.onchange = drawDoctors;
  $('#search_input').oninput = drawDoctors;

  drawDoctors();
});
