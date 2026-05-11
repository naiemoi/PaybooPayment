document.addEventListener('DOMContentLoaded', () => {
    const activeUsername = DB.getActiveSession();
    if (!activeUsername) { 
        window.location.href = 'index.html'; 
        return; 
    }

    let currentUser = DB.getUser(activeUsername);
    let currentFilter = 'all'; 

    // DOM Elements
    const displayBalance = document.getElementById('display-balance');
    const transactionList = document.getElementById('transaction-list');
    
    // Theme setup (Updated for Slider)
    const themeCheckbox = document.getElementById('theme-toggle-checkbox');
    
    if (DB.getTheme() === 'light') {
        document.body.classList.add('light-mode');
        themeCheckbox.checked = true;
    } else {
        themeCheckbox.checked = false;
    }

    themeCheckbox.addEventListener('change', (e) => {
        if (e.target.checked) {
            document.body.classList.add('light-mode');
            DB.setTheme('light');
        } else {
            document.body.classList.remove('light-mode');
            DB.setTheme('dark');
        }
    });

    // Initialize User Info
    document.getElementById('display-username').textContent = currentUser.username;
    document.getElementById('user-initial').textContent = currentUser.username.charAt(0).toUpperCase();
    
    // Update UI Function
    function updateUI() {
        displayBalance.textContent = `৳ ${currentUser.balance.toFixed(2)}`;
        transactionList.innerHTML = '';
        
        let filteredTx = currentUser.transactions;
        if (currentFilter === 'in') filteredTx = filteredTx.filter(tx => tx.type === 'credit');
        if (currentFilter === 'out') filteredTx = filteredTx.filter(tx => tx.type === 'debit');

        const sortedTx = filteredTx.sort((a, b) => b.id - a.id);
        
        if (sortedTx.length === 0) {
            transactionList.innerHTML = '<p style="color: var(--text-muted); text-align: center; margin-top: 20px;">No transactions found.</p>';
            return;
        }

        sortedTx.forEach(tx => {
            const sign = tx.type === 'credit' ? '+' : '-';
            const color = tx.type === 'credit' ? 'var(--primary)' : 'var(--danger)';
            transactionList.innerHTML += `
                <div class="transaction-item">
                    <div>
                        <h4>${tx.title}</h4>
                        <small>${tx.date}</small>
                    </div>
                    <strong style="color: ${color}">${sign} ৳ ${tx.amount.toFixed(2)}</strong>
                </div>`;
        });
    }

    updateUI();

    // Filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.getAttribute('data-filter');
            updateUI();
        });
    });

    // Modal Handlers
    function openModal(modal) {
        modal.classList.add('active');
        modal.querySelectorAll('input').forEach(input => input.value = '');
        modal.querySelectorAll('.error-msg').forEach(msg => msg.textContent = '');
    }
    function closeModal() {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
    }

    document.getElementById('open-send-modal').addEventListener('click', () => openModal(document.getElementById('send-modal')));
    document.getElementById('open-add-modal').addEventListener('click', () => openModal(document.getElementById('add-modal')));
    document.getElementById('open-bill-modal').addEventListener('click', () => openModal(document.getElementById('bill-modal')));
    document.querySelectorAll('.close-modal').forEach(btn => btn.addEventListener('click', closeModal));

    // Send Money
    document.getElementById('confirm-send').addEventListener('click', () => {
        const recipient = document.getElementById('send-recipient').value.trim().toLowerCase();
        const amount = parseFloat(document.getElementById('send-amount').value);
        const errorText = document.getElementById('send-error');

        if (!recipient || isNaN(amount) || amount <= 0) return errorText.textContent = "Invalid entry.";
        if (recipient === currentUser.username) return errorText.textContent = "Cannot send to yourself.";
        if (amount > currentUser.balance) return errorText.textContent = "Insufficient funds.";

        let recipientUser = DB.getUser(recipient);
        if (!recipientUser) return errorText.textContent = "User not found.";

        currentUser.balance -= amount;
        currentUser.transactions.push({ id: Date.now(), type: 'debit', title: `Sent to @${recipient}`, amount: amount, date: new Date().toLocaleDateString() });
        DB.saveUser(currentUser);

        recipientUser.balance += amount;
        recipientUser.transactions.push({ id: Date.now(), type: 'credit', title: `Received from @${currentUser.username}`, amount: amount, date: new Date().toLocaleDateString() });
        DB.saveUser(recipientUser);

        updateUI(); 
        closeModal();
    });

    // Quick Add Buttons
    document.querySelectorAll('.quick-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.getElementById('add-amount').value = e.target.getAttribute('data-val');
        });
    });

    // Add Money
    document.getElementById('confirm-add').addEventListener('click', () => {
        const amount = parseFloat(document.getElementById('add-amount').value);
        if (isNaN(amount) || amount <= 0) return document.getElementById('add-error').textContent = "Invalid amount.";

        currentUser.balance += amount;
        currentUser.transactions.push({ id: Date.now(), type: 'credit', title: `Deposit`, amount: amount, date: new Date().toLocaleDateString() });
        DB.saveUser(currentUser); 
        updateUI(); 
        closeModal();
    });

    // Pay Bill
    document.getElementById('confirm-bill').addEventListener('click', () => {
        const billType = document.getElementById('bill-type').value;
        const accountNo = document.getElementById('bill-account').value.trim();
        const amount = parseFloat(document.getElementById('bill-amount').value);
        const errorText = document.getElementById('bill-error');

        if (!accountNo || isNaN(amount) || amount <= 0) return errorText.textContent = "Invalid account or amount.";
        if (amount > currentUser.balance) return errorText.textContent = "Insufficient funds.";

        currentUser.balance -= amount;
        currentUser.transactions.push({ id: Date.now(), type: 'debit', title: `${billType} Bill Paid`, amount: amount, date: new Date().toLocaleDateString() });
        
        DB.saveUser(currentUser); 
        updateUI(); 
        closeModal();
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        DB.logoutSession(); 
        window.location.href = 'index.html';
    });
});