// Ключи для localStorage
const USERS_KEY = 'finhelper_users';
const CURRENT_USER_KEY = 'finhelper_current_user';

// Курсы валют
const EXCHANGE_RATES = {
    '₽': 1,
    '$': 70,
    '€': 83
};

// Категории
const INCOME_CATEGORIES = ['Зарплата', 'Фриланс', 'Подарок', 'Кэшбэк', 'Другое'];
const EXPENSE_CATEGORIES = ['Продукты', 'Транспорт', 'Кафе', 'Развлечения', 'Коммуналка', 'Здоровье', 'Одежда', 'Другое'];

// ========== РАБОТА С ПОЛЬЗОВАТЕЛЯМИ ==========

function loadUsers() {
    const stored = localStorage.getItem(USERS_KEY);
    if (stored) {
        return JSON.parse(stored);
    }
    const defaultUsers = {
        'demo@finhelper.ru': {
            id: 'demo',
            name: 'Демо Пользователь',
            email: 'demo@finhelper.ru',
            password: 'demo123',
            transactions: [
                { id: Date.now(), type: 'income', amount: 50000, category: 'Зарплата', date: new Date().toISOString().slice(0,10), comment: 'ЗП за месяц' },
                { id: Date.now()+1, type: 'expense', amount: 3500, category: 'Продукты', date: new Date().toISOString().slice(0,10), comment: 'Магнит' },
                { id: Date.now()+2, type: 'expense', amount: 800, category: 'Транспорт', date: new Date().toISOString().slice(0,10), comment: 'Такси' }
            ],
            currency: '₽',
            createdAt: new Date().toISOString()
        }
    };
    localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
    return defaultUsers;
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
    const userJson = localStorage.getItem(CURRENT_USER_KEY);
    if (!userJson) return null;
    return JSON.parse(userJson);
}

function setCurrentUser(user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = 'index.html';
}

// ========== ДАННЫЕ ТЕКУЩЕГО ПОЛЬЗОВАТЕЛЯ ==========

function getCurrentUserData() {
    const currentUser = getCurrentUser();
    if (!currentUser) return null;
    
    const users = loadUsers();
    const userData = users[currentUser.email];
    
    if (!userData) return null;
    
    return {
        ...currentUser,
        transactions: userData.transactions || [],
        rawCurrency: userData.currency || '₽',
        createdAt: userData.createdAt,
        password: userData.password,
        name: userData.name
    };
}

function saveUserTransactions(transactions) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const users = loadUsers();
    if (users[currentUser.email]) {
        users[currentUser.email].transactions = transactions;
        saveUsers(users);
    }
}

function loadUserTransactions() {
    const userData = getCurrentUserData();
    return userData ? userData.transactions : [];
}

function saveUserCurrency(currency) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const users = loadUsers();
    if (users[currentUser.email]) {
        users[currentUser.email].currency = currency;
        saveUsers(users);
    }
}

function loadUserCurrency() {
    const userData = getCurrentUserData();
    return userData ? userData.rawCurrency : '₽';
}

// ========== КОНВЕРТАЦИЯ ВАЛЮТ ==========

function convertToRub(amount, sourceCurrency) {
    const rate = EXCHANGE_RATES[sourceCurrency];
    if (rate === 1) return amount;
    return amount * rate;
}

function convertFromRub(amountRub, targetCurrency) {
    const rate = EXCHANGE_RATES[targetCurrency];
    if (rate === 1) return amountRub;
    return amountRub / rate;
}

function formatAmount(amountRub) {
    const userCurrency = loadUserCurrency();
    const converted = convertFromRub(amountRub, userCurrency);
    return converted.toLocaleString('ru-RU') + ' ' + userCurrency;
}

function getCategories(type) {
    return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

// ========== ПРОВЕРКА АВТОРИЗАЦИИ ==========

function checkAuth() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

function displayUserName() {
    const user = getCurrentUser();
    const userNameSpan = document.getElementById('userNameDisplay');
    if (user && userNameSpan) {
        userNameSpan.innerHTML = `<i class="fas fa-user-circle"></i> ${user.name}`;
    }
}

function initLogoutButton() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            logout();
        });
    }
}