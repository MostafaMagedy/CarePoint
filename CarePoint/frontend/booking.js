document.addEventListener('DOMContentLoaded', () => {
  const user = requireUser('patient');
  if (!user) return;

  // Get the selected doctor's ID from the page URL
  const params = new URLSearchParams(location.search);
  const doctorId = params.get('doctorId');

  // Find the doctor in the same saved doctors list used by doctors.html
  const doctors = load('doctors', []);
  const doctor = doctors.find(d => String(d.id) === String(doctorId));

  const form = $('#bookingForm');
  const dateInput = $('#date');
  const timeSelect = $('#time');
  const errorMessage = $('#errorMessage');

  // If the doctor ID is missing or invalid, return to the doctors page
  if (!doctor) {
    errorMessage.hidden = false;
    errorMessage.textContent = 'Doctor not found. Please choose a doctor from the doctors page.';
    form.hidden = true;
    return;
  }

  // Show information about the selected doctor
  $('#doctorAvatar').textContent = doctor.name[0].toUpperCase();
  $('#doctorName').textContent = 'Dr. ' + doctor.name;
  $('#doctorSpecialty').textContent = doctor.specialty;
  $('#doctorBio').textContent = doctor.bio || '';
  $('#doctorFee').textContent = doctor.fee + ' EGP';
  $('#doctorDuration').textContent = doctor.slot + ' minutes';

  // Do not allow dates in the past
  dateInput.min = localISO().slice(0, 10);

  // Fill the time list according to the selected date and doctor's schedule
  function showAvailableTimes() {
    const date = dateInput.value;
    timeSelect.innerHTML = '<option value="">Select an available time</option>';
    timeSelect.disabled = true;

    if (!date) {
      timeSelect.innerHTML = '<option value="">Choose a date first</option>';
      return;
    }

    // Check whether the doctor has a day off
    const dayOff = load('dayoffs', []).find(o =>
      String(o.doctorId) === String(doctor.id) && o.date === date
    );

    if (dayOff) {
      timeSelect.innerHTML = '<option value="">Doctor is off on this date</option>';
      return;
    }

    // Check the doctor's working days
    if (!doctor.days.includes(new Date(date + 'T00:00').getDay())) {
      timeSelect.innerHTML = '<option value="">Doctor does not work on this day</option>';
      return;
    }

    // Get times that are already booked
    const appointments = load('appointments', []);
    const takenTimes = appointments
      .filter(a => String(a.doctorId) === String(doctor.id) &&
                   a.date === date && a.status !== 'cancelled')
      .map(a => a.time);

    const currentTime = localISO().slice(11, 16);
    const isToday = date === localISO().slice(0, 10);
    const availableTimes = makeSlots(doctor).filter(t =>
      !takenTimes.includes(t) && !(isToday && t <= currentTime)
    );

    if (availableTimes.length === 0) {
      timeSelect.innerHTML = '<option value="">No available times</option>';
      return;
    }

    availableTimes.forEach(t => timeSelect.add(new Option(t, t)));
    timeSelect.disabled = false;
  }

  dateInput.addEventListener('change', showAvailableTimes);

  // Save the appointment when the patient confirms
  form.addEventListener('submit', event => {
    event.preventDefault();

    const date = dateInput.value;
    const time = timeSelect.value;
    const reason = $('#reason').value.trim();

    if (!date || !time || !reason) {
      errorMessage.hidden = false;
      errorMessage.textContent = 'Please complete all appointment details.';
      return;
    }

    // Check again to prevent booking a time that another patient just took
    const allAppointments = load('appointments', []);
    const alreadyTaken = allAppointments.some(a =>
      String(a.doctorId) === String(doctor.id) &&
      a.date === date &&
      a.time === time &&
      a.status !== 'cancelled'
    );

    if (alreadyTaken) {
      errorMessage.hidden = false;
      errorMessage.textContent = 'This time has just been booked. Please choose another time.';
      showAvailableTimes();
      return;
    }

    allAppointments.push({
      id: Date.now(),
      doctorId: doctor.id,
      doctorName: doctor.name,
      patient: user.name,
      patientEmail: user.email,
      date: date,
      time: time,
      reason: reason,
      status: 'booked',
      note: ''
    });

    save('appointments', allAppointments);
    toast('Appointment booked ✅');
    setTimeout(() => location.href = 'myappointments.html', 900);
  });
});
