
document.addEventListener('DOMContentLoaded', () => {

    const form = $('#register_form');

    const name = $('#name');
    const email = $('#email');
    const phone = $('#phone');
    const password = $('#password');
    const confirmPassword = $('#confirm_password');

    form.onsubmit = e => {
        e.preventDefault();

        const userName = name.value.trim();
        const userEmail = email.value.trim().toLowerCase();

        if (password.value.length < 6) {
            alert('Password must be at least 6 characters');
            return;
        }

        if (password.value !== confirmPassword.value) {
            alert('Passwords do not match!');
            return;
        }

        const patients = load('patients', []);

        // Check if email already exists
        if (patients.some(p => p.email === userEmail)) {
            alert('This email is already registered!');
            return;
        }

        // Save new account
        patients.push({
            name: userName,
            email: userEmail,
            phone: phone.value.trim(),
            password: password.value
        });

        save('patients', patients);

        alert('Account created successfully!');

        window.location.href = 'login.html';
    };

});