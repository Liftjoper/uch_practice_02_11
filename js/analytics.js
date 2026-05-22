currencySelect.addEventListener('change', function() {
    userData.currency = this.value;
    users[currentUser.email] = userData;
    saveUsers(users);
    updateChart();
    
    // Эти две строки заставляют другие вкладки обновиться!
    localStorage.setItem('finhelper_currency_updated', Date.now());
    // Также отправляем событие для этой же вкладки
    window.dispatchEvent(new StorageEvent('storage', { key: USERS_KEY }));
});