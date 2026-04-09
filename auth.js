// js/auth.js

// بيانات المستخدمين الافتراضية (في التطبيق الحقيقي تكون في قاعدة البيانات)
const USERS = [
    {
        id: 1,
        username: 'admin',
        email: 'admin@gadis.ps',
        password: 'admin123',
        role: 'admin',
        name: 'مدير النظام'
    },
    {
        id: 2,
        username: 'supervisor',
        email: 'supervisor@gadis.ps',
        password: 'super123',
        role: 'supervisor',
        name: 'مشرف المساعدات'
    }
];

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    const errorDiv = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    
    // التحقق من أن الحقول غير فارغة
    if (!username || !password) {
        showError('الرجاء إدخال البريد الإلكتروني وكلمة المرور');
        return;
    }
    
    // البحث عن المستخدم
    const user = USERS.find(u => 
        (u.username === username || u.email === username) && 
        u.password === password
    );
    
    if (user) {
        // تسجيل الدخول ناجح
        const sessionData = {
            userId: user.id,
            username: user.username,
            name: user.name,
            role: user.role,
            loginTime: new Date().toISOString()
        };
        
        if (rememberMe) {
            localStorage.setItem('gadis_session', JSON.stringify(sessionData));
        } else {
            sessionStorage.setItem('gadis_session', JSON.stringify(sessionData));
        }
        
        // تسجيل نشاط تسجيل الدخول
        logActivity(user.id, 'تسجيل دخول', 'تم تسجيل الدخول إلى النظام');
        
        // التوجيه إلى لوحة التحكم
        window.location.href = 'dashboard.html';
    } else {
        showError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
        
        // تسجيل محاولة فاشلة
        let failedAttempts = localStorage.getItem('failedLoginAttempts') || 0;
        failedAttempts++;
        localStorage.setItem('failedLoginAttempts', failedAttempts);
        
        if (failedAttempts >= 5) {
            showError('تم تجاوز عدد المحاولات المسموح بها. الرجاء المحاولة لاحقاً');
            document.querySelector('button[type="submit"]').disabled = true;
        }
    }
});

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    errorText.textContent = message;
    errorDiv.classList.remove('d-none');
    
    setTimeout(() => {
        errorDiv.classList.add('d-none');
    }, 3000);
}

function logActivity(userId, action, details) {
    const activities = JSON.parse(localStorage.getItem('gadis_activities') || '[]');
    activities.unshift({
        userId,
        action,
        details,
        timestamp: new Date().toISOString()
    });
    localStorage.setItem('gadis_activities', JSON.stringify(activities.slice(0, 100)));
}

// التحقق من الجلسة عند تحميل الصفحة
function checkSession() {
    const session = JSON.parse(sessionStorage.getItem('gadis_session') || 
                               localStorage.getItem('gadis_session') || 'null');
    if (session && window.location.pathname.includes('login.html')) {
        window.location.href = 'dashboard.html';
    }
}

checkSession();