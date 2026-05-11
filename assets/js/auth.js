document.addEventListener('DOMContentLoaded', () => {
    // Redirect if already logged in
    if (DB.getActiveSession()) {
        window.location.href = 'dashboard.html';
        return;
    }

    // Apply theme on load
    if (DB.getTheme() === 'light') {
        document.body.classList.add('light-mode');
    }

    const loginBtn = document.getElementById('login-btn');
    const authError = document.getElementById('auth-error');

    loginBtn.addEventListener('click', () => {
        const username = document.getElementById('username-input').value.trim().toLowerCase();
        const pin = document.getElementById('pin-input').value.trim();

        if (!username || pin.length !== 4) {
            authError.textContent = "Please enter a valid username and 4-digit PIN.";
            return;
        }

        let user = DB.getUser(username);

        if (user) {
            if (user.pin === pin) {
                DB.loginSession(username);
                window.location.href = 'dashboard.html'; 
            } else {
                authError.textContent = "Incorrect PIN!";
            }
        } else {
            // Register new user automatically
            const newUser = {
                username: username,
                pin: pin,
                balance: 1000, // Starting Bonus
                transactions: [{ 
                    id: Date.now(), 
                    type: 'credit', 
                    title: 'Welcome Bonus', 
                    amount: 1000, 
                    date: new Date().toLocaleDateString() 
                }]
            };
            DB.saveUser(newUser);
            DB.loginSession(username);
            window.location.href = 'dashboard.html'; 
        }
    });
});