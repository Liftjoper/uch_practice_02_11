(function() {
    const currency = loadCurrency();
    let transactions = loadTransactions();
    
    function updateDashboard() {
        // Обновить баланс
        let totalIncome = 0, totalExpense = 0;
        transactions.forEach(t => {
            if (t.type === 'income') totalIncome += t.amount;
            else totalExpense += t.amount;
        });
        const balance = totalIncome - totalExpense;
        
        document.getElementById('balanceAmount').innerHTML = formatAmount(balance);
        document.getElementById('totalIncome').innerHTML = totalIncome.toLocaleString('ru-RU');
        document.getElementById('totalExpense').innerHTML = totalExpense.toLocaleString('ru-RU');
        
        // Последние 5 транзакций
        const recent = [...transactions].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0,5);
        const container = document.getElementById('recentTransactionsList');
        
        if (recent.length === 0) {
            container.innerHTML = '<div class="empty-state">Нет транзакций</div>';
            return;
        }
        
        container.innerHTML = recent.map(t => `
            <div class="transaction-item">
                <div>
                    <strong>${t.category}</strong>
                    <small>${t.date}</small>
                </div>
                <div class="transaction-${t.type}">
                    ${t.type === 'income' ? '+' : '-'} ${formatAmount(t.amount)}
                </div>
            </div>
        `).join('');
    }
    
    updateDashboard();
    
    // Слушаем изменения в других вкладках (localStorage event)
    window.addEventListener('storage', function(e) {
        if (e.key === STORAGE_KEY) {
            transactions = loadTransactions();
            updateDashboard();
        }
        if (e.key === 'finhelper_currency') {
            currentCurrency = loadCurrency();
            updateDashboard();
        }
    });
})();