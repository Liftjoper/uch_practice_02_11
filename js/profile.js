(function() {
    // Проверка авторизации
    if (!checkAuth()) return;
    
    // Отображение имени и кнопки выхода
    displayUserName();
    initLogoutButton();
    
    // Получаем данные текущего пользователя
    let currentUser = getCurrentUser();
    let users = loadUsers();
    let userData = users[currentUser.email];
    
    console.log('Current user:', currentUser);
    console.log('User data:', userData);
    
    // Заполнение информации в профиле
    document.getElementById('profileName').innerHTML = `<strong>${userData.name || 'Не указано'}</strong>`;
    document.getElementById('profileEmail').innerHTML = userData.email || 'Не указан';
    
    // Форматирование даты регистрации
    if (userData.createdAt) {
        const date = new Date(userData.createdAt);
        document.getElementById('profileCreatedAt').innerHTML = date.toLocaleDateString('ru-RU') + ' ' + date.toLocaleTimeString('ru-RU', {hour:'2-digit', minute:'2-digit'});
    } else {
        document.getElementById('profileCreatedAt').innerHTML = 'Не указана';
    }
    
    // Количество транзакций
    const transactionsCount = (userData.transactions || []).length;
    document.getElementById('profileTransactionsCount').innerHTML = transactionsCount;
    
    // ========== АВАТАРЫ ==========
    
    function loadAvatar() {
        const savedAvatar = localStorage.getItem(`avatar_${currentUser.email}`);
        const avatarImg = document.getElementById('profileAvatar');
        if (!avatarImg) return;
        
        if (savedAvatar && savedAvatar !== 'null') {
            avatarImg.src = savedAvatar;
            avatarImg.style.display = 'block';
        } else {
            avatarImg.src = 'https://via.placeholder.com/180/0f3460/white?text=👤';
            avatarImg.style.display = 'block';
        }
    }
    
    function saveAvatar(avatarPath) {
        localStorage.setItem(`avatar_${currentUser.email}`, avatarPath);
        loadAvatar();
        // Закрыть селектор
        const selector = document.getElementById('avatarSelector');
        if (selector) selector.style.display = 'none';
    }
    
    loadAvatar();
    
    // Кнопка смены аватара
    const changeAvatarBtn = document.getElementById('changeAvatarBtn');
    if (changeAvatarBtn) {
        changeAvatarBtn.addEventListener('click', function() {
            const selector = document.getElementById('avatarSelector');
            if (selector) {
                selector.style.display = selector.style.display === 'none' ? 'block' : 'none';
            }
        });
    }
    
    // Выбор аватара из готовых
    const avatarOptions = document.querySelectorAll('.avatar-option');
    avatarOptions.forEach(option => {
        option.addEventListener('click', function() {
            const avatarValue = this.getAttribute('data-avatar') || this.innerHTML;
            saveAvatar(avatarValue);
        });
    });
    
    // Загрузка своего аватара
    const avatarUpload = document.getElementById('avatarUpload');
    const uploadLabel = document.querySelector('.avatar-upload label');
    if (uploadLabel) {
        uploadLabel.addEventListener('click', function(e) {
            e.preventDefault();
            if (avatarUpload) avatarUpload.click();
        });
    }
    
    if (avatarUpload) {
        avatarUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file && (file.type === 'image/png' || file.type === 'image/jpeg' || file.type === 'image/jpg')) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    saveAvatar(event.target.result);
                };
                reader.readAsDataURL(file);
            } else {
                alert('Пожалуйста, выберите файл в формате PNG или JPG');
            }
        });
    }
    
    // ========== СМЕНА ПАРОЛЯ ==========
    
    const changePasswordForm = document.getElementById('changePasswordForm');
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const currentPassword = document.getElementById('currentPassword').value;
            const newPassword = document.getElementById('newPassword').value;
            const confirmNew = document.getElementById('confirmNewPassword').value;
            const messageDiv = document.getElementById('passwordMessage');
            
            if (userData.password !== currentPassword) {
                if (messageDiv) messageDiv.innerHTML = '<div class="error-message">❌ Неверный текущий пароль</div>';
                return;
            }
            
            if (newPassword.length < 4) {
                if (messageDiv) messageDiv.innerHTML = '<div class="error-message">❌ Новый пароль должен быть не менее 4 символов</div>';
                return;
            }
            
            if (newPassword !== confirmNew) {
                if (messageDiv) messageDiv.innerHTML = '<div class="error-message">❌ Пароли не совпадают</div>';
                return;
            }
            
            // Обновляем пароль
            userData.password = newPassword;
            users[currentUser.email] = userData;
            saveUsers(users);
            
            if (messageDiv) messageDiv.innerHTML = '<div class="success-message">✅ Пароль успешно изменён!</div>';
            
            // Очищаем форму
            document.getElementById('currentPassword').value = '';
            document.getElementById('newPassword').value = '';
            document.getElementById('confirmNewPassword').value = '';
            
            setTimeout(() => {
                if (messageDiv) messageDiv.innerHTML = '';
            }, 3000);
        });
    }
    
    // ========== УДАЛЕНИЕ АККАУНТА ==========
    
    const modal = document.getElementById('confirmModal');
    let pendingAction = null;
    
    function showModal(message, onConfirm) {
        const modalMessage = document.getElementById('modalMessage');
        if (modalMessage) modalMessage.innerText = message;
        if (modal) modal.style.display = 'flex';
        pendingAction = onConfirm;
    }
    
    function hideModal() {
        if (modal) modal.style.display = 'none';
        pendingAction = null;
    }
    
    const modalConfirmBtn = document.getElementById('modalConfirmBtn');
    const modalCancelBtn = document.getElementById('modalCancelBtn');
    
    if (modalConfirmBtn) {
        modalConfirmBtn.addEventListener('click', function() {
            if (pendingAction) {
                pendingAction();
            }
            hideModal();
        });
    }
    
    if (modalCancelBtn) {
        modalCancelBtn.addEventListener('click', hideModal);
    }
    
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                hideModal();
            }
        });
    }
    
    const deleteAccountBtn = document.getElementById('deleteAccountBtn');
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener('click', function() {
            showModal('Вы уверены, что хотите удалить аккаунт? Все ваши транзакции и настройки будут потеряны безвозвратно.', function() {
                delete users[currentUser.email];
                saveUsers(users);
                localStorage.removeItem(`avatar_${currentUser.email}`);
                logout();
            });
        });
    }
})();