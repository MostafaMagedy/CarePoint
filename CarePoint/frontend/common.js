const $ = (s, r = document) => r.querySelector(s);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const localISO = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString();

/* Demo doctors (created once). days: 0 = Sunday ... 6 = Saturday */
if (!localStorage.getItem('doctors')) save('doctors', [
  { id: 1, name: 'Ahmed Samir', specialty: 'Cardiology', fee: 400, phone: '01000000001', bio: 'Heart specialist with 12 years of experience.', days: [6, 0, 1, 2, 3], start: '09:00', end: '15:00', slot: 30 },
  { id: 2, name: 'Mona Hassan', specialty: 'Pediatrics', fee: 250, phone: '01000000002', bio: 'Caring for babies and children of all ages.', days: [0, 1, 2, 3, 4], start: '10:00', end: '16:00', slot: 20 },
  { id: 3, name: 'Karim Adel', specialty: 'Orthopedics', fee: 350, phone: '01000000003', bio: 'Bones, joints and sports injuries.', days: [6, 1, 3, 4], start: '12:00', end: '18:00', slot: 30 },
  { id: 4, name: 'Salma Nabil', specialty: 'Dermatology', fee: 300, phone: '01000000004', bio: 'Skin, hair and nail treatments.', days: [0, 2, 4], start: '09:00', end: '13:00', slot: 15 }
]);

function makeSlots(d) {
  const out = [], [h, m] = d.start.split(':').map(Number), [eh, em] = d.end.split(':').map(Number);
  for (let t = h * 60 + m; t + d.slot <= eh * 60 + em; t += d.slot)
    out.push(String((t / 60) | 0).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'));
  return out;
}

function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

function requireUser(role) {
  const u = load('user', null);
  if (!u || (role && u.role !== role)) { location.href = 'login.html'; return null; }
  return u;
}

function applyTheme() {
  document.body.classList.toggle('dark', localStorage.getItem('theme') === 'dark');
  const b = $('#theme_toggle');
  if (b) b.textContent = document.body.classList.contains('dark') ? '☀️ Light' : '🌙 Dark';
}
document.addEventListener('DOMContentLoaded', () => {
  applyTheme();
  const b = $('#theme_toggle');
  if (b) b.onclick = () => {
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'light' : 'dark');
    applyTheme();
  };
  const lo = $('#logout_btn');
  if (lo) lo.onclick = () => { localStorage.removeItem('user'); location.href = 'login.html'; };
});