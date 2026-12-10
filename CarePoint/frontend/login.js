document.addEventListener('DOMContentLoaded', () => {
  const role = $('#role'), pick = $('#doctor_pick'), doctors = load('doctors', []);
  doctors.forEach(d => pick.add(new Option('Dr. ' + d.name + ' – ' + d.specialty, d.id)));

  role.onchange = () => {
    const isDoc = role.value === 'doctor';
    $('#doctor_fields').hidden = !isDoc;
    $('#patient_fields').hidden = isDoc;
    $('#name').required = !isDoc;
  };
  role.onchange();

  /* Front-end demo only: no real password check */
  $('#login_form').onsubmit = e => {
    e.preventDefault();
    const email = $('#email').value.trim();
    if (role.value === 'doctor') {
      const d = doctors.find(x => x.id == pick.value);
      save('user', { role: 'doctor', name: d.name, email, doctorId: d.id });
      location.href = 'doctor-dashboard.html';
    } else {
      save('user', { role: 'patient', name: $('#name').value.trim(), email });
      location.href = 'doctors.html';
    }
  };
});