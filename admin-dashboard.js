// js/dashboard.js

// تهيئة البيانات
let beneficiaries = [];
let aidRecords = [];
let activities = [];

// تحميل البيانات
function loadData() {
    beneficiaries = JSON.parse(localStorage.getItem('gadis_beneficiaries') || '[]');
    aidRecords = JSON.parse(localStorage.getItem('gadis_aid_records') || '[]');
    activities = JSON.parse(localStorage.getItem('gadis_activities') || '[]');
    
    updateStats();
    updateCharts();
    updateActivities();
    updateNotificationsBadge();
}

// تحديث الإحصائيات
function updateStats() {
    const totalBeneficiaries = beneficiaries.length;
    const totalRequests = beneficiaries.filter(b => b.status === 'pending').length;
    const totalAid = aidRecords.length;
    const remainingAid = 5000 - totalAid; // افتراض أن لدينا 5000 مساعدة متاحة
    
    document.getElementById('totalBeneficiaries').textContent = totalBeneficiaries;
    document.getElementById('totalRequests').textContent = totalRequests;
    document.getElementById('totalAid').textContent = totalAid;
    document.getElementById('remainingAid').textContent = remainingAid > 0 ? remainingAid : 0;
    
    // تحديث نسب النمو (محاكاة)
    document.getElementById('beneficiariesGrowth').innerHTML = '<i class="fas fa-arrow-up"></i> 12%';
    document.getElementById('requestsGrowth').innerHTML = '<i class="fas fa-chart-line"></i> ' + totalRequests;
    document.getElementById('aidGrowth').innerHTML = '<i class="fas fa-arrow-up"></i> 8%';
    document.getElementById('remainingGrowth').innerHTML = '<i class="fas fa-arrow-down"></i> 5%';
}

function logout(){

    // حذف جلسة الأدمن (إن وجدت)
    localStorage.removeItem("adminLoggedIn");

    // تحويل لصفحة البداية
    window.location.href = "index.html";
}

// تحديث الرسوم البيانية
function updateCharts() {
    // إحصائيات حسب المنطقة
    const areas = ['رفح', 'خانيونس', 'الوسطى', 'غزة', 'الشمال'];
    const areaCounts = areas.map(area => 
        beneficiaries.filter(b => b.area === area).length
    );
    
    const areaCtx = document.getElementById('areaChart').getContext('2d');
    new Chart(areaCtx, {
        type: 'bar',
        data: {
            labels: areas,
            datasets: [{
                label: 'عدد المستفيدين',
                data: areaCounts,
                backgroundColor: 'rgba(42, 82, 152, 0.8)',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'top' }
            }
        }
    });
    
    // إحصائيات حسب نوع المساعدة
    const aidTypes = ['غذاء', 'دواء', 'إيواء', 'مالي', 'ملابس'];
    const typeCounts = aidTypes.map(type => 
        aidRecords.filter(a => a.type === type).length
    );
    
    const typeCtx = document.getElementById('typeChart').getContext('2d');
    new Chart(typeCtx, {
        type: 'doughnut',
        data: {
            labels: aidTypes,
            datasets: [{
                data: typeCounts,
                backgroundColor: [
                    '#1e3c72',
                    '#2a5298',
                    '#4a6fa5',
                    '#6b8cae',
                    '#8aa9c9'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true
        }
    });
}

// تحديث قائمة النشاطات
function updateActivities() {
    const container = document.getElementById('activitiesList');
    
    if (activities.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5 text-muted">
                <i class="fas fa-inbox fa-3x mb-3"></i>
                <p>لا توجد نشاطات حتى الآن</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = activities.slice(0, 10).map(activity => `
        <div class="activity-item">
            <div class="d-flex justify-content-between align-items-start">
                <div>
                    <i class="fas ${getActivityIcon(activity.action)} me-2 text-primary"></i>
                    <strong>${activity.action}</strong>
                    <p class="text-muted small mb-0 mt-1">${activity.details}</p>
                </div>
                <small class="text-muted">${formatTime(activity.timestamp)}</small>
            </div>
        </div>
    `).join('');
}

function getActivityIcon(action) {
    const icons = {
        'تسجيل دخول': 'fa-sign-in-alt',
        'إضافة مستفيد': 'fa-user-plus',
        'تعديل مستفيد': 'fa-user-edit',
        'حذف مستفيد': 'fa-user-minus',
        'تسجيل مساعدة': 'fa-box',
        'تصدير تقرير': 'fa-file-excel'
    };
    return icons[action] || 'fa-circle-info';
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    
    if (diff < 60) return 'الآن';
    if (diff < 3600) return `${Math.floor(diff / 60)} دقيقة`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} ساعة`;
    return date.toLocaleDateString('ar-EG');
}

function refreshActivities() {
    activities = JSON.parse(localStorage.getItem('gadis_activities') || '[]');
    updateActivities();
}

function updateNotificationsBadge() {
    const notifications = JSON.parse(localStorage.getItem('gadis_notifications') || '[]');
    const unreadCount = notifications.filter(n => !n.read).length;
    const badge = document.getElementById('notificationBadge');
    
    if (unreadCount > 0) {
        badge.textContent = unreadCount;
        badge.style.display = 'inline-block';
    } else {
        badge.style.display = 'none';
    }
}

// التحقق من الجلسة
function checkAuth() {
    const session = JSON.parse(sessionStorage.getItem('gadis_session') || 
                               localStorage.getItem('gadis_session') || 'null');
    if (!session) {
        window.location.href = 'login.html';
    }
}

// تسجيل الخروج
document.getElementById('logoutBtn')?.addEventListener('click', function(e) {
    e.preventDefault();
    sessionStorage.removeItem('gadis_session');
    localStorage.removeItem('gadis_session');
    window.location.href = 'login.html';
});

// تهيئة الصفحة
checkAuth();
loadData();
