// Dashboard ümumi funksionallıq
document.addEventListener('DOMContentLoaded', function() {
    // Mobil menyu funksionalığı (dashboard üçün)
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenu) {
        mobileMenu.addEventListener('click', function() {
            this.classList.toggle('active');
        });
    }
    
    // İstifadəçi girişini yoxlamaq
    checkUserLogin();
    
    // Dashboard menyu aktivləşdirmə
    activateDashboardMenu();
    
    // Form validasiyası
    setupFormValidation();
    
    // Demo məlumatların yüklənməsi
    loadDashboardData();
});

// İstifadəçi girişini yoxlamaq
function checkUserLogin() {
    const currentPage = window.location.pathname;
    const isDashboardPage = currentPage.includes('dashboard');
    
    if (isDashboardPage) {
        let currentUser = null;
        
        // Hansı dashboard səhifəsi olduğunu müəyyən et
        if (currentPage.includes('admin-dashboard')) {
            currentUser = JSON.parse(localStorage.getItem('tibbx_admin'));
        } else {
            currentUser = JSON.parse(localStorage.getItem('tibbx_current_user'));
        }
        
        if (!currentUser) {
            // Giriş edilməyib, əsas səhifəyə yönləndir
            window.location.href = 'index.html';
            return;
        }
        
        // Səhifə rolu ilə istifadəçi rolu uyğunluğunu yoxlamaq
        if (currentPage.includes('patient-dashboard') && currentUser.role !== 'patient' && !currentUser.username) {
            window.location.href = 'index.html';
        } else if (currentPage.includes('doctor-dashboard') && currentUser.role !== 'doctor' && !currentUser.username) {
            window.location.href = 'index.html';
        } else if (currentPage.includes('pharmacy-dashboard') && currentUser.role !== 'pharmacy' && !currentUser.username) {
            window.location.href = 'index.html';
        } else if (currentPage.includes('admin-dashboard') && !currentUser.username) {
            window.location.href = 'index.html';
        }
        
        // İstifadəçi adını göstərmək
        updateUserDisplay(currentUser);
    }
}

// İstifadəçi adını yeniləmək
function updateUserDisplay(user) {
    const userNameElement = document.querySelector('.user-name');
    const userRoleElement = document.querySelector('.user-role');
    
    if (userNameElement) {
        if (user.role === 'patient' || user.role === 'doctor' || user.role === 'pharmacy') {
            userNameElement.textContent = user.fullname || user.email;
            userRoleElement.textContent = getRoleName(user.role) + ' paneli';
        } else if (user.username) {
            userNameElement.textContent = 'Admin Panel';
            userRoleElement.textContent = 'Super Admin';
        }
    }
}

// Rol adını almaq
function getRoleName(role) {
    const roleNames = {
        'patient': 'Xəstə',
        'doctor': 'Həkim',
        'pharmacy': 'Aptek',
        'admin': 'Admin'
    };
    
    return roleNames[role] || role;
}

// Dashboard menyunu aktivləşdirmək
function activateDashboardMenu() {
    const currentPage = window.location.pathname;
    const menuItems = document.querySelectorAll('.sidebar-menu a');
    
    menuItems.forEach(item => {
        const href = item.getAttribute('href');
        
        // Aktiv səhifəni müəyyən et
        if (href === '#' && currentPage.includes('dashboard')) {
            item.parentElement.classList.add('active');
        } else if (href && currentPage.includes(href.replace('#', ''))) {
            item.parentElement.classList.add('active');
        }
        
        // Klik olunduqda aktivləşdir
        item.addEventListener('click', function(e) {
            if (this.getAttribute('href').startsWith('#')) {
                e.preventDefault();
                
                // Aktiv elementi yenilə
                menuItems.forEach(i => i.parentElement.classList.remove('active'));
                this.parentElement.classList.add('active');
                
                // Seçilmiş bölməyə scroll et
                const targetId = this.getAttribute('href');
                if (targetId && targetId !== '#') {
                    const targetElement = document.querySelector(targetId);
                    if (targetElement) {
                        targetElement.scrollIntoView({ behavior: 'smooth' });
                    }
                }
            }
        });
    });
}

// Form validasiyası qurmaq
function setupFormValidation() {
    // Bütün tələb olunan formalar üçün
    const requiredForms = document.querySelectorAll('form[required]');
    
    requiredForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const requiredInputs = this.querySelectorAll('[required]');
            let isValid = true;
            
            requiredInputs.forEach(input => {
                if (!input.value.trim()) {
                    isValid = false;
                    input.style.borderColor = 'var(--danger-color)';
                    
                    // Xəta mesajı əlavə et
                    let errorMsg = input.nextElementSibling;
                    if (!errorMsg || !errorMsg.classList.contains('error-message')) {
                        errorMsg = document.createElement('div');
                        errorMsg.className = 'error-message';
                        errorMsg.style.color = 'var(--danger-color)';
                        errorMsg.style.fontSize = '0.85rem';
                        errorMsg.style.marginTop = '5px';
                        errorMsg.textContent = 'Bu sahə tələb olunur';
                        input.parentNode.appendChild(errorMsg);
                    }
                } else {
                    input.style.borderColor = '';
                    
                    // Xəta mesajını sil
                    const errorMsg = input.nextElementSibling;
                    if (errorMsg && errorMsg.classList.contains('error-message')) {
                        errorMsg.remove();
                    }
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                showNotification('Zəhmət olmasa bütün tələb olunan sahələri doldurun', 'error');
            }
        });
    });
}

// Dashboard məlumatlarını yükləmək
function loadDashboardData() {
    // Demo statistik məlumatlar
    updateStatsCards();
    
    // Demo randevular (əgər varsa)
    loadAppointments();
    
    // Demo reseptlər (əgər varsa)
    loadPrescriptions();
}

// Statistik kartları yeniləmək
function updateStatsCards() {
    // Demo məlumatlar
    const stats = {
        totalUsers: 1247,
        activeDoctors: 89,
        activePharmacies: 42,
        monthlyRevenue: 45280,
        todayAppointments: 5,
        totalPatients: 42,
        newMessages: 3,
        waitingDelivery: 1,
        newPrescriptions: 8,
        processingOrders: 12,
        readyOrders: 15,
        deliveringOrders: 5
    };
    
    // Stat dəyərlərini tətbiq et
    document.querySelectorAll('.stat-info h3').forEach(stat => {
        const text = stat.textContent;
        
        if (text.includes('1,247')) {
            stat.textContent = formatNumber(stats.totalUsers);
        } else if (text.includes('89')) {
            stat.textContent = stats.activeDoctors;
        } else if (text.includes('42')) {
            const parentText = stat.parentElement.querySelector('p').textContent;
            if (parentText.includes('Aktiv Aptek')) {
                stat.textContent = stats.activePharmacies;
            } else if (parentText.includes('Ümumi xəstə')) {
                stat.textContent = stats.totalPatients;
            }
        } else if (text.includes('₼ 45,280')) {
            stat.textContent = `₼ ${formatNumber(stats.monthlyRevenue)}`;
        } else if (text.includes('3')) {
            const parentText = stat.parentElement.querySelector('p').textContent;
            if (parentText.includes('Bugünkü növbə')) {
                stat.textContent = stats.todayAppointments;
            } else if (parentText.includes('Yeni mesaj')) {
                stat.textContent = stats.newMessages;
            } else if (parentText.includes('Aktiv resept')) {
                stat.textContent = '5';
            }
        } else if (text.includes('1')) {
            stat.textContent = stats.waitingDelivery;
        } else if (text.includes('8')) {
            stat.textContent = stats.newPrescriptions;
        } else if (text.includes('12')) {
            stat.textContent = stats.processingOrders;
        } else if (text.includes('15')) {
            stat.textContent = stats.readyOrders;
        } else if (text.includes('5')) {
            const parentText = stat.parentElement.querySelector('p').textContent;
            if (parentText.includes('Çatdırılır')) {
                stat.textContent = stats.deliveringOrders;
            }
        }
    });
}

// Nömrə formatı
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Randevuları yükləmək
function loadAppointments() {
    const appointmentsList = document.querySelector('.appointments-list');
    if (!appointmentsList) return;
    
    // localStorage-dan randevuları almaq
    const appointments = JSON.parse(localStorage.getItem('tibbx_appointments')) || [];
    
    // Demo randevular əlavə et
    if (appointments.length === 0) {
        // Demo məlumatlar
        const demoAppointments = [
            {
                id: 1,
                patientName: 'Əli Hüseynov',
                doctorName: 'Dr. Ayşə Əliyeva',
                date: '27 Dekabr 2023',
                time: '11:00 - 11:30',
                type: 'Onlayn görüş',
                symptoms: 'Baş ağrısı, halsızlıq',
                status: 'scheduled'
            },
            {
                id: 2,
                patientName: 'Leyla Məmmədova',
                doctorName: 'Dr. Mehmet Yılmaz',
                date: '5 Yanvar 2024',
                time: '14:00 - 14:45',
                type: 'Onlayn görüş',
                symptoms: 'Öskürək, qızdırma',
                status: 'scheduled'
            }
        ];
        
        // Kartları yarat
        if (window.location.pathname.includes('patient-dashboard')) {
            createAppointmentCards(demoAppointments, 'patient');
        } else if (window.location.pathname.includes('doctor-dashboard')) {
            createAppointmentCards(demoAppointments, 'doctor');
        }
    }
}

// Randevu kartları yaratmaq
function createAppointmentCards(appointments, userType) {
    const container = document.querySelector('.appointments-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    appointments.forEach(appointment => {
        const card = document.createElement('div');
        card.className = 'appointment-card';
        
        if (userType === 'patient') {
            card.innerHTML = `
                <div class="appointment-header">
                    <div class="appointment-doctor">
                        <div class="doctor-avatar">
                            <i class="fas fa-user-md"></i>
                        </div>
                        <div>
                            <h4>${appointment.doctorName}</h4>
                            <p>Ümumi həkim</p>
                        </div>
                    </div>
                    <span class="appointment-status ${appointment.status}">Təyin edilib</span>
                </div>
                
                <div class="appointment-details">
                    <div class="detail">
                        <i class="fas fa-calendar"></i>
                        <span>${appointment.date}</span>
                    </div>
                    <div class="detail">
                        <i class="fas fa-clock"></i>
                        <span>${appointment.time}</span>
                    </div>
                    <div class="detail">
                        <i class="fas fa-video"></i>
                        <span>${appointment.type}</span>
                    </div>
                </div>
                
                <div class="appointment-actions">
                    <button class="btn btn-outline btn-small">Ləğv et</button>
                    <button class="btn btn-primary btn-small">Başlat</button>
                </div>
            `;
        } else if (userType === 'doctor') {
            card.innerHTML = `
                <div class="appointment-header">
                    <div class="appointment-patient">
                        <div class="patient-avatar">
                            <i class="fas fa-user-injured"></i>
                        </div>
                        <div>
                            <h4>${appointment.patientName}</h4>
                            <p>35 yaş, Kişi</p>
                        </div>
                    </div>
                    <span class="appointment-status ${appointment.status}">Gözləyir</span>
                </div>
                
                <div class="appointment-details">
                    <div class="detail">
                        <i class="fas fa-clock"></i>
                        <span>${appointment.time}</span>
                    </div>
                    <div class="detail">
                        <i class="fas fa-video"></i>
                        <span>${appointment.type}</span>
                    </div>
                    <div class="detail">
                        <i class="fas fa-stethoscope"></i>
                        <span>${appointment.symptoms}</span>
                    </div>
                </div>
                
                <div class="appointment-actions">
                    <button class="btn btn-primary btn-small">Başlat</button>
                    <button class="btn btn-outline btn-small">Ləğv et</button>
                </div>
            `;
        }
        
        container.appendChild(card);
    });
    
    // Düymələr üçün event listener əlavə et
    setupAppointmentActions();
}

// Randevu hərəkətlərini qurmaq
function setupAppointmentActions() {
    document.querySelectorAll('.appointment-actions .btn').forEach(button => {
        button.addEventListener('click', function() {
            const action = this.textContent.trim();
            const card = this.closest('.appointment-card');
            const patientName = card.querySelector('h4').textContent;
            
            if (action === 'Başlat') {
                showNotification(`${patientName} ilə görüş başladı`, 'success');
                this.textContent = 'Davam edir';
                this.classList.remove('btn-primary');
                this.classList.add('btn-warning');
            } else if (action === 'Ləğv et') {
                if (confirm('Randevunu ləğv etmək istədiyinizə əminsiniz?')) {
                    showNotification('Randevu ləğv edildi', 'info');
                    card.style.opacity = '0.5';
                    card.style.pointerEvents = 'none';
                    
                    // Statusu dəyiş
                    const statusElement = card.querySelector('.appointment-status');
                    if (statusElement) {
                        statusElement.textContent = 'Ləğv edilib';
                        statusElement.className = 'appointment-status cancelled';
                    }
                }
            } else if (action === 'Tamamla') {
                showNotification('Randevu tamamlandı', 'success');
                card.style.opacity = '0.7';
                
                // Statusu dəyiş
                const statusElement = card.querySelector('.appointment-status');
                if (statusElement) {
                    statusElement.textContent = 'Tamamlanıb';
                    statusElement.className = 'appointment-status completed';
                }
            } else if (action === 'Xatırlatma') {
                showNotification('Xatırlatma göndərildi', 'success');
            }
        });
    });
}

// Reseptləri yükləmək
function loadPrescriptions() {
    const prescriptionsList = document.querySelector('.prescriptions-list');
    if (!prescriptionsList) return;
    
    // localStorage-dan reseptləri almaq
    const prescriptions = JSON.parse(localStorage.getItem('tibbx_prescriptions')) || [];
    
    // Demo reseptlər əlavə et
    if (prescriptions.length === 0) {
        const demoPrescriptions = [
            {
                id: 1,
                title: 'Qrip müalicəsi',
                doctor: 'Dr. Ayşə Əliyeva',
                date: '20 Dekabr 2023',
                pharmacy: 'Səhiyyə Apteki',
                status: 'delivered',
                medications: [
                    'Parasetamol 500mg - gündə 3 dəfə, 7 gün',
                    'Vitamin C 1000mg - gündə 1 dəfə, 10 gün'
                ]
            }
        ];
        
        createPrescriptionCards(demoPrescriptions);
    }
}

// Resept kartları yaratmaq
function createPrescriptionCards(prescriptions) {
    const container = document.querySelector('.prescriptions-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    prescriptions.forEach(prescription => {
        const card = document.createElement('div');
        card.className = 'prescription-card';
        
        card.innerHTML = `
            <div class="prescription-header">
                <h4>${prescription.title}</h4>
                <span class="prescription-status ${prescription.status}">Çatdırılıb</span>
            </div>
            
            <div class="prescription-details">
                <div class="detail">
                    <i class="fas fa-user-md"></i>
                    <span>${prescription.doctor}</span>
                </div>
                <div class="detail">
                    <i class="fas fa-calendar"></i>
                    <span>${prescription.date}</span>
                </div>
                <div class="detail">
                    <i class="fas fa-clinic-medical"></i>
                    <span>${prescription.pharmacy}</span>
                </div>
            </div>
            
            <div class="medications">
                <h5>Dərmanlar:</h5>
                <ul>
                    ${prescription.medications.map(med => `<li>${med}</li>`).join('')}
                </ul>
            </div>
            
            <div class="prescription-actions">
                <button class="btn btn-outline btn-small">Detallar</button>
                <button class="btn btn-primary btn-small">Yenidən sifariş et</button>
            </div>
        `;
        
        container.appendChild(card);
    });
    
    // Düymələr üçün event listener əlavə et
    setupPrescriptionActions();
}

// Resept hərəkətlərini qurmaq
function setupPrescriptionActions() {
    document.querySelectorAll('.prescription-actions .btn').forEach(button => {
        button.addEventListener('click', function() {
            const action = this.textContent.trim();
            const card = this.closest('.prescription-card');
            const prescriptionTitle = card.querySelector('h4').textContent;
            
            if (action === 'Detallar') {
                showNotification(`${prescriptionTitle} detalları göstərilir`, 'info');
            } else if (action === 'Yenidən sifariş et') {
                if (confirm('Bu resepti yenidən sifariş etmək istədiyinizə əminsiniz?')) {
                    showNotification('Resept yenidən sifariş edildi', 'success');
                }
            }
        });
    });
}

// Notification sistemi (əgər əsas faylda yoxdursa)
if (typeof showNotification !== 'function') {
    function showNotification(message, type = 'info') {
        alert(`${type.toUpperCase()}: ${message}`);
    }
}