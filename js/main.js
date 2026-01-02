// DOM yükləndikdə
document.addEventListener('DOMContentLoaded', function() {
    // Mobil menyu funksionalığı
    const mobileMenu = document.getElementById('mobile-menu');
    const navMenu = document.querySelector('.nav-menu');
    
    if (mobileMenu) {
        mobileMenu.addEventListener('click', function() {
            this.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
    
    // Modal funksionalığı
    const modalTriggers = document.querySelectorAll('.modal-trigger');
    const closeModalButtons = document.querySelectorAll('.close-modal');
    const modals = document.querySelectorAll('.modal');
    
    modalTriggers.forEach(trigger => {
        trigger.addEventListener('click', function(e) {
            e.preventDefault();
            const target = this.getAttribute('href');
            const modal = document.querySelector(target);
            
            if (modal) {
                // Qeydiyyat modalında rol seçimi
                const role = this.getAttribute('data-role');
                if (role && modal.id === 'register-modal') {
                    const roleSelect = document.getElementById('reg-user-type');
                    if (roleSelect) {
                        roleSelect.value = role;
                        updateRegistrationFields(role);
                    }
                }
                
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });
    
    closeModalButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modal = this.closest('.modal');
            closeModal(modal);
        });
    });
    
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeModal(this);
            }
        });
    });
    
    // Qeydiyyat formasında rol dəyişdikdə
    const regUserType = document.getElementById('reg-user-type');
    if (regUserType) {
        regUserType.addEventListener('change', function() {
            updateRegistrationFields(this.value);
        });
    }
    
    // Login formunun idarə edilməsi
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            const userType = document.getElementById('login-user-type').value;
            
            if (email && password && userType) {
                // Burada real authentication üçün API çağırışı olmalıdır
                // Demo məqsədləri üçün localStorage istifadə edirik
                const users = JSON.parse(localStorage.getItem('tibbx_users')) || [];
                const user = users.find(u => u.email === email && u.password === password && u.role === userType);
                
                if (user) {
                    // Giriş uğurlu
                    localStorage.setItem('tibbx_current_user', JSON.stringify(user));
                    showNotification('Giriş uğurlu! Yönləndirilir...', 'success');
                    
                    // Modalı bağlayırıq
                    closeModal(document.getElementById('login-modal'));
                    
                    // 2 saniyə gözləyib dashboard-a yönləndir
                    setTimeout(() => {
                        switch(userType) {
                            case 'patient':
                                window.location.href = 'patient-dashboard.html';
                                break;
                            case 'doctor':
                                window.location.href = 'doctor-dashboard.html';
                                break;
                            case 'pharmacy':
                                window.location.href = 'pharmacy-dashboard.html';
                                break;
                        }
                    }, 2000);
                } else {
                    showNotification('E-poçt, şifrə və ya istifadəçi növü səhvdir!', 'error');
                }
            } else {
                showNotification('Zəhmət olmasa bütün sahələri doldurun.', 'error');
            }
        });
    }
    
    // Qeydiyyat formunun idarə edilməsi
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const userType = document.getElementById('reg-user-type').value;
            const fullname = document.getElementById('reg-fullname').value;
            const email = document.getElementById('reg-email').value;
            const phone = document.getElementById('reg-phone').value;
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-confirm-password').value;
            
            // Şifrə uyğunluğunu yoxlamaq
            if (password !== confirmPassword) {
                showNotification('Şifrələr uyğun gəlmir!', 'error');
                return;
            }
            
            // Əlavə sahələr
            let specialty = '';
            let license = '';
            let address = '';
            let licenseNumber = '';
            
            if (userType === 'doctor') {
                specialty = document.getElementById('reg-specialty').value;
                license = document.getElementById('reg-license').value;
            }
            
            if (userType === 'pharmacy') {
                address = document.getElementById('reg-address').value;
                licenseNumber = document.getElementById('reg-license-number').value;
            }
            
            // İstifadəçi məlumatlarını yığmaq
            const userData = {
                id: Date.now(),
                role: userType,
                fullname: fullname,
                email: email,
                phone: phone,
                password: password, // Real tətbiqdə şifrə hash edilməlidir
                specialty: specialty,
                license: license,
                address: address,
                licenseNumber: licenseNumber,
                registeredAt: new Date().toISOString(),
                status: 'active'
            };
            
            // İstifadəçiləri localStorage-da saxlayırıq
            const users = JSON.parse(localStorage.getItem('tibbx_users')) || [];
            
            // E-poçtun artıq istifadə edilib-edilmədiyini yoxlamaq
            const existingUser = users.find(u => u.email === email);
            if (existingUser) {
                showNotification('Bu e-poçt ünvanı ilə artıq qeydiyyatdan keçilib!', 'error');
                return;
            }
            
            // Yeni istifadəçini əlavə et
            users.push(userData);
            localStorage.setItem('tibbx_users', JSON.stringify(users));
            
            showNotification('Qeydiyyat uğurla tamamlandı!', 'success');
            
            // Modalı bağlayırıq
            closeModal(document.getElementById('register-modal'));
            
            // 2 saniyə gözləyib login modalını açırıq
            setTimeout(() => {
                document.getElementById('login-modal').classList.add('active');
                // Formu doldurmaq
                document.getElementById('login-email').value = email;
                document.getElementById('login-user-type').value = userType;
            }, 2000);
        });
    }
    
    // Admin login formu
    const adminLoginForm = document.getElementById('admin-login-form');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('admin-username').value;
            const password = document.getElementById('admin-password').value;
            
            // Demo admin məlumatları
            const adminUsers = [
                { username: 'admin', password: 'admin123' },
                { username: 'superadmin', password: 'super123' }
            ];
            
            const validAdmin = adminUsers.find(admin => admin.username === username && admin.password === password);
            
            if (validAdmin) {
                // Admin girişi uğurlu
                localStorage.setItem('tibbx_admin', JSON.stringify({
                    username: username,
                    loggedInAt: new Date().toISOString()
                }));
                
                showNotification('Admin girişi uğurlu! Yönləndirilir...', 'success');
                
                // Modalı bağlayırıq
                closeModal(document.getElementById('admin-login-modal'));
                
                // 2 saniyə gözləyib admin dashboard-a yönləndir
                setTimeout(() => {
                    window.location.href = 'admin-dashboard.html';
                }, 2000);
            } else {
                showNotification('Admin məlumatları səhvdir!', 'error');
            }
        });
    }
    
    // Navbar linklərinə klik olunduqda mobil menyunu bağlamaq
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
    
    // Scroll to top funksionallığı
    const scrollToTopBtn = document.createElement('div');
    scrollToTopBtn.className = 'scroll-to-top';
    scrollToTopBtn.innerHTML = '<i class="fas fa-chevron-up"></i>';
    document.body.appendChild(scrollToTopBtn);
    
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            scrollToTopBtn.classList.add('active');
        } else {
            scrollToTopBtn.classList.remove('active');
        }
    });
    
    scrollToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    // Notification sistemi
    const notificationContainer = document.createElement('div');
    notificationContainer.id = 'notification-container';
    document.body.appendChild(notificationContainer);
    
    // Demo məlumatları yaratmaq (ilk dəfə işə salındıqda)
    initializeDemoData();
});

// Qeydiyyat sahələrini yeniləmək
function updateRegistrationFields(role) {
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

// Modalı bağlamaq
function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    
    // Formları təmizləmək
    const forms = modal.querySelectorAll('form');
    forms.forEach(form => form.reset());
    
    // Gizli sahələri sıfırlamaq
    const hiddenFields = modal.querySelectorAll('.hidden-fields');
    hiddenFields.forEach(field => field.style.display = 'none');
}

// Notification göstərmək
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    document.getElementById('notification-container').appendChild(notification);
    
    // Notification stilini tətbiq et
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: ${type === 'success' ? '#2a9d8f' : type === 'error' ? '#e76f51' : '#3a86ff'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-width: 300px;
        max-width: 400px;
        z-index: 3000;
        animation: slideInRight 0.3s ease;
    `;
    
    // Notification məzmunu stili
    notification.querySelector('.notification-content').style.cssText = `
        display: flex;
        align-items: center;
        gap: 10px;
        flex: 1;
    `;
    
    // Bağlama düyməsi
    notification.querySelector('.notification-close').style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 1.5rem;
        cursor: pointer;
        margin-left: 15px;
        line-height: 1;
    `;
    
    notification.querySelector('.notification-close').addEventListener('click', function() {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    });
    
    // 5 saniyədən sonra avtomatik silmək
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
    
    // Animation CSS əlavə etmək
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// Demo məlumatları yaratmaq
function initializeDemoData() {
    // Demo istifadəçilər yalnız boş olduqda yaradılır
    if (!localStorage.getItem('tibbx_users')) {
        const demoUsers = [
            {
                id: 1,
                role: 'patient',
                fullname: 'Əli Hüseynov',
                email: 'patient@demo.com',
                phone: '+994501234567',
                password: 'demo123',
                registeredAt: '2023-01-15T10:30:00Z',
                status: 'active'
            },
            {
                id: 2,
                role: 'doctor',
                fullname: 'Dr. Ayşə Əliyeva',
                email: 'doctor@demo.com',
                phone: '+994551234567',
                password: 'demo123',
                specialty: 'Ümumi həkim',
                license: 'MED123456',
                registeredAt: '2023-01-10T09:15:00Z',
                status: 'active'
            },
            {
                id: 3,
                role: 'pharmacy',
                fullname: 'Səhiyyə Apteki',
                email: 'pharmacy@demo.com',
                phone: '+994121234567',
                password: 'demo123',
                address: 'Bakı, Nizami küçəsi 123',
                licenseNumber: 'PHARM789012',
                registeredAt: '2023-01-05T14:20:00Z',
                status: 'active'
            }
        ];
        
        localStorage.setItem('tibbx_users', JSON.stringify(demoUsers));
    }
    
    // Demo randevular yalnız boş olduqda yaradılır
    if (!localStorage.getItem('tibbx_appointments')) {
        const demoAppointments = [
            {
                id: 1,
                patientId: 1,
                patientName: 'Əli Hüseynov',
                doctorId: 2,
                doctorName: 'Dr. Ayşə Əliyeva',
                date: '2023-12-20',
                time: '10:00',
                status: 'completed',
                symptoms: 'Baş ağrısı, halsızlıq',
                diagnosis: 'Qrip',
                prescription: 'Parasetamol 500mg, gündə 3 dəfə, yeməkdən sonra',
                nextAppointment: '2023-12-27',
                notes: 'İstirahət etmək, çox maye qəbul etmək'
            },
            {
                id: 2,
                patientId: 1,
                patientName: 'Əli Hüseynov',
                doctorId: 2,
                doctorName: 'Dr. Ayşə Əliyeva',
                date: '2023-12-27',
                time: '11:00',
                status: 'scheduled',
                symptoms: '',
                diagnosis: '',
                prescription: '',
                nextAppointment: '',
                notes: ''
            }
        ];
        
        localStorage.setItem('tibbx_appointments', JSON.stringify(demoAppointments));
    }
    
    // Demo reseptlər yalnız boş olduqda yaradılır
    if (!localStorage.getItem('tibbx_prescriptions')) {
        const demoPrescriptions = [
            {
                id: 1,
                appointmentId: 1,
                patientId: 1,
                patientName: 'Əli Hüseynov',
                doctorId: 2,
                doctorName: 'Dr. Ayşə Əliyeva',
                pharmacyId: 3,
                pharmacyName: 'Səhiyyə Apteki',
                medications: [
                    { name: 'Parasetamol 500mg', dosage: '1 tablet', frequency: 'gündə 3 dəfə', duration: '7 gün' },
                    { name: 'Vitamin C 1000mg', dosage: '1 tablet', frequency: 'gündə 1 dəfə', duration: '10 gün' }
                ],
                status: 'delivered',
                prescribedDate: '2023-12-20',
                deliveryDate: '2023-12-21',
                deliveryAddress: 'Bakı, Xətai rayonu, Mərdanov qardaşları 45'
            }
        ];
        
        localStorage.setItem('tibbx_prescriptions', JSON.stringify(demoPrescriptions));
    }
}

// Subscription Plans Functionality
function initializeSubscriptionSystem() {
    // Plan switcher toggle
    const planToggle = document.getElementById('plan-toggle');
    if (planToggle) {
        planToggle.addEventListener('change', function() {
            togglePlanPricing(this.checked);
        });
    }
    
    // FAQ accordion
    setupFAQAccordion();
    
    // Plan selection
    setupPlanSelection();
    
    // Load user's current plan
    loadUserSubscription();
}

// Plan pricing toggle
function togglePlanPricing(isYearly) {
    const monthlyPrices = document.querySelectorAll('.monthly-price');
    const yearlyPrices = document.querySelectorAll('.yearly-price');
    
    if (isYearly) {
        monthlyPrices.forEach(price => price.classList.add('hidden'));
        yearlyPrices.forEach(price => price.classList.remove('hidden'));
    } else {
        monthlyPrices.forEach(price => price.classList.remove('hidden'));
        yearlyPrices.forEach(price => price.classList.add('hidden'));
    }
}

// FAQ accordion setup
function setupFAQAccordion() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', function() {
            const faqItem = this.parentElement;
            const isActive = faqItem.classList.contains('active');
            
            // Close all FAQ items
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
            });
            
            // If it wasn't active, open it
            if (!isActive) {
                faqItem.classList.add('active');
            }
        });
    });
}

// Plan selection setup
function setupPlanSelection() {
    const planButtons = document.querySelectorAll('.plan-card .btn');
    
    planButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            const planType = this.getAttribute('data-plan');
            const planName = this.closest('.plan-card').querySelector('h3').textContent;
            
            // Save selected plan to localStorage
            localStorage.setItem('selected_plan', JSON.stringify({
                type: planType,
                name: planName,
                selectedAt: new Date().toISOString()
            }));
            
            // Show success message
            showNotification(`${planName} paketi seçildi. Qeydiyyatı tamamlamaq üçün davam edin.`, 'success');
            
            // Redirect to registration or open registration modal
            const registerModal = document.getElementById('register-modal');
            if (registerModal) {
                registerModal.classList.add('active');
            } else {
                window.location.href = 'index.html#register-modal';
            }
        });
    });
}

// Load user subscription
function loadUserSubscription() {
    const user = JSON.parse(localStorage.getItem('tibbx_current_user'));
    if (!user) return;
    
    const userSubscription = JSON.parse(localStorage.getItem(`user_subscription_${user.id}`));
    if (userSubscription) {
        displayCurrentPlan(userSubscription);
    }
}

// Display current plan
function displayCurrentPlan(subscription) {
    const planDisplay = document.createElement('div');
    planDisplay.className = 'current-plan-banner';
    planDisplay.innerHTML = `
        <div class="current-plan-content">
            <i class="fas fa-crown"></i>
            <div>
                <h4>Aktiv Abonəlik: ${subscription.planName}</h4>
                <p>Bitmə tarixi: ${formatDate(subscription.endDate)}</p>
            </div>
            <button class="btn btn-outline btn-small" id="manage-subscription">İdarə et</button>
        </div>
    `;
    
    planDisplay.style.cssText = `
        background: linear-gradient(135deg, var(--primary-color) 0%, #21867a 100%);
        color: white;
        padding: 15px 20px;
        border-radius: var(--border-radius);
        margin-bottom: 20px;
        box-shadow: var(--shadow);
    `;
    
    const currentPlanContent = planDisplay.querySelector('.current-plan-content');
    currentPlanContent.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 15px;
    `;
    
    currentPlanContent.querySelector('i').style.cssText = `
        font-size: 1.5rem;
    `;
    
    currentPlanContent.querySelector('div h4').style.cssText = `
        margin: 0 0 5px 0;
        font-size: 1rem;
    `;
    
    currentPlanContent.querySelector('div p').style.cssText = `
        margin: 0;
        font-size: 0.9rem;
        opacity: 0.9;
    `;
    
    // Add to dashboard
    const dashboardHeader = document.querySelector('.dashboard-header');
    if (dashboardHeader) {
        dashboardHeader.parentNode.insertBefore(planDisplay, dashboardHeader);
    }
    
    // Manage subscription button
    const manageBtn = document.getElementById('manage-subscription');
    if (manageBtn) {
        manageBtn.addEventListener('click', function() {
            showSubscriptionManagementModal(subscription);
        });
    }
}

// Subscription management modal
function showSubscriptionManagementModal(subscription) {
    const modalHtml = `
        <div id="subscription-management-modal" class="modal active">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Abonəliyi İdarə Et</h3>
                    <span class="close-modal">&times;</span>
                </div>
                <div class="modal-body">
                    <div class="subscription-info">
                        <div class="info-item">
                            <span>Paket:</span>
                            <strong>${subscription.planName}</strong>
                        </div>
                        <div class="info-item">
                            <span>Status:</span>
                            <span class="status-active">Aktiv</span>
                        </div>
                        <div class="info-item">
                            <span>Başlama tarixi:</span>
                            <span>${formatDate(subscription.startDate)}</span>
                        </div>
                        <div class="info-item">
                            <span>Bitmə tarixi:</span>
                            <span>${formatDate(subscription.endDate)}</span>
                        </div>
                        <div class="info-item">
                            <span>Növbəti ödəniş:</span>
                            <span>${formatDate(subscription.nextPayment)}</span>
                        </div>
                    </div>
                    
                    <div class="subscription-actions">
                        <button class="btn btn-outline btn-block" id="change-plan">Paketi Dəyiş</button>
                        <button class="btn btn-outline btn-block" id="cancel-subscription">Abonəliyi Dayandır</button>
                        <button class="btn btn-primary btn-block" id="renew-subscription">Abonəliyi Yenilə</button>
                    </div>
                    
                    <div class="usage-stats">
                        <h4>İstifadə Statistikası</h4>
                        <div class="stats-grid">
                            <div class="stat">
                                <i class="fas fa-user-md"></i>
                                <span>${subscription.usedConsultations || 0}/${subscription.totalConsultations || '∞'}</span>
                                <small>Həkim görüşü</small>
                            </div>
                            <div class="stat">
                                <i class="fas fa-prescription"></i>
                                <span>${subscription.usedPrescriptions || 0}</span>
                                <small>Resept</small>
                            </div>
                            <div class="stat">
                                <i class="fas fa-truck"></i>
                                <span>${subscription.usedDeliveries || 0}</span>
                                <small>Çatdırılma</small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Modal functionality
    const modal = document.getElementById('subscription-management-modal');
    const closeBtn = modal.querySelector('.close-modal');
    
    closeBtn.addEventListener('click', () => closeModal(modal));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal);
    });
    
    // Action buttons
    document.getElementById('change-plan').addEventListener('click', () => {
        closeModal(modal);
        window.location.href = 'index.html#subscription';
    });
    
    document.getElementById('cancel-subscription').addEventListener('click', () => {
        if (confirm('Abonəliyinizi dayandırmaq istədiyinizə əminsiniz? Dövrün sonuna qədər xidmətlərdən istifadə edə biləcəksiniz.')) {
            showNotification('Abonəliyiniz dayandırıldı', 'success');
            closeModal(modal);
        }
    });
    
    document.getElementById('renew-subscription').addEventListener('click', () => {
        showNotification('Abonəliyiniz uğurla yeniləndi', 'success');
        closeModal(modal);
    });
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('az-AZ', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Subscription registration integration
function integrateSubscriptionWithRegistration() {
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        // Add plan selection to registration form
        const planSelectionHtml = `
            <div class="form-group" id="plan-selection-group">
                <label for="selected-plan">Abonəlik Paketi</label>
                <div class="plan-options">
                    <div class="plan-option" data-plan="standart">
                        <input type="radio" id="plan-standart" name="selected-plan" value="standart" checked>
                        <label for="plan-standart">
                            <h5>Standart</h5>
                            <p>₼ 9.99/ay</p>
                            <small>Gündəlik sağlamlıq ehtiyacları</small>
                        </label>
                    </div>
                    <div class="plan-option" data-plan="premium">
                        <input type="radio" id="plan-premium" name="selected-plan" value="premium">
                        <label for="plan-premium">
                            <h5>Premium</h5>
                            <p>₼ 29.99/ay</p>
                            <small>Hərtərəfli qorunma</small>
                        </label>
                    </div>
                    <div class="plan-option" data-plan="family">
                        <input type="radio" id="plan-family" name="selected-plan" value="family">
                        <label for="plan-family">
                            <h5>Ailə</h5>
                            <p>₼ 49.99/ay</p>
                            <small>4 nəfərə qədər</small>
                        </label>
                    </div>
                </div>
            </div>
        `;
        
        // Insert before submit button
        const submitButton = registerForm.querySelector('button[type="submit"]');
        if (submitButton) {
            submitButton.insertAdjacentHTML('beforebegin', planSelectionHtml);
            
            // Add styles for plan options
            const style = document.createElement('style');
            style.textContent = `
                .plan-options {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                    gap: 15px;
                    margin-top: 10px;
                }
                
                .plan-option {
                    border: 2px solid #ddd;
                    border-radius: var(--border-radius);
                    padding: 15px;
                    cursor: pointer;
                    transition: var(--transition);
                }
                
                .plan-option:hover {
                    border-color: var(--primary-color);
                }
                
                .plan-option input[type="radio"] {
                    display: none;
                }
                
                .plan-option input[type="radio"]:checked + label {
                    color: var(--primary-color);
                }
                
                .plan-option label {
                    cursor: pointer;
                }
                
                .plan-option h5 {
                    margin: 0 0 5px 0;
                    font-size: 1.1rem;
                }
                
                .plan-option p {
                    margin: 0 0 5px 0;
                    font-weight: 600;
                    font-size: 1.2rem;
                }
                
                .plan-option small {
                    color: var(--gray-color);
                    font-size: 0.85rem;
                }
                
                .plan-option input[type="radio"]:checked + label .plan-option {
                    border-color: var(--primary-color);
                    background-color: rgba(42, 157, 143, 0.1);
                }
            `;
            document.head.appendChild(style);
            
            // Plan option selection
            const planOptions = document.querySelectorAll('.plan-option');
            planOptions.forEach(option => {
                option.addEventListener('click', function() {
                    const radio = this.querySelector('input[type="radio"]');
                    radio.checked = true;
                    
                    // Update visual selection
                    planOptions.forEach(opt => {
                        opt.style.borderColor = '#ddd';
                        opt.style.backgroundColor = 'white';
                    });
                    
                    this.style.borderColor = 'var(--primary-color)';
                    this.style.backgroundColor = 'rgba(42, 157, 143, 0.1)';
                });
            });
            
            // Check for previously selected plan
            const selectedPlan = JSON.parse(localStorage.getItem('selected_plan'));
            if (selectedPlan) {
                const radio = document.getElementById(`plan-${selectedPlan.type}`);
                if (radio) {
                    radio.checked = true;
                    const option = radio.closest('.plan-option');
                    option.style.borderColor = 'var(--primary-color)';
                    option.style.backgroundColor = 'rgba(42, 157, 143, 0.1)';
                }
            }
        }
        
        // Modify form submission to include plan
        registerForm.addEventListener('submit', function(e) {
            const planInput = this.querySelector('input[name="selected-plan"]:checked');
            if (planInput) {
                const planType = planInput.value;
                const planName = planInput.nextElementSibling.querySelector('h5').textContent;
                
                // Save plan with user data
                const users = JSON.parse(localStorage.getItem('tibbx_users')) || [];
                const lastUser = users[users.length - 1];
                
                if (lastUser) {
                    // Create subscription
                    const subscription = createSubscription(lastUser.id, planType, planName);
                    localStorage.setItem(`user_subscription_${lastUser.id}`, JSON.stringify(subscription));
                    
                    // Clear selected plan
                    localStorage.removeItem('selected_plan');
                }
            }
        });
    }
}

// Subscription Plans Functionality - With Yearly Plans
function initializeSubscriptionSystem() {
    // Payment type selector
    setupPaymentTypeSelector();
    
    // FAQ accordion
    setupFAQAccordion();
    
    // Plan selection
    setupPlanSelection();
    
    // Savings calculator
    setupSavingsCalculator();
    
    // Load user's current plan
    loadUserSubscription();
}

// Payment type selector setup
function setupPaymentTypeSelector() {
    const paymentTypeBtns = document.querySelectorAll('.payment-type-btn');
    
    paymentTypeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const type = this.getAttribute('data-type');
            
            // Remove active class from all buttons
            paymentTypeBtns.forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Show/hide plans based on type
            togglePlansByType(type);
        });
    });
}

// Toggle plans by type
function togglePlansByType(type) {
    const monthlyPlans = document.querySelectorAll('.monthly-plan');
    const yearlyPlans = document.querySelectorAll('.yearly-plan');
    const oneTimePlans = document.querySelectorAll('.one-time-plan');
    
    // Hide all plans
    monthlyPlans.forEach(plan => plan.classList.remove('active'));
    yearlyPlans.forEach(plan => plan.classList.remove('active'));
    oneTimePlans.forEach(plan => plan.classList.remove('active'));
    
    // Show plans based on type
    if (type === 'monthly') {
        monthlyPlans.forEach(plan => plan.classList.add('active'));
    } else if (type === 'yearly') {
        yearlyPlans.forEach(plan => plan.classList.add('active'));
    } else if (type === 'one-time') {
        oneTimePlans.forEach(plan => plan.classList.add('active'));
    }
}

// Setup savings calculator
function setupSavingsCalculator() {
    const planSelect = document.getElementById('plan-select');
    if (!planSelect) return;
    
    // Savings data
    const savingsData = {
        'monthly-standart': {
            monthlyPrice: 100,
            yearlyPrice: 1000,
            monthlySaving: 0,
            yearlySaving: 200,
            totalSaving: 200
        },
        'yearly-standart': {
            monthlyPrice: 83.33,
            yearlyPrice: 1000,
            monthlySaving: 16.67,
            yearlySaving: 200,
            totalSaving: 200
        },
        'monthly-premium': {
            monthlyPrice: 200,
            yearlyPrice: 2400,
            monthlySaving: 0,
            yearlySaving: 400,
            totalSaving: 400
        },
        'yearly-premium': {
            monthlyPrice: 166.67,
            yearlyPrice: 2000,
            monthlySaving: 33.33,
            yearlySaving: 400,
            totalSaving: 400
        }
    };
    
    // Update calculator on change
    planSelect.addEventListener('change', function() {
        const selectedPlan = this.value;
        const data = savingsData[selectedPlan];
        
        if (data) {
            document.getElementById('monthly-saving').textContent = `₼ ${data.monthlySaving.toFixed(2)}`;
            document.getElementById('yearly-saving').textContent = `₼ ${data.yearlySaving}`;
            document.getElementById('total-saving').textContent = `₼ ${data.totalSaving}`;
        }
    });
    
    // Initialize calculator
    planSelect.dispatchEvent(new Event('change'));
}

// Plan selection setup
function setupPlanSelection() {
    const planButtons = document.querySelectorAll('.plan-card .btn');
    
    planButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            const planType = this.getAttribute('data-plan');
            const planPrice = this.getAttribute('data-price');
            const planName = this.closest('.plan-card').querySelector('h3').textContent;
            const isYearly = planType.includes('yearly');
            const isMonthly = planType.includes('monthly');
            
            // Save selected plan to localStorage
            localStorage.setItem('selected_plan', JSON.stringify({
                type: planType,
                name: planName,
                price: planPrice,
                selectedAt: new Date().toISOString(),
                isMonthly: isMonthly,
                isYearly: isYearly,
                isOneTime: planType.includes('onetime')
            }));
            
            // Show success message
            let priceText = `₼ ${planPrice}`;
            if (isMonthly) priceText += '/ay';
            if (isYearly) priceText += '/il';
            
            showNotification(`${planName} paketi seçildi. Qiymət: ${priceText}`, 'success');
            
            // Redirect to registration or open registration modal
            const registerModal = document.getElementById('register-modal');
            if (registerModal) {
                registerModal.classList.add('active');
            } else {
                window.location.href = 'index.html#register-modal';
            }
        });
    });
}

// Create subscription (updated for yearly plans)
function createSubscription(userId, planType, planName, planPrice, subscriptionType) {
    const now = new Date();
    let endDate = new Date(now);
    
    if (subscriptionType === 'monthly') {
        endDate.setMonth(endDate.getMonth() + 1);
        const nextPayment = new Date(endDate);
        
        return {
            userId: userId,
            planType: planType,
            planName: planName,
            price: planPrice,
            subscriptionType: 'monthly',
            startDate: now.toISOString(),
            endDate: endDate.toISOString(),
            nextPayment: nextPayment.toISOString(),
            status: 'active',
            autoRenew: true,
            totalConsultations: 'unlimited',
            usedConsultations: 0,
            usedPrescriptions: 0,
            usedDeliveries: 0,
            freeDelivery: true,
            labDiscount: planType.includes('premium') ? 20 : 10,
            familyMembers: 1
        };
    } else if (subscriptionType === 'yearly') {
        endDate.setFullYear(endDate.getFullYear() + 1);
        const nextPayment = new Date(endDate);
        
        return {
            userId: userId,
            planType: planType,
            planName: planName,
            price: planPrice,
            subscriptionType: 'yearly',
            startDate: now.toISOString(),
            endDate: endDate.toISOString(),
            nextPayment: nextPayment.toISOString(),
            status: 'active',
            autoRenew: true,
            totalConsultations: 'unlimited',
            usedConsultations: 0,
            usedPrescriptions: 0,
            usedDeliveries: 0,
            freeDelivery: true,
            labDiscount: planType.includes('premium') ? 25 : 15,
            familyMembers: planType.includes('premium') ? 2 : 1,
            yearlyCheckup: true,
            additionalFeatures: ['İllik sağlamlıq çeki', 'Ailə üzvləri']
        };
    } else {
        // One-time package
        endDate.setDate(endDate.getDate() + 30);
        
        return {
            userId: userId,
            planType: planType,
            planName: planName,
            price: planPrice,
            subscriptionType: 'one-time',
            startDate: now.toISOString(),
            endDate: endDate.toISOString(),
            status: 'active',
            totalConsultations: 1,
            usedConsultations: 0,
            supportHours: planType.includes('premium') ? 72 : 48,
            freeDelivery: planType.includes('premium'),
            labDiscount: planType.includes('premium') ? 10 : 5
        };
    }
}

// Registration plan selection integration
function integrateSubscriptionWithRegistration() {
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        // Add plan selection to registration form
        const planSelectionHtml = `
            <div class="form-group" id="plan-selection-group">
                <label for="selected-plan">Paket Seçimi</label>
                <div class="plan-type-selector">
                    <button type="button" class="plan-type-btn active" data-type="monthly">Aylıq</button>
                    <button type="button" class="plan-type-btn" data-type="yearly">İllik</button>
                    <button type="button" class="plan-type-btn" data-type="one-time">Birdəfəlik</button>
                </div>
                
                <div class="plan-options monthly-options active">
                    <div class="plan-option" data-plan="monthly-standart" data-price="100">
                        <input type="radio" id="plan-monthly-standart" name="selected-plan" value="monthly-standart">
                        <label for="plan-monthly-standart">
                            <h5>Aylıq Standart</h5>
                            <p>₼ 100/ay</p>
                            <small>Qrip, Allergiya, Bronxit və s.</small>
                        </label>
                    </div>
                    <div class="plan-option" data-plan="monthly-premium" data-price="200">
                        <input type="radio" id="plan-monthly-premium" name="selected-plan" value="monthly-premium" checked>
                        <label for="plan-monthly-premium">
                            <h5>Aylıq Premium</h5>
                            <p>₼ 200/ay</p>
                            <small>Onkoloji, Ürək xəstəlikləri və s.</small>
                        </label>
                    </div>
                </div>
                
                <div class="plan-options yearly-options">
                    <div class="plan-option" data-plan="yearly-standart" data-price="1000">
                        <input type="radio" id="plan-yearly-standart" name="selected-plan" value="yearly-standart">
                        <label for="plan-yearly-standart">
                            <h5>İllik Standart</h5>
                            <p>₼ 1,000/il</p>
                            <small>16% qənaət, illik çek</small>
                        </label>
                    </div>
                    <div class="plan-option" data-plan="yearly-premium" data-price="2000">
                        <input type="radio" id="plan-yearly-premium" name="selected-plan" value="yearly-premium">
                        <label for="plan-yearly-premium">
                            <h5>İllik Premium</h5>
                            <p>₼ 2,000/il</p>
                            <small>17% qənaət, 2 nəfər ailə</small>
                        </label>
                    </div>
                </div>
                
                <div class="plan-options one-time-options">
                    <div class="plan-option" data-plan="onetime-standart" data-price="20">
                        <input type="radio" id="plan-onetime-standart" name="selected-plan" value="onetime-standart">
                        <label for="plan-onetime-standart">
                            <h5>Birdəfəlik Standart</h5>
                            <p>₼ 20</p>
                            <small>1 görüş, 48 saat dəstək</small>
                        </label>
                    </div>
                    <div class="plan-option" data-plan="onetime-premium" data-price="40">
                        <input type="radio" id="plan-onetime-premium" name="selected-plan" value="onetime-premium">
                        <label for="plan-onetime-premium">
                            <h5>Birdəfəlik Premium</h5>
                            <p>₼ 40</p>
                            <small>1 xüsusi görüş, 72 saat dəstək</small>
                        </label>
                    </div>
                </div>
                
                <div class="selected-plan-summary" id="plan-summary">
                    <h5>Seçilmiş Paket:</h5>
                    <p id="selected-plan-name">Aylıq Premium - ₼ 200/ay</p>
                    <p id="selected-plan-savings" class="savings-info"></p>
                </div>
            </div>
        `;
        
        // Insert before submit button
        const submitButton = registerForm.querySelector('button[type="submit"]');
        if (submitButton) {
            submitButton.insertAdjacentHTML('beforebegin', planSelectionHtml);
            
            // Initialize registration plan selection
            initializeRegistrationPlanSelection();
            
            // Check for previously selected plan
            const selectedPlan = JSON.parse(localStorage.getItem('selected_plan'));
            if (selectedPlan) {
                const radio = document.getElementById(`plan-${selectedPlan.type}`);
                if (radio) {
                    radio.checked = true;
                    updatePlanSummary(selectedPlan.type, selectedPlan.price);
                    
                    // Activate correct tab
                    let tabType = 'monthly';
                    if (selectedPlan.isYearly) tabType = 'yearly';
                    if (selectedPlan.isOneTime) tabType = 'one-time';
                    
                    const tabBtn = document.querySelector(`.plan-type-btn[data-type="${tabType}"]`);
                    const allTabs = document.querySelectorAll('.plan-type-btn');
                    const allOptions = document.querySelectorAll('.plan-options');
                    
                    allTabs.forEach(tab => tab.classList.remove('active'));
                    allOptions.forEach(opt => opt.classList.remove('active'));
                    
                    tabBtn.classList.add('active');
                    document.querySelector(`.${tabType}-options`).classList.add('active');
                    
                    // Highlight selected plan
                    const selectedOption = radio.closest('.plan-option');
                    document.querySelectorAll('.plan-option').forEach(opt => {
                        opt.style.borderColor = '#ddd';
                        opt.style.backgroundColor = 'white';
                    });
                    selectedOption.style.borderColor = 'var(--primary-color)';
                    selectedOption.style.backgroundColor = 'rgba(42, 157, 143, 0.1)';
                }
            }
        }
        
        // Modify form submission to include plan
        registerForm.addEventListener('submit', function(e) {
            const planInput = this.querySelector('input[name="selected-plan"]:checked');
            if (planInput) {
                const planType = planInput.value;
                const planName = planInput.nextElementSibling.querySelector('h5').textContent;
                const planPrice = planInput.closest('.plan-option').getAttribute('data-price');
                
                // Determine subscription type
                let subscriptionType = 'monthly';
                if (planType.includes('yearly')) subscriptionType = 'yearly';
                if (planType.includes('onetime')) subscriptionType = 'one-time';
                
                // Save plan with user data
                const users = JSON.parse(localStorage.getItem('tibbx_users')) || [];
                const lastUser = users[users.length - 1];
                
                if (lastUser) {
                    // Create subscription
                    const subscription = createSubscription(lastUser.id, planType, planName, planPrice, subscriptionType);
                    localStorage.setItem(`user_subscription_${lastUser.id}`, JSON.stringify(subscription));
                    
                    // Clear selected plan
                    localStorage.removeItem('selected_plan');
                    
                    // Show success message with savings info
                    if (subscriptionType === 'yearly') {
                        const savings = planType.includes('premium') ? '400' : '200';
                        showNotification(`Təbrikler! İllik paket seçdiniz. İldə ₼ ${savings} qənaət edəcəksiniz.`, 'success');
                    }
                }
            }
        });
    }
}

// Update plan summary with savings info
function updatePlanSummary(planType, planPrice) {
    const planName = document.querySelector(`input[value="${planType}"] + label h5`).textContent;
    const isYearly = planType.includes('yearly');
    const isMonthly = planType.includes('monthly');
    
    let priceText = `₼ ${planPrice}`;
    if (isMonthly) priceText += '/ay';
    if (isYearly) priceText += '/il';
    
    const summaryElement = document.getElementById('plan-summary');
    const planNameElement = document.getElementById('selected-plan-name');
    const savingsElement = document.getElementById('selected-plan-savings');
    
    if (planNameElement) {
        planNameElement.textContent = `${planName} - ${priceText}`;
    }
    
    if (savingsElement) {
        if (isYearly) {
            const monthlyPrice = planType.includes('premium') ? 200 : 100;
            const yearlyPriceWithoutDiscount = monthlyPrice * 12;
            const savings = yearlyPriceWithoutDiscount - planPrice;
            savingsElement.textContent = `İllik qənaət: ₼ ${savings}`;
            savingsElement.className = 'savings-info savings-highlight';
        } else {
            savingsElement.textContent = '';
            savingsElement.className = 'savings-info';
        }
    }
}

// Initialize subscription system on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeSubscriptionSystem();
    integrateSubscriptionWithRegistration();
    
    // Check subscription status for dashboard pages
    if (window.location.pathname.includes('dashboard')) {
        checkSubscriptionStatus();
    }
});

// Additional CSS for savings highlight
const savingsStyle = document.createElement('style');
savingsStyle.textContent = `
    .savings-info {
        font-size: 0.9rem;
        margin-top: 5px;
    }
    
    .savings-highlight {
        color: #2ecc71;
        font-weight: 600;
        background-color: rgba(46, 204, 113, 0.1);
        padding: 5px 10px;
        border-radius: 4px;
        display: inline-block;
    }
`;
document.head.appendChild(savingsStyle);