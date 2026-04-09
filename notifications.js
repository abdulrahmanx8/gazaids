// js/notifications.js

let notifications = [];
let currentFilter = 'all';

function loadData() {
    notifications = JSON.parse(localStorage.getItem('gadis_notifications') || '[]');
    updateCounters();
    renderNotifications();
}

function updateCounters() {
    const total = notifications.length;
    const unread = notifications.filter(n => !n.read).length;
    
    document.getElementById('allCount').textContent = total;
    document.getElementById('unreadCount').textContent = unread;
}

function renderNotifications() {
    let filtered = [...notifications];
    
    if (currentFilter === 'unread') {
        filtered = filtered.filter(n => !n.read);
    } else if (currentFilter !== 'all') {
        filtered = filtered.filter(n => n.type === currentFilter);
    }
    
    const container = document.getElementById('notificationsList');
    const emptyState = document.getElementById('emptyState');
    
    if (filtered.length === 0) {
        container.innerHTML = '';
        emptyState.classList.remove('d-none');
        return;
    }
    
    emptyState.classList.add('d-none');
    
    container.innerHTML = filtered.map(notification => `
        <div class="notification-item ${!notification.read ? 'unread' : ''}" 
             onclick="markAsRead('${notification.id}')"
             data-id="${notification.id}">
            <div class="d-flex gap-3">
                <div class="notification-icon ${notification.type}">
                    <i class="${getIconForType(notification.type)}"></i>
                </div>
                <div class="flex-grow-1">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <h6 class="mb-1">${notification.title}</h6>
                            <p class="text-muted small mb-2">${notification.message}</p>
                        </div>
                        <small class="text-muted ms-3">${formatTime(notification.timestamp)}</small>
                    </div>
                    ${!notification.read ? '<span class="badge bg-primary">جديد</span>' : ''}
                </div>
            </div>
        </div>
    `).join('');
}

function getIconForType(type) {
    const icons = {
        success: 'fas fa-check-circle',
        info: 'fas fa-info-circle',
        warning: 'fas fa-exclamation-triangle',
        danger: 'fas fa-times-circle'
    };
    return icons[type] || 'fas fa-bell';
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    
    if (diff < 60) return 'الآن';
    if (diff < 3600) return `${Math.floor(diff / 60)} دقيقة`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} ساعة`;
    if (diff < 604800) return `${Math.floor(diff / 86400)} يوم`;
    
    return date.toLocaleDateString('ar-EG');
}

function markAsRead(id) {
    const index = notifications.findIndex(n => n.id === id);
    if (index !== -1 && !notifications[index].read) {
        notifications[index].read = true;
        localStorage.setItem('gadis_notifications', JSON.stringify(notifications));
        updateCounters();
        renderNotifications();
    }
}

function markAllAsRead() {
    notifications = notifications.map(n => ({ ...n, read: true }));
    localStorage.setItem('gadis_notifications', JSON.stringify(notifications));
    updateCounters();
    renderNotifications();
    
    // إضافة إشعار ترحيبي
    showToast('تم تعيين جميع الإشعارات كمقروءة', 'success');
}

function clearAllNotifications() {
    if (confirm('هل أنت متأكد من حذف جميع الإشعارات؟')) {
        notifications = [];
        localStorage.setItem('gadis_notifications', JSON.stringify(notifications));
        updateCounters();
        renderNotifications();
        showToast('تم حذف جميع الإشعارات', 'info');
    }
}

function filterNotifications(filter) {
    currentFilter = filter;
    
    // تحديث حالة الأزرار
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-outline-primary');
    });
    event.target.classList.remove('btn-outline-primary');
    event.target.classList.add('btn-primary');
    
    renderNotifications();
}

function showToast(message, type) {
    // إنشاء عنصر توست مؤقت
    const toast = document.createElement('div');
    toast.className = `position-fixed bottom-0 end-0 m-3 alert alert-${type === 'success' ? 'success' : 'info'} shadow`;
    toast.style.zIndex = 9999;
    toast.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'} me-2"></i>
        ${message}
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function checkAuth() {
    const session = JSON.parse(sessionStorage.getItem('gadis_session') || 
                               localStorage.getItem('gadis_session') || 'null');
    if (!session) {
        window.location.href = 'login.html';
    }
}

document.getElementById('logoutBtn')?.addEventListener('click', function(e) {
    e.preventDefault();
    sessionStorage.removeItem('gadis_session');
    localStorage.removeItem('gadis_session');
    window.location.href = 'login.html';
});

// تهيئة الصفحة
checkAuth();
loadData();