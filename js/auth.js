// TibbX Authentication System
// Bu fayl bütün qeydiyyat, giriş və istifadəçi idarəetməsi funksiyalarını ehtiva edir

// Global authentication state
let currentUser = null;
let isAuthenticated = false;

// DOM yükləndikdə
document.addEventListener('DOMContentLoaded', function() {
    // Auth sistemini işə sal
    initializeAuthSystem();
    
    // Əgər dashboard səhifəsindədirsə, girişi yoxla
    if (window.location.pathname.includes('dashboard')) {
        checkAuthStatus();
    }
    
    // Demo istifadəçiləri yarat (əgər yoxdursa)
    createDemoUsers();
});

// Authentication sistemini işə salmaq
function initializeAuthSystem() {
    // Bütün giriş formalarını təyin et
    setupLoginForms();
    
    // Bütün qeydiyyat formalarını təyin et
    setupRegistrationForms();
    
    // Şifrə unutma formalarını təyin et
    setupForgotPasswordForms();
    
    // Profil yeniləmə formalarını təyin et
    setupProfileUpdateForms();
    
    // İstifadəçi sessiyasını yoxlamaq
    checkUserSession();
    
    // Auto-logout timer başlatmaq
    startAutoLogoutTimer();
}

// Giriş formalarını təyin etmək
function setupLoginForms() {
    // Əsas giriş forması
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Admin giriş forması
    const adminLoginForm = document.getElementById('admin-login-form');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', handleAdminLogin);
    }
    
    // Çıxış düymələri
    const logoutButtons = document.querySelectorAll('#logout-btn, .logout-btn');
    logoutButtons.forEach(button => {
        button.addEventListener('click', handleLogout);
    });
}

// Qeydiyyat formalarını təyin etmək
function setupRegistrationForms() {
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegistration);
        
        // Rol dəyişdikdə əlavə sahələri göstərmək
        const roleSelect = document.getElementById('reg-user-type');
        if (roleSelect) {
            roleSelect.addEventListener('change', function() {
                toggleRegistrationFields(this.value);
            });
        }
    }
}

// Şifrə unutma formalarını təyin etmək
function setupForgotPasswordForms() {
    const forgotPasswordLinks = document.querySelectorAll('a[href="#forgot-password"], .forgot-password');
    forgotPasswordLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            showForgotPasswordModal();
        });
    });
    
    const forgotPasswordForm = document.getElementById('forgot-password-form');
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', handleForgotPassword);
    }
}

// Profil yeniləmə formalarını təyin etmək
function setupProfileUpdateForms() {
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }
}

// Giriş prosesini idarə etmək
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const userType = document.getElementById('login-user-type').value;
    
    // Validasiya
    if (!validateEmail(email)) {
        showAuthError('Zəhmət olmasa düzgün e-poçt ünvanı daxil edin');
        return;
    }
    
    if (!password) {
        showAuthError('Zəhmət olmasa şifrə daxil edin');
        return;
    }
    
    if (!userType) {
        showAuthError('Zəhmət olmasa istifadəçi növünü seçin');
        return;
    }
    
    // Loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Giriş edilir...';
    submitBtn.disabled = true;
    
    // Giriş yoxlaması
    setTimeout(() => {
        const user = authenticateUser(email, password, userType);
        
        if (user) {
            // Giriş uğurlu
            loginUser(user);
            
            // Modalı bağlamaq
            const modal = document.getElementById('login-modal');
            if (modal) {
                closeModal(modal);
            }
            
            // Dashboard-a yönləndirmək
            redirectToDashboard(user.role);
        } else {
            // Giriş uğursuz
            showAuthError('E-poçt, şifrə və ya istifadəçi növü səhvdir');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }, 1500); // Simulate API delay
}

// Admin girişi
function handleAdminLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('admin-username').value.trim();
    const password = document.getElementById('admin-password').value;
    
    if (!username || !password) {
        showAuthError('Zəhmət olmasa bütün sahələri doldurun');
        return;
    }
    
    // Loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Giriş edilir...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        const admin = authenticateAdmin(username, password);
        
        if (admin) {
            // Admin girişi uğurlu
            loginAdmin(admin);
            
            // Modalı bağlamaq
            const modal = document.getElementById('admin-login-modal');
            if (modal) {
                closeModal(modal);
            }
            
            // Admin dashboard-a yönləndirmək
            window.location.href = 'admin-dashboard.html';
        } else {
            showAuthError('Admin məlumatları səhvdir');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }, 1500);
}

// Qeydiyyat prosesini idarə etmək
function handleRegistration(e) {
    e.preventDefault();
    
    const userType = document.getElementById('reg-user-type').value;
    const fullname = document.getElementById('reg-fullname').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;
    
    // Validasiya
    if (!userType) {
        showAuthError('Zəhmət olmasa istifadəçi növünü seçin');
        return;
    }
    
    if (!fullname) {
        showAuthError('Zəhmət olmasa ad soyad daxil edin');
        return;
    }
    
    if (!validateEmail(email)) {
        showAuthError('Zəhmət olmasa düzgün e-poçt ünvanı daxil edin');
        return;
    }
    
    if (!validatePhone(phone)) {
        showAuthError('Zəhmət olmasa düzgün telefon nömrəsi daxil edin');
        return;
    }
    
    if (!validatePassword(password)) {
        showAuthError('Şifrə ən azı 6 simvol uzunluğunda olmalıdır');
        return;
    }
    
    if (password !== confirmPassword) {
        showAuthError('Şifrələr uyğun gəlmir');
        return;
    }
    
    // İstifadəçi növünə görə əlavə validasiya
    let additionalData = {};
    if (userType === 'doctor') {
        const specialty = document.getElementById('reg-specialty')?.value.trim();
        const license = document.getElementById('reg-license')?.value.trim();
        
        if (!specialty) {
            showAuthError('Zəhmət olmasa ixtisasınızı daxil edin');
            return;
        }
        
        if (!license) {
            showAuthError('Zəhmət olmasa lisenziya nömrənizi daxil edin');
            return;
        }
        
        additionalData = { specialty, license };
    }
    
    if (userType === 'pharmacy') {
        const address = document.getElementById('reg-address')?.value.trim();
        const licenseNumber = document.getElementById('reg-license-number')?.value.trim();
        
        if (!address) {
            showAuthError('Zəhmət olmasa aptek ünvanını daxil edin');
            return;
        }
        
        if (!licenseNumber) {
            showAuthError('Zəhmət olmasa fəaliyyət lisenziya nömrəsini daxil edin');
            return;
        }
        
        additionalData = { address, licenseNumber };
    }
    
    // Loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Qeydiyyat olunur...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        // İstifadəçi yaratmaq
        const newUser = createUser(userType, fullname, email, phone, password, additionalData);
        
        if (newUser) {
            // Qeydiyyat uğurlu
            showAuthSuccess('Qeydiyyat uğurla tamamlandı!');
            
            // Modalı bağlamaq
            const modal = document.getElementById('register-modal');
            if (modal) {
                closeModal(modal);
            }
            
            // Giriş modalını açmaq
            setTimeout(() => {
                document.getElementById('login-modal').classList.add('active');
                // Formu doldurmaq
                document.getElementById('login-email').value = email;
                document.getElementById('login-user-type').value = userType;
            }, 1000);
        } else {
            showAuthError('Bu e-poçt ünvanı ilə artıq qeydiyyatdan keçilib');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }, 2000);
}

// Şifrə unutma prosesi
function handleForgotPassword(e) {
    e.preventDefault();
    
    const email = document.getElementById('forgot-email').value.trim();
    
    if (!validateEmail(email)) {
        showAuthError('Zəhmət olmasa düzgün e-poçt ünvanı daxil edin');
        return;
    }
    
    // Loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Göndərilir...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        const userExists = checkIfUserExists(email);
        
        if (userExists) {
            // Reset link göndərmək (demo)
            sendPasswordResetEmail(email);
            
            showAuthSuccess('Şifrə sıfırlama linki e-poçtunuza göndərildi');
            
            // Modalı bağlamaq
            const modal = document.getElementById('forgot-password-modal');
            if (modal) {
                closeModal(modal);
            }
        } else {
            showAuthError('Bu e-poçt ünvanı ilə qeydiyyatdan keçilməyib');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }, 1500);
}

// Profil yeniləmə
function handleProfileUpdate(e) {
    e.preventDefault();
    
    const userId = document.getElementById('profile-user-id').value;
    const fullname = document.getElementById('profile-fullname').value.trim();
    const phone = document.getElementById('profile-phone').value.trim();
    const currentPassword = document.getElementById('profile-current-password').value;
    const newPassword = document.getElementById('profile-new-password').value;
    const confirmPassword = document.getElementById('profile-confirm-password').value;
    
    // Validasiya
    if (!fullname) {
        showAuthError('Zəhmət olmasa ad soyad daxil edin');
        return;
    }
    
    if (!validatePhone(phone)) {
        showAuthError('Zəhmət olmasa düzgün telefon nömrəsi daxil edin');
        return;
    }
    
    // Şifrə dəyişikliyi
    if (newPassword) {
        if (!currentPassword) {
            showAuthError('Zəhmət olmasa cari şifrəni daxil edin');
            return;
        }
        
        if (!validatePassword(newPassword)) {
            showAuthError('Yeni şifrə ən azı 6 simvol uzunluğunda olmalıdır');
            return;
        }
        
        if (newPassword !== confirmPassword) {
            showAuthError('Yeni şifrələr uyğun gəlmir');
            return;
        }
        
        // Cari şifrəni yoxlamaq
        if (!verifyCurrentPassword(userId, currentPassword)) {
            showAuthError('Cari şifrə səhvdir');
            return;
        }
    }
    
    // Loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saxlanılır...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        // Profil məlumatlarını yeniləmək
        updateUserProfile(userId, {
            fullname,
            phone,
            password: newPassword || undefined
        });
        
        showAuthSuccess('Profil məlumatları uğurla yeniləndi');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // İstifadəçi məlumatlarını yeniləmək
        updateCurrentUserDisplay();
    }, 1500);
}

// Qeydiyyat sahələrini göstərmək/gizlətmək
function toggleRegistrationFields(role) {
    const doctorFields = document.getElementById('doctor-fields');
    const pharmacyFields = document.getElementById('pharmacy-fields');
    
    // Bütün əlavə sahələri gizlətmək
    if (doctorFields) doctorFields.style.display = 'none';
    if (pharmacyFields) pharmacyFields.style.display = 'none';
    
    // Seçilən rol üçün sahələri göstərmək
    if (role === 'doctor' && doctorFields) {
        doctorFields.style.display = 'block';
    } else if (role === 'pharmacy' && pharmacyFields) {
        pharmacyFields.style.display = 'block';
    }
}

// İstifadəçi autentifikasiyası
function authenticateUser(email, password, userType) {
    const users = JSON.parse(localStorage.getItem('tibbx_users')) || [];
    
    // İstifadəçini tapmaq
    const user = users.find(u => 
        u.email === email && 
        u.password === password && 
        u.role === userType &&
        u.status === 'active'
    );
    
    return user || null;
}

// Admin autentifikasiyası
function authenticateAdmin(username, password) {
    const adminUsers = JSON.parse(localStorage.getItem('tibbx_admins')) || [
        { username: 'admin', password: 'admin123', role: 'admin' },
        { username: 'superadmin', password: 'super123', role: 'admin' }
    ];
    
    const admin = adminUsers.find(a => 
        a.username === username && 
        a.password === password
    );
    
    return admin || null;
}

// Yeni istifadəçi yaratmaq
function createUser(role, fullname, email, phone, password, additionalData = {}) {
    const users = JSON.parse(localStorage.getItem('tibbx_users')) || [];
    
    // E-poçtun artıq istifadə edilib-edilmədiyini yoxlamaq
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return null;
    }
    
    // Yeni istifadəçi obyekti yaratmaq
    const newUser = {
        id: generateUserId(),
        role: role,
        fullname: fullname,
        email: email,
        phone: phone,
        password: password, // Real tətbiqdə bu hash edilməlidir
        ...additionalData,
        registeredAt: new Date().toISOString(),
        lastLogin: null,
        status: 'pending', // Admin təsdiqi tələb oluna bilər
        isVerified: false,
        profileImage: null
    };
    
    // İstifadəçilər siyahısına əlavə etmək
    users.push(newUser);
    localStorage.setItem('tibbx_users', JSON.stringify(users));
    
    return newUser;
}

// İstifadəçi girişi
function loginUser(user) {
    // İstifadəçi sessiyasını yaratmaq
    const session = {
        userId: user.id,
        role: user.role,
        email: user.email,
        fullname: user.fullname,
        loginTime: new Date().toISOString(),
        token: generateAuthToken()
    };
    
    // Sessiyanı localStorage-da saxlatmaq
    localStorage.setItem('tibbx_session', JSON.stringify(session));
    localStorage.setItem('tibbx_current_user', JSON.stringify(user));
    
    // Son giriş tarixini yeniləmək
    updateUserLastLogin(user.id);
    
    // Global dəyişənləri yeniləmək
    currentUser = user;
    isAuthenticated = true;
    
    // Giriş uğurlu bildirişi
    showAuthSuccess(`${user.role === 'patient' ? 'Xəstə' : 
                     user.role === 'doctor' ? 'Həkim' : 
                     user.role === 'pharmacy' ? 'Aptek' : 'İstifadəçi'} kimi daxil oldunuz`);
}

// Admin girişi
function loginAdmin(admin) {
    // Admin sessiyasını yaratmaq
    const session = {
        username: admin.username,
        role: 'admin',
        loginTime: new Date().toISOString(),
        token: generateAuthToken()
    };
    
    // Sessiyanı saxlatmaq
    localStorage.setItem('tibbx_admin_session', JSON.stringify(session));
    localStorage.setItem('tibbx_admin', JSON.stringify(admin));
    
    // Global dəyişənləri yeniləmək
    currentUser = admin;
    isAuthenticated = true;
    
    showAuthSuccess('Admin kimi daxil oldunuz');
}

// İstifadəçi çıxışı
function handleLogout(e) {
    if (e) e.preventDefault();
    
    // Təsdiq soruşmaq
    if (!confirm('Hesabınızdan çıxmaq istədiyinizə əminsiniz?')) {
        return;
    }
    
    // Sessiyanı təmizləmək
    localStorage.removeItem('tibbx_session');
    localStorage.removeItem('tibbx_current_user');
    localStorage.removeItem('tibbx_admin_session');
    localStorage.removeItem('tibbx_admin');
    
    // Global dəyişənləri sıfırlamaq
    currentUser = null;
    isAuthenticated = false;
    
    // Çıxış uğurlu bildirişi
    showAuthSuccess('Uğurla çıxış etdiniz');
    
    // Əsas səhifəyə yönləndirmək
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

// İstifadəçi sessiyasını yoxlamaq
function checkUserSession() {
    const userSession = localStorage.getItem('tibbx_session');
    const adminSession = localStorage.getItem('tibbx_admin_session');
    
    if (userSession) {
        const session = JSON.parse(userSession);
        const users = JSON.parse(localStorage.getItem('tibbx_users')) || [];
        const user = users.find(u => u.id === session.userId);
        
        if (user) {
            currentUser = user;
            isAuthenticated = true;
            
            // Sessiya vaxtını yoxlamaq
            if (isSessionExpired(session.loginTime)) {
                handleLogout();
                showAuthError('Sessiyanızın müddəti bitib. Zəhmət olmasa yenidən daxil olun');
            }
        }
    } else if (adminSession) {
        const session = JSON.parse(adminSession);
        const admin = JSON.parse(localStorage.getItem('tibbx_admin') || '{}');
        
        if (admin.username === session.username) {
            currentUser = admin;
            isAuthenticated = true;
            
            // Sessiya vaxtını yoxlamaq
            if (isSessionExpired(session.loginTime)) {
                handleLogout();
                showAuthError('Admin sessiyanızın müddəti bitib. Zəhmət olmasa yenidən daxil olun');
            }
        }
    }
}

// Sessiyanın müddətinin bitib-bitmədiyini yoxlamaq
function isSessionExpired(loginTime) {
    const loginDate = new Date(loginTime);
    const now = new Date();
    const hoursDiff = (now - loginDate) / (1000 * 60 * 60);
    
    // Sessiya 24 saatdan çoxdursa, bitmiş sayılır
    return hoursDiff > 24;
}

// Dashboard-a yönləndirmək
function redirectToDashboard(role) {
    let dashboardUrl = '';
    
    switch(role) {
        case 'patient':
            dashboardUrl = 'patient-dashboard.html';
            break;
        case 'doctor':
            dashboardUrl = 'doctor-dashboard.html';
            break;
        case 'pharmacy':
            dashboardUrl = 'pharmacy-dashboard.html';
            break;
        default:
            dashboardUrl = 'index.html';
    }
    
    // Yönləndirmə
    setTimeout(() => {
        window.location.href = dashboardUrl;
    }, 1000);
}

// İstifadəçinin giriş statusunu yoxlamaq
function checkAuthStatus() {
    const currentPage = window.location.pathname;
    
    // Dashboard səhifələri üçün giriş tələb olunur
    if (currentPage.includes('dashboard')) {
        const userSession = localStorage.getItem('tibbx_session');
        const adminSession = localStorage.getItem('tibbx_admin_session');
        
        if (!userSession && !adminSession) {
            // Giriş edilməyib, əsas səhifəyə yönləndir
            window.location.href = 'index.html';
            return false;
        }
        
        // Səhifə rolu ilə istifadəçi rolu uyğunluğunu yoxlamaq
        if (currentPage.includes('patient-dashboard')) {
            if (!userSession || JSON.parse(userSession).role !== 'patient') {
                window.location.href = 'index.html';
                return false;
            }
        } else if (currentPage.includes('doctor-dashboard')) {
            if (!userSession || JSON.parse(userSession).role !== 'doctor') {
                window.location.href = 'index.html';
                return false;
            }
        } else if (currentPage.includes('pharmacy-dashboard')) {
            if (!userSession || JSON.parse(userSession).role !== 'pharmacy') {
                window.location.href = 'index.html';
                return false;
            }
        } else if (currentPage.includes('admin-dashboard')) {
            if (!adminSession) {
                window.location.href = 'index.html';
                return false;
            }
        }
    }
    
    return true;
}

// Demo istifadəçiləri yaratmaq
function createDemoUsers() {
    // Demo istifadəçilər yalnız boş olduqda yaradılır
    if (!localStorage.getItem('tibbx_users')) {
        const demoUsers = [
            {
                id: 'user_001',
                role: 'patient',
                fullname: 'Əli Hüseynov',
                email: 'patient@demo.com',
                phone: '+994501234567',
                password: 'demo123',
                registeredAt: '2023-01-15T10:30:00Z',
                lastLogin: null,
                status: 'active',
                isVerified: true,
                profileImage: null
            },
            {
                id: 'user_002',
                role: 'doctor',
                fullname: 'Dr. Ayşə Əliyeva',
                email: 'doctor@demo.com',
                phone: '+994551234567',
                password: 'demo123',
                specialty: 'Ümumi həkim',
                license: 'MED123456',
                registeredAt: '2023-01-10T09:15:00Z',
                lastLogin: null,
                status: 'active',
                isVerified: true,
                profileImage: null,
                rating: 4.8,
                totalPatients: 124
            },
            {
                id: 'user_003',
                role: 'pharmacy',
                fullname: 'Səhiyyə Apteki',
                email: 'pharmacy@demo.com',
                phone: '+994121234567',
                password: 'demo123',
                address: 'Bakı, Nizami küçəsi 123',
                licenseNumber: 'PHARM789012',
                registeredAt: '2023-01-05T14:20:00Z',
                lastLogin: null,
                status: 'active',
                isVerified: true,
                profileImage: null,
                workingHours: '09:00 - 22:00',
                deliveryAvailable: true
            }
        ];
        
        localStorage.setItem('tibbx_users', JSON.stringify(demoUsers));
    }
}

// İstifadəçi ID generasiyası
function generateUserId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Auth token generasiyası
function generateAuthToken() {
    return 'tibbx_token_' + Date.now() + '_' + Math.random().toString(36).substr(2, 16);
}

// E-poçt validasiyası
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Telefon validasiyası
function validatePhone(phone) {
    // Azərbaycan telefon nömrəsi formatı (+994 XX XXX XX XX)
    const re = /^\+994\s?\d{2}\s?\d{3}\s?\d{2}\s?\d{2}$/;
    return re.test(phone) || /^0\d{9}$/.test(phone);
}

// Şifrə validasiyası
function validatePassword(password) {
    return password.length >= 6;
}

// İstifadəçinin mövcud olub-olmadığını yoxlamaq
function checkIfUserExists(email) {
    const users = JSON.parse(localStorage.getItem('tibbx_users')) || [];
    return users.some(user => user.email === email);
}

// Cari şifrəni yoxlamaq
function verifyCurrentPassword(userId, currentPassword) {
    const users = JSON.parse(localStorage.getItem('tibbx_users')) || [];
    const user = users.find(u => u.id === userId);
    
    return user && user.password === currentPassword;
}

// İstifadəçi profili yeniləmək
function updateUserProfile(userId, updates) {
    const users = JSON.parse(localStorage.getItem('tibbx_users')) || [];
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex !== -1) {
        // Şifrə yenilənirsə
        if (updates.password) {
            updates.password = updates.password; // Real tətbiqdə hash edilməlidir
        }
        
        // İstifadəçi məlumatlarını yeniləmək
        users[userIndex] = { ...users[userIndex], ...updates };
        localStorage.setItem('tibbx_users', JSON.stringify(users));
        
        // Cari istifadəçini yeniləmək
        const currentUserData = JSON.parse(localStorage.getItem('tibbx_current_user') || '{}');
        if (currentUserData.id === userId) {
            localStorage.setItem('tibbx_current_user', JSON.stringify(users[userIndex]));
        }
        
        return true;
    }
    
    return false;
}

// İstifadəçinin son giriş tarixini yeniləmək
function updateUserLastLogin(userId) {
    const users = JSON.parse(localStorage.getItem('tibbx_users')) || [];
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex !== -1) {
        users[userIndex].lastLogin = new Date().toISOString();
        localStorage.setItem('tibbx_users', JSON.stringify(users));
    }
}

// Cari istifadəçi məlumatlarını göstərmək
function updateCurrentUserDisplay() {
    const user = JSON.parse(localStorage.getItem('tibbx_current_user'));
    const admin = JSON.parse(localStorage.getItem('tibbx_admin'));
    
    if (user) {
        const userNameElements = document.querySelectorAll('.user-name, .current-user-name');
        const userRoleElements = document.querySelectorAll('.user-role, .current-user-role');
        
        userNameElements.forEach(el => {
            el.textContent = user.fullname || user.email;
        });
        
        userRoleElements.forEach(el => {
            el.textContent = user.role === 'patient' ? 'Xəstə' :
                            user.role === 'doctor' ? 'Həkim' :
                            user.role === 'pharmacy' ? 'Aptek' : 'İstifadəçi';
        });
    } else if (admin) {
        const userNameElements = document.querySelectorAll('.user-name, .current-user-name');
        const userRoleElements = document.querySelectorAll('.user-role, .current-user-role');
        
        userNameElements.forEach(el => {
            el.textContent = admin.username || 'Admin';
        });
        
        userRoleElements.forEach(el => {
            el.textContent = 'Admin';
        });
    }
}

// Auto-logout timer
function startAutoLogoutTimer() {
    // Hər 5 dəqiqədən bir sessiyanı yoxlamaq
    setInterval(() => {
        if (isAuthenticated) {
            checkUserSession();
        }
    }, 5 * 60 * 1000); // 5 dəqiqə
}

// Şifrə unutma modalını göstərmək
function showForgotPasswordModal() {
    // Modal HTML-i yaratmaq
    const modalHtml = `
        <div id="forgot-password-modal" class="modal active">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Şifrəni Unutmusunuz?</h3>
                    <span class="close-modal">&times;</span>
                </div>
                <div class="modal-body">
                    <form id="forgot-password-form">
                        <div class="form-group">
                            <label for="forgot-email">E-poçt ünvanınız</label>
                            <input type="email" id="forgot-email" placeholder="Qeydiyyat zamanı istifadə etdiyiniz e-poçt" required>
                        </div>
                        <div class="form-group">
                            <p class="help-text">Şifrə sıfırlama linki e-poçt ünvanınıza göndəriləcək.</p>
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Şifrə sıfırlama linki göndər</button>
                    </form>
                    <div class="modal-footer">
                        <p>Yenidən yadda saldınız? <a href="#login-modal" class="modal-trigger">Giriş edin</a></p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Modalı əlavə etmək
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Modal funksionallığını təyin etmək
    const modal = document.getElementById('forgot-password-modal');
    const closeBtn = modal.querySelector('.close-modal');
    const modalTrigger = modal.querySelector('.modal-trigger');
    
    closeBtn.addEventListener('click', () => closeModal(modal));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal);
    });
    
    // Digər modalı açmaq üçün trigger
    if (modalTrigger) {
        modalTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal(modal);
            const targetModal = document.querySelector(modalTrigger.getAttribute('href'));
            if (targetModal) targetModal.classList.add('active');
        });
    }
    
    // Formu təyin etmək
    const form = document.getElementById('forgot-password-form');
    if (form) {
        form.addEventListener('submit', handleForgotPassword);
    }
}

// Şifrə sıfırlama e-poçtu göndərmək
function sendPasswordResetEmail(email) {
    // Demo funksiya - real tətbiqdə burada e-poçt göndərilməlidir
    console.log(`Şifrə sıfırlama linki göndərildi: ${email}`);
    
    // Demo məqsədli - localStorage-da reset token saxlayırıq
    const resetToken = generateAuthToken();
    const resetData = {
        email: email,
        token: resetToken,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 saat
    };
    
    localStorage.setItem('tibbx_reset_' + email, JSON.stringify(resetData));
}

// Modalı bağlamaq
function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    
    // Formları təmizləmək
    const forms = modal.querySelectorAll('form');
    forms.forEach(form => form.reset());
}

// Auth xəta mesajı göstərmək
function showAuthError(message) {
    // Xəta mesajı elementi yaratmaq
    let errorElement = document.querySelector('.auth-error-message');
    
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'auth-error-message';
        errorElement.style.cssText = `
            background-color: #f8d7da;
            color: #721c24;
            padding: 12px 15px;
            border-radius: var(--border-radius);
            margin-bottom: 20px;
            border: 1px solid #f5c6cb;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideInDown 0.3s ease;
        `;
        
        // Formdan əvvəl əlavə etmək
        const form = document.querySelector('form');
        if (form) {
            form.parentNode.insertBefore(errorElement, form);
        } else {
            document.body.appendChild(errorElement);
        }
    }
    
    errorElement.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    
    // 5 saniyədən sonra silmək
    setTimeout(() => {
        if (errorElement.parentNode) {
            errorElement.style.animation = 'slideOutUp 0.3s ease';
            setTimeout(() => errorElement.remove(), 300);
        }
    }, 5000);
}

// Auth uğur mesajı göstərmək
function showAuthSuccess(message) {
    // Uğur mesajı elementi yaratmaq
    let successElement = document.querySelector('.auth-success-message');
    
    if (!successElement) {
        successElement = document.createElement('div');
        successElement.className = 'auth-success-message';
        successElement.style.cssText = `
            background-color: #d4edda;
            color: #155724;
            padding: 12px 15px;
            border-radius: var(--border-radius);
            margin-bottom: 20px;
            border: 1px solid #c3e6cb;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideInDown 0.3s ease;
        `;
        
        // Ən yuxarıda göstərmək
        const container = document.querySelector('.container, .modal-body, .dashboard-content');
        if (container) {
            container.insertBefore(successElement, container.firstChild);
        } else {
            document.body.appendChild(successElement);
        }
    }
    
    successElement.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    // 5 saniyədən sonra silmək
    setTimeout(() => {
        if (successElement.parentNode) {
            successElement.style.animation = 'slideOutUp 0.3s ease';
            setTimeout(() => successElement.remove(), 300);
        }
    }, 5000);
}

// İstifadəçi rolunu almaq
function getUserRole() {
    if (currentUser) {
        return currentUser.role;
    }
    
    const session = localStorage.getItem('tibbx_session');
    const adminSession = localStorage.getItem('tibbx_admin_session');
    
    if (session) {
        return JSON.parse(session).role;
    } else if (adminSession) {
        return 'admin';
    }
    
    return null;
}

// İstifadəçi ID-ni almaq
function getUserId() {
    if (currentUser) {
        return currentUser.id;
    }
    
    const session = localStorage.getItem('tibbx_session');
    if (session) {
        return JSON.parse(session).userId;
    }
    
    return null;
}

// Giriş edib-etmədiyini yoxlamaq
function isLoggedIn() {
    return isAuthenticated;
}

// Admin olub-olmadığını yoxlamaq
function isAdmin() {
    return getUserRole() === 'admin';
}

// İstifadəçi məlumatlarını almaq
function getUserData() {
    if (currentUser) {
        return currentUser;
    }
    
    const userData = localStorage.getItem('tibbx_current_user');
    const adminData = localStorage.getItem('tibbx_admin');
    
    if (userData) {
        return JSON.parse(userData);
    } else if (adminData) {
        return JSON.parse(adminData);
    }
    
    return null;
}

// Export funksiyaları (əgər modul istifadə olunursa)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initializeAuthSystem,
        checkAuthStatus,
        isLoggedIn,
        isAdmin,
        getUserRole,
        getUserId,
        getUserData,
        loginUser,
        loginAdmin,
        handleLogout,
        createUser,
        authenticateUser,
        authenticateAdmin
    };
}