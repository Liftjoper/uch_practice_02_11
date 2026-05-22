// Ключи для localStorage
const USERS_KEY = 'finhelper_users';
const CURRENT_USER_KEY = 'finhelper_current_user';

// Курсы валют (к рублю)
const EXCHANGE_RATES = {
    '₽': 1,
    '$': 70,
    '€': 83
};

// Загрузка всех пользователей
function loadUsers() {
    const stored = localStorage.getItem(USERS_KEY);
    if (stored) {
        return JSON.parse(stored);
    }
    // Демо-пользователь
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

// Конвертация суммы из рублей в выбранную валюту
function convertFromRub(amountRub, targetCurrency) {
    const rate = EXCHANGE_RATES[targetCurrency];
    if (rate === 1) return amountRub;
    return amountRub / rate;
}

// Конвертация суммы в рубли
function convertToRub(amount, sourceCurrency) {
    const rate = EXCHANGE_RATES[sourceCurrency];
    if (rate === 1) return amount;
    return amount * rate;
}

// --- Обработка страницы входа ---
document.addEventListener('DOMContentLoaded', function() {
    // Если уже авторизован и мы на странице входа - перенаправляем на дашборд
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
        const currentUser = getCurrentUser();
        if (currentUser) {
            window.location.href = 'dashboard.html';
            return;
        }
    }
    
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const authMessage = document.getElementById('authMessage');
    const tabs = document.querySelectorAll('.auth-tab');
    
    // Если нет форм на странице (не страница входа) - выходим
    if (!loginForm) return;
    
    // Переключение табов
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            const tabName = this.dataset.tab;
            document.getElementById('loginForm').classList.toggle('active', tabName === 'login');
            document.getElementById('registerForm').classList.toggle('active', tabName === 'register');
            if (authMessage) authMessage.innerHTML = '';
        });
    });
    
    // Вход
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim().toLowerCase();
        const password = document.getElementById('loginPassword').value;
        
        const users = loadUsers();
        const user = users[email];
        
        if (!user || user.password !== password) {
            if (authMessage) authMessage.innerHTML = '<div class="error-message">❌ Неверный email или пароль</div>';
            return;
        }
        
        setCurrentUser({
            id: user.id,
            name: user.name,
            email: user.email,
            currency: user.currency || '₽'
        });
        
        window.location.href = 'dashboard.html';
    });
    
    // Регистрация
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('regName').value.trim();
            const email = document.getElementById('regEmail').value.trim().toLowerCase();
            const password = document.getElementById('regPassword').value;
            const confirm = document.getElementById('regConfirmPassword').value;
            
            if (!name || !email || !password) {
                if (authMessage) authMessage.innerHTML = '<div class="error-message">❌ Заполните все поля</div>';
                return;
            }
            
            if (password.length < 4) {
                if (authMessage) authMessage.innerHTML = '<div class="error-message">❌ Пароль должен быть не менее 4 символов</div>';
                return;
            }
            
            if (password !== confirm) {
                if (authMessage) authMessage.innerHTML = '<div class="error-message">❌ Пароли не совпадают</div>';
                return;
            }
            
            const users = loadUsers();
            
            if (users[email]) {
                if (authMessage) authMessage.innerHTML = '<div class="error-message">❌ Пользователь с таким email уже существует</div>';
                return;
            }
            
            // Создаём нового пользователя
            users[email] = {
                id: Date.now().toString(),
                name: name,
                email: email,
                password: password,
                transactions: [],
                currency: '₽',
                createdAt: new Date().toISOString()
            };
            
            saveUsers(users);
            
            if (authMessage) authMessage.innerHTML = '<div class="success-message">✅ Регистрация успешна! Теперь войдите.</div>';
            
            // Очищаем форму регистрации и переключаем на вход
            registerForm.reset();
            const loginTab = document.querySelector('.auth-tab[data-tab="login"]');
            if (loginTab) loginTab.click();
        });
    }
});