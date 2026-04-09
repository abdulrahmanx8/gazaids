// js/aid-registration.js

let beneficiaries = [];
let aidRecords = [];
let selectedBeneficiary = null;
let selectedAidType = null;

const aidTypes = [
    { id: 'food', name: 'طرود غذائية', icon: 'fa-apple-alt', color: '#2ecc71' },
    { id: 'medicine', name: 'أدوية ومستلزمات طبية', icon: 'fa-capsules', color: '#e74c3c' },
    { id: 'shelter', name: 'مواد إيواء (خيام/أغطية)', icon: 'fa-home', color: '#f39c12' },
    { id: 'cash', name: 'مساعدات مالية', icon: 'fa-money-bill-wave', color: '#3498db' },
    { id: 'clothes', name: 'ملابس وأحذية', icon: 'fa-tshirt', color: '#9b59b6' },
    { id: 'water', name: 'مياه صالحة للشرب', icon: 'fa-tint', color: '#1abc9c' }
];

function loadData() {
    beneficiaries = JSON.parse(localStorage.getItem('gadis_beneficiaries') || '[]');
    aidRecords = JSON.parse(localStorage.getItem('gadis_aid_records') || '[]');
    loadAidTypes();
    loadRecentAid();
    
    // تعيين التاريخ الحالي
    document.getElementById('aidDate').valueAsDate = new Date();
}

function loadAidTypes() {
    const container = document.getElementById('aidTypesContainer');
    container.innerHTML = aidTypes.map(type => `
        <div class="col-md-4">
            <div class="aid-card text-center" onclick="selectAidType('${type.id}', '${type.name}')" data-type="${type.id}">
                <div class="aid-icon mx-auto">
                    <i class="fas ${type.icon} fa-2x text-white"></i>
                </div>
                <h6 class="mb-1">${type.name}</h6>
            </div>
        </div>
    `).join('');
}

function selectAidType(id, name) {
    selectedAidType = { id, name };
    
    // تحديث واجهة الاختيار
    document.querySelectorAll('.aid-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.querySelector(`[data-type="${id}"]`).classList.add('selected');
    
    // إذا كان هناك مستفيد محدد، عرض نموذج التسجيل
    if (selectedBeneficiary) {
        showRegistrationForm();
    }
}

function searchBeneficiary() {
    const searchTerm = document.getElementById('searchBeneficiary').value.trim().toLowerCase();
    const resultsDiv = document.getElementById('searchResults');
    
    if (!searchTerm) {
        resultsDiv.innerHTML = '<div class="text-center text-muted py-3">أدخل رقم الهوية أو الاسم للبحث</div>';
        return;
    }
    
    const results = beneficiaries.filter(b => 
        b.idNumber.includes(searchTerm) || 
        b.fullName.toLowerCase().includes(searchTerm)
    );
    
    if (results.length === 0) {
        resultsDiv.innerHTML = '<div class="text-center text-muted py-3">لا توجد نتائج</div>';
        return;
    }
    
    resultsDiv.innerHTML = results.map(b => `
        <div class="result-item" onclick="selectBeneficiary('${b.id}')">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <strong>${b.fullName}</strong><br>
                    <small class="text-muted">رقم الهوية: ${b.idNumber}</small>
                </div>
                <i class="fas fa-chevron-left text-muted"></i>
            </div>
        </div>
    `).join('');
}

function selectBeneficiary(id) {
    selectedBeneficiary = beneficiaries.find(b => b.id === id);
    
    // عرض المستفيد المختار
    const selectedDiv = document.getElementById('selectedBeneficiary');
    document.getElementById('selectedName').innerHTML = `<strong>${selectedBeneficiary.fullName}</strong>`;
    document.getElementById('selectedId').textContent = `رقم الهوية: ${selectedBeneficiary.idNumber}`;
    selectedDiv.classList.remove('d-none');
    
    // إخفاء نتائج البحث
    document.getElementById('searchResults').innerHTML = '';
    document.getElementById('searchBeneficiary').value = '';
    
    // إذا كان هناك نوع مساعدة محدد، عرض نموذج التسجيل
    if (selectedAidType) {
        showRegistrationForm();
    }
}

function showRegistrationForm() {
    const formDiv = document.getElementById('registrationForm');
    document.getElementById('selectedBeneficiaryId').value = selectedBeneficiary.id;
    document.getElementById('selectedAidType').value = selectedAidType.id;
    document.getElementById('aidTypeDisplay').value = selectedAidType.name;
    formDiv.style.display = 'block';
    
    // تمرير الصفحة للنموذج
    formDiv.scrollIntoView({ behavior: 'smooth' });
}

function clearSelected() {
    selectedBeneficiary = null;
    document.getElementById('selectedBeneficiary').classList.add('d-none');
    document.getElementById('registrationForm').style.display = 'none';
}

function resetForm() {
    selectedAidType = null;
    selectedBeneficiary = null;
    document.getElementById('selectedBeneficiary').classList.add('d-none');
    document.getElementById('registrationForm').style.display = 'none';
    document.getElementById('searchBeneficiary').value = '';
    document.getElementById('searchResults').innerHTML = '';
    document.getElementById('aidQuantity').value = '';
    document.getElementById('aidLocation').value = '';
    document.getElementById('aidNotes').value = '';
    
    // إلغاء تحديد نوع المساعدة
    document.querySelectorAll('.aid-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // تعيين التاريخ الحالي
    document.getElementById('aidDate').valueAsDate = new Date();
}

function registerAid() {
    if (!selectedBeneficiary) {
        alert('الرجاء اختيار المستفيد أولاً');
        return;
    }
    
    if (!selectedAidType) {
        alert('الرجاء اختيار نوع المساعدة');
        return;
    }
    
    const quantity = document.getElementById('aidQuantity').value;
    if (!quantity) {
        alert('الرجاء إدخال الكمية أو القيمة');
        return;
    }
    
    const session = JSON.parse(sessionStorage.getItem('gadis_session') || 
                               localStorage.getItem('gadis_session') || 'null');
    
    const newAidRecord = {
        id: Date.now().toString(),
        beneficiaryId: selectedBeneficiary.id,
        beneficiaryName: selectedBeneficiary.fullName,
        beneficiaryIdNumber: selectedBeneficiary.idNumber,
        aidType: selectedAidType.id,
        aidTypeName: selectedAidType.name,
        quantity: parseFloat(quantity),
        date: document.getElementById('aidDate').value,
        location: document.getElementById('aidLocation').value,
        notes: document.getElementById('aidNotes').value,
        registeredBy: session?.name || 'Admin',
        registeredAt: new Date().toISOString()
    };
    
    aidRecords.push(newAidRecord);
    localStorage.setItem('gadis_aid_records', JSON.stringify(aidRecords));
    
    // تسجيل النشاط
    logActivity('تسجيل مساعدة', `تم تسجيل ${selectedAidType.name} للمستفيد ${selectedBeneficiary.fullName}`);
    
    // إضافة إشعار للمستفيد
    addNotification({
        title: 'تم تسجيل مساعدة',
        message: `تم تسجيل ${selectedAidType.name} بقيمة ${quantity} بتاريخ ${newAidRecord.date}`,
        type: 'info',
        beneficiaryId: selectedBeneficiary.id
    });
    
    // إنشاء إيصال إذا تم اختياره
    if (document.getElementById('generateReceipt').checked) {
        generateReceipt(newAidRecord);
    }
    
    // عرض رسالة نجاح
    alert(`✓ تم تسجيل المساعدة بنجاح\n\nالمستفيد: ${selectedBeneficiary.fullName}\nنوع المساعدة: ${selectedAidType.name}\nالكمية: ${quantity}`);
    
    // تصفير النموذج
    resetForm();
    
    // تحديث قائمة آخر المساعدات
    loadRecentAid();
}

function generateReceipt(record) {
    const receiptContent = `
        ===========================================
                GADIS - إيصال تسليم مساعدة
        ===========================================
        
        رقم الإيصال: ${record.id}
        التاريخ: ${record.date}
        
        بيانات المستفيد:
        -----------------
        الاسم: ${record.beneficiaryName}
        رقم الهوية: ${record.beneficiaryIdNumber}
        
        بيانات المساعدة:
        -----------------
        النوع: ${record.aidTypeName}
        الكمية/القيمة: ${record.quantity}
        مكان التسليم: ${record.location || 'مركز التوزيع'}
        
        تم التسجيل بواسطة: ${record.registeredBy}
        
        ===========================================
        شكراً لثقتكم بنا - نظام غزة لتسليم المساعدات
        ===========================================
    `;
    
    // إنشاء ملف الإيصال للتحميل
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt_${record.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function loadRecentAid() {
    const recent = [...aidRecords].reverse().slice(0, 10);
    const tbody = document.getElementById('recentAidTable');
    
    if (recent.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-3 text-muted">
                    لا توجد مساعدات مسجلة بعد
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = recent.map(record => `
        <tr>
            <td>${record.beneficiaryName}</td>
            <td><span class="badge bg-primary">${record.aidTypeName}</span></td>
            <td>${record.quantity}</td>
            <td>${record.date}</td>
            <td>${record.registeredBy}</td>
        </tr>
    `).join('');
}

function logActivity(action, details) {
    const activities = JSON.parse(localStorage.getItem('gadis_activities') || '[]');
    activities.unshift({
        action,
        details,
        timestamp: new Date().toISOString()
    });
    localStorage.setItem('gadis_activities', JSON.stringify(activities.slice(0, 100)));
}

function addNotification(notification) {
    const notifications = JSON.parse(localStorage.getItem('gadis_notifications') || '[]');
    notifications.unshift({
        ...notification,
        id: Date.now(),
        read: false,
        timestamp: new Date().toISOString()
    });
    localStorage.setItem('gadis_notifications', JSON.stringify(notifications.slice(0, 50)));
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