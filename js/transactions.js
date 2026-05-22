(function() {
    let transactions = loadTransactions();
    loadCurrency();
    
    // Заполнить категории
    function populateCategories() {
        const typeRadio = document.querySelector('input[name="type"]:checked');
        const type = typeRadio ? typeRadio.value : 'income';
        const categories = getCategories(type);
        const select = document.getElementById('category');
        select.innerHTML = '<option value="">Выберите категорию</option>' + 
            categories.map(c => `<option value="${c}">${c}</option>`).join('');
    }
    
    // Заполнить фильтр категорий
    function populateFilterCategories() {
        const allCats = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];
        const filterSelect = document.getElementById('filterCategory');
        filterSelect.innerHTML = '<option value="all">Все категории</option>' +
            [...new Set(allCats)].map(c => `<option value="${c}">${c}</option>`).join('');
    }
    
    // Установить дату по умолчанию
    function setDefaultDate() {
        const dateInput = document.getElementById('date');
        if (!dateInput.value) {
            dateInput.value = new Date().toISOString().slice(0,10);
        }
    }
    
    // Отрисовать таблицу
    function renderTable() {
        let filtered = [...transactions];
        const catFilter = document.getElementById('filterCategory').value;
        const dateFrom = document.getElementById('filterDateFrom').value;
        const dateTo = document.getElementById('filterDateTo').value;
        
        if (catFilter !== 'all') {
            filtered = filtered.filter(t => t.category === catFilter);
        }
        if (dateFrom) {
            filtered = filtered.filter(t => t.date >= dateFrom);
        }
        if (dateTo) {
            filtered = filtered.filter(t => t.date <= dateTo);
        }
        
        filtered.sort((a,b) => new Date(b.date) - new Date(a.date));
        
        const tbody = document.getElementById('transactionsTableBody');
        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Нет данных</td></tr>';
            return;
        }
        
        tbody.innerHTML = filtered.map(t => `
            <tr>
                <td>${t.type === 'income' ? '💰 Доход' : '💸 Расход'}</td>
                <td class="transaction-${t.type}">${formatAmount(t.amount)}</td>
                <td>${t.category}</td>
                <td>${t.date}</td>
                <td>${t.comment || '-'}</td>
                <td>
                    <button class="edit-btn" data-id="${t.id}"><i class="fas fa-edit"></i></button>
                    <button class="delete-btn" data-id="${t.id}"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
        
        // Добавить обработчики
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => editTransaction(parseInt(btn.dataset.id)));
        });
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => deleteTransaction(parseInt(btn.dataset.id)));
        });
    }
    
    function editTransaction(id) {
        const transaction = transactions.find(t => t.id === id);
        if (!transaction) return;
        
        document.getElementById('editId').value = id;
        document.querySelector(`input[name="type"][value="${transaction.type}"]`).checked = true;
        document.getElementById('amount').value = transaction.amount;
        populateCategories();
        document.getElementById('category').value = transaction.category;
        document.getElementById('date').value = transaction.date;
        document.getElementById('comment').value = transaction.comment || '';
        document.getElementById('formTitle').innerHTML = '<i class="fas fa-edit"></i> Редактировать транзакцию';
        document.getElementById('cancelEditBtn').style.display = 'inline-block';
        
        // Скролл к форме
        document.getElementById('transactionFormCard').scrollIntoView({ behavior: 'smooth' });
    }
    
    function deleteTransaction(id) {
        if (confirm('Удалить транзакцию?')) {
            transactions = transactions.filter(t => t.id !== id);
            saveTransactions(transactions);
            renderTable();
            // Обновить дашборд через storage event
            window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
        }
    }
    
    function resetForm() {
        document.getElementById('editId').value = '';
        document.querySelector('input[name="type"][value="income"]').checked = true;
        document.getElementById('amount').value = '';
        populateCategories();
        document.getElementById('category').value = '';
        setDefaultDate();
        document.getElementById('comment').value = '';
        document.getElementById('formTitle').innerHTML = '<i class="fas fa-plus-circle"></i> Добавить транзакцию';
        document.getElementById('cancelEditBtn').style.display = 'none';
    }
    
    // Обработчик формы
    document.getElementById('transactionForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const editId = document.getElementById('editId').value;
        const type = document.querySelector('input[name="type"]:checked').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const category = document.getElementById('category').value;
        const date = document.getElementById('date').value;
        const comment = document.getElementById('comment').value;
        
        if (isNaN(amount) || amount <= 0) {
            alert('Введите корректную сумму');
            return;
        }
        if (!category) {
            alert('Выберите категорию');
            return;
        }
        if (!date) {
            alert('Выберите дату');
            return;
        }
        
        if (editId) {
            // Редактирование
            const index = transactions.findIndex(t => t.id == editId);
            if (index !== -1) {
                transactions[index] = { ...transactions[index], type, amount, category, date, comment };
            }
        } else {
            // Новая транзакция
            const newTransaction = {
                id: Date.now(),
                type,
                amount,
                category,
                date,
                comment
            };
            transactions.push(newTransaction);
        }
        
        saveTransactions(transactions);
        resetForm();
        renderTable();
        window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
    });
    
    document.getElementById('cancelEditBtn').addEventListener('click', resetForm);
    document.getElementById('applyFilterBtn').addEventListener('click', renderTable);
    document.getElementById('resetFilterBtn').addEventListener('click', function() {
        document.getElementById('filterCategory').value = 'all';
        document.getElementById('filterDateFrom').value = '';
        document.getElementById('filterDateTo').value = '';
        renderTable();
    });
    
    // Смена типа обновляет категории
    document.querySelectorAll('input[name="type"]').forEach(radio => {
        radio.addEventListener('change', populateCategories);
    });
    
    // Инициализация
    populateCategories();
    populateFilterCategories();
    setDefaultDate();
    renderTable();
    
    // Слушаем изменения из других вкладок
    window.addEventListener('storage', function(e) {
        if (e.key === STORAGE_KEY) {
            transactions = loadTransactions();
            renderTable();
        }
    });
})();