// js/beneficiaries.js

let beneficiaries = [];
let currentPage = 1;
const itemsPerPage = 10;
let searchTerm = '';
let statusFilter = 'all';
let areaFilter = 'all';

function loadData() {
    beneficiaries = JSON.parse(localStorage.getItem('gadis_beneficiaries') || '[]');
    renderTable();
}

function renderTable() {
    let filtered = [...beneficiaries];
    
    // تطبيق البحث
    if (searchTerm) {
        filtered = filtered.filter(b => 
            b.fullName.includes(searchTerm) || 
            b.idNumber.includes(searchTerm)
        );
    }
    
    // تطبيق فلتر الحالة
    if (statusFilter !== 'all') {
        filtered = filtered.filter(b => b.status === statusFilter);
    }
    
    // تطبيق فلتر المنطقة
    if (areaFilter !== 'all') {
        filtered = filtered.filter(b => b.area === areaFilter);
    }
    
    // ترتيب أبجدي حسب الاسم
    filtered.sort((a, b) => a.fullName.localeCompare(b.fullName, 'ar'));
    
    // Pagination
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const start = (currentPage - 1) * itemsPerPage;
    const paginated = filtered.slice(start, start + itemsPerPage);
    
    // تحديث معلومات الصفحات
    document.getElementById('paginationInfo').innerHTML = `
        عرض ${start + 1} - ${Math.min(start + itemsPerPage, filtered.length)} من ${filtered.length} مستفيد
    `;
    
    // تحديث أزرار الصفحات
    updatePaginationButtons(totalPages);
    
    // عرض الجدول
    const tbody = document.getElementById('beneficiariesTableBody');
    if (paginated.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-5 text-muted">
                    <i class="fas fa-inbox fa-3x mb-3"></i>
                    <p>لا توجد بيانات لعرضها</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = paginated.map((b, index) => `
        <tr>
            <td>${start + index + 1}</td>
            <td><strong>${b.fullName}</strong></td>
            <td>${b.idNumber}</td>
            <td>${b.phone}</td>
            <td>${b.area}</td>
            <td>${b.familyMembers}</td>
            <td>
                <span class="status-badge status-${b.status}">
                    ${getStatusText(b.status)}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary me-1" onclick="viewBeneficiary('${b.id}')" title="عرض">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-warning me-1" onclick="editBeneficiary('${b.id}')" title="تعديل">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteBeneficiary('${b.id}')" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function getStatusText(status) {
    const statusMap = {
        'approved': 'مقبول',
        'pending': 'قيد المراجعة',
        'rejected': 'مرفوض'
    };
    return statusMap[status] || status;
}

function updatePaginationButtons(totalPages) {
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    const pageNumbersDiv = document.getElementById('pageNumbers');
    
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages || totalPages === 0;
    
    // عرض أرقام الصفحات
    let pageNumbers = [];
    for (let i = 1; i <= Math.min(totalPages, 5); i++) {
        const isActive = i === currentPage;
        pageNumbers.push(`
            <button class="btn btn-sm ${isActive ? 'btn-primary' : 'btn-outline-primary'} mx-1" 
                    onclick="goToPage(${i})">
                ${i}
            </button>
        `);
    }
    pageNumbersDiv.innerHTML = pageNumbers.join('');
}

function goToPage(page) {
    currentPage = page;
    renderTable();
}

document.getElementById('prevPageBtn')?.addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        renderTable();
    }
});

document.getElementById('nextPageBtn')?.addEventListener('click', () => {
    currentPage++;
    renderTable();
});

document.getElementById('searchInput')?.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    currentPage = 1;
    renderTable();
});

document.getElementById('statusFilter')?.addEventListener('change', (e) => {
    statusFilter = e.target.value;
    currentPage = 1;
    renderTable();
});

document.getElementById('areaFilter')?.addEventListener('change', (e) => {
    areaFilter = e.target.value;
    currentPage = 1;
    renderTable();
});

function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('statusFilter').value = 'all';
    document.getElementById('areaFilter').value = 'all';
    searchTerm = '';
    statusFilter = 'all';
    areaFilter = 'all';
    currentPage = 1;
    renderTable();
}

function addBeneficiary() {
    const idNumber = document.getElementById('idNumber').value.trim();
    
    // التحقق من أن رقم الهوية فريد
    if (beneficiaries.some(b => b.idNumber === idNumber)) {
        alert('رقم الهوية موجود مسبقاً!');
        return;
    }
    
    const newBeneficiary = {
        id: Date.now().toString(),
        firstName: document.getElementById('firstName').value,
        secondName: document.getElementById('secondName').value,
        thirdName: document.getElementById('thirdName').value,
        fourthName: document.getElementById('fourthName').value,
        fullName: `${document.getElementById('firstName').value} ${document.getElementById('secondName').value} ${document.getElementById('thirdName').value} ${document.getElementById('fourthName').value}`,
        idNumber: idNumber,
        phone: document.getElementById('phone').value,
        birthDate: document.getElementById('birthDate').value,
        familyMembers: parseInt(document.getElementById('familyMembers').value),
        area: document.getElementById('area').value,
        address: document.getElementById('address').value,
        status: 'pending',
        registrationDate: new Date().toISOString()
    };
    
    beneficiaries.push(newBeneficiary);
    localStorage.setItem('gadis_beneficiaries', JSON.stringify(beneficiaries));
    
    // تسجيل النشاط
    logActivity('إضافة مستفيد', `تم إضافة مستفيد جديد: ${newBeneficiary.fullName}`);
    
    // إضافة إشعار
    addNotification({
        title: 'مستفيد جديد',
        message: `تم تسجيل المستفيد ${newBeneficiary.fullName} بنجاح`,
        type: 'success'
    });
    
    // إغلاق المودال
    bootstrap.Modal.getInstance(document.getElementById('addBeneficiaryModal')).hide();
    
    // تصفير النموذج
    document.getElementById('beneficiaryForm').reset();
    
    // تحديث الجدول
    renderTable();
}

function editBeneficiary(id) {
    const beneficiary = beneficiaries.find(b => b.id === id);
    if (!beneficiary) return;
    
    document.getElementById('editId').value = beneficiary.id;
    document.getElementById('editFirstName').value = beneficiary.firstName;
    document.getElementById('editSecondName').value = beneficiary.secondName;
    document.getElementById('editThirdName').value = beneficiary.thirdName;
    document.getElementById('editFourthName').value = beneficiary.fourthName;
    document.getElementById('editPhone').value = beneficiary.phone;
    document.getElementById('editFamilyMembers').value = beneficiary.familyMembers;
    document.getElementById('editArea').value = beneficiary.area;
    document.getElementById('editStatus').value = beneficiary.status;
    
    new bootstrap.Modal(document.getElementById('editBeneficiaryModal')).show();
}

function updateBeneficiary() {
    const id = document.getElementById('editId').value;
    const index = beneficiaries.findIndex(b => b.id === id);
    
    if (index !== -1) {
        beneficiaries[index] = {
            ...beneficiaries[index],
            firstName: document.getElementById('editFirstName').value,
            secondName: document.getElementById('editSecondName').value,
            thirdName: document.getElementById('editThirdName').value,
            fourthName: document.getElementById('editFourthName').value,
            fullName: `${document.getElementById('editFirstName').value} ${document.getElementById('editSecondName').value} ${document.getElementById('editThirdName').value} ${document.getElementById('editFourthName').value}`,
            phone: document.getElementById('editPhone').value,
            familyMembers: parseInt(document.getElementById('editFamilyMembers').value),
            area: document.getElementById('editArea').value,
            status: document.getElementById('editStatus').value
        };
        
        localStorage.setItem('gadis_beneficiaries', JSON.stringify(beneficiaries));
        logActivity('تعديل مستفيد', `تم تعديل بيانات المستفيد: ${beneficiaries[index].fullName}`);
        
        bootstrap.Modal.getInstance(document.getElementById('editBeneficiaryModal')).hide();
        renderTable();
    }
}

function deleteBeneficiary(id) {
    if (confirm('هل أنت متأكد من حذف هذا المستفيد؟')) {
        const beneficiary = beneficiaries.find(b => b.id === id);
        beneficiaries = beneficiaries.filter(b => b.id !== id);
        localStorage.setItem('gadis_beneficiaries', JSON.stringify(beneficiaries));
        
        logActivity('حذف مستفيد', `تم حذف المستفيد: ${beneficiary.fullName}`);
        
        // إعادة ترتيب الصفحات إذا كانت الصفحة الحالية فارغة
        if (beneficiaries.length % itemsPerPage === 0 && currentPage > 1) {
            currentPage--;
        }
        renderTable();
    }
}

function viewBeneficiary(id) {
    const beneficiary = beneficiaries.find(b => b.id === id);
    if (!beneficiary) return;
    
    const viewDetails = document.getElementById('viewDetails');
    viewDetails.innerHTML = `
        <div class="p-3">
            <div class="row mb-3">
                <div class="col-6 fw-bold text-primary">الاسم الكامل:</div>
                <div class="col-6">${beneficiary.fullName}</div>
            </div>
            <div class="row mb-3">
                <div class="col-6 fw-bold text-primary">رقم الهوية:</div>
                <div class="col-6">${beneficiary.idNumber}</div>
            </div>
            <div class="row mb-3">
                <div class="col-6 fw-bold text-primary">رقم الجوال:</div>
                <div class="col-6">${beneficiary.phone}</div>
            </div>
            <div class="row mb-3">
                <div class="col-6 fw-bold text-primary">تاريخ الميلاد:</div>
                <div class="col-6">${new Date(beneficiary.birthDate).toLocaleDateString('ar-EG')}</div>
            </div>
            <div class="row mb-3">
                <div class="col-6 fw-bold text-primary">عدد الأفراد:</div>
                <div class="col-6">${beneficiary.familyMembers}</div>
            </div>
            <div class="row mb-3">
                <div class="col-6 fw-bold text-primary">المحافظة:</div>
                <div class="col-6">${beneficiary.area}</div>
            </div>
            <div class="row mb-3">
                <div class="col-6 fw-bold text-primary">العنوان:</div>
                <div class="col-6">${beneficiary.address || 'غير محدد'}</div>
            </div>
            <div class="row mb-3">
                <div class="col-6 fw-bold text-primary">الحالة:</div>
                <div class="col-6">
                    <span class="status-badge status-${beneficiary.status}">
                        ${getStatusText(beneficiary.status)}
                    </span>
                </div>
            </div>
            <div class="row mb-3">
                <div class="col-6 fw-bold text-primary">تاريخ التسجيل:</div>
                <div class="col-6">${new Date(beneficiary.registrationDate).toLocaleDateString('ar-EG')}</div>
            </div>
        </div>
    `;
    
    new bootstrap.Modal(document.getElementById('viewBeneficiaryModal')).show();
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