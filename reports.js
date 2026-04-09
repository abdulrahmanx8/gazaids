// js/reports.js

let beneficiaries = [];
let aidRecords = [];
let areaChart = null;
let typeChart = null;
let monthlyChart = null;

function loadData() {
    beneficiaries = JSON.parse(localStorage.getItem('gadis_beneficiaries') || '[]');
    aidRecords = JSON.parse(localStorage.getItem('gadis_aid_records') || '[]');
    
    // تعيين التواريخ الافتراضية (آخر 30 يوم)
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    document.getElementById('fromDate').valueAsDate = thirtyDaysAgo;
    document.getElementById('toDate').valueAsDate = today;
    
    updateReports();
}

function updateReports() {
    const fromDate = new Date(document.getElementById('fromDate').value);
    const toDate = new Date(document.getElementById('toDate').value);
    toDate.setHours(23, 59, 59);
    
    // فلترة المساعدات حسب الفترة
    const filteredAid = aidRecords.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate >= fromDate && recordDate <= toDate;
    });
    
    updateSummaryStats(filteredAid);
    updateAreaChart(filteredAid);
    updateTypeChart(filteredAid);
    updateMonthlyChart(filteredAid);
    updateReportTable(filteredAid);
}

function updateSummaryStats(filteredAid) {
    const totalBeneficiaries = beneficiaries.length;
    const totalAid = filteredAid.length;
    const totalValue = filteredAid.reduce((sum, record) => sum + (record.quantity || 0), 0);
    
    // حساب المعدل اليومي
    const fromDate = new Date(document.getElementById('fromDate').value);
    const toDate = new Date(document.getElementById('toDate').value);
    const daysDiff = Math.ceil((toDate - fromDate) / (1000 * 60 * 60 * 24)) + 1;
    const dailyAverage = daysDiff > 0 ? (totalAid / daysDiff).toFixed(1) : 0;
    
    document.getElementById('totalBeneficiariesReport').textContent = totalBeneficiaries;
    document.getElementById('totalAidReport').textContent = totalAid;
    document.getElementById('totalValueReport').textContent = totalValue.toLocaleString();
    document.getElementById('dailyAverage').textContent = dailyAverage;
}

function updateAreaChart(filteredAid) {
    const areas = ['رفح', 'خانيونس', 'الوسطى', 'غزة', 'الشمال'];
    const areaCounts = areas.map(area => {
        const beneficiariesInArea = beneficiaries.filter(b => b.area === area).map(b => b.id);
        return filteredAid.filter(record => beneficiariesInArea.includes(record.beneficiaryId)).length;
    });
    
    const ctx = document.getElementById('areaReportChart').getContext('2d');
    
    if (areaChart) areaChart.destroy();
    
    areaChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: areas,
            datasets: [{
                label: 'عدد المساعدات',
                data: areaCounts,
                backgroundColor: 'rgba(30, 60, 114, 0.8)',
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
}

function updateTypeChart(filteredAid) {
    const aidTypes = ['food', 'medicine', 'shelter', 'cash', 'clothes', 'water'];
    const typeNames = ['طرود غذائية', 'أدوية', 'إيواء', 'مالي', 'ملابس', 'مياه'];
    const typeCounts = aidTypes.map(type => 
        filteredAid.filter(record => record.aidType === type).length
    );
    
    const ctx = document.getElementById('typeReportChart').getContext('2d');
    
    if (typeChart) typeChart.destroy();
    
    typeChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: typeNames,
            datasets: [{
                data: typeCounts,
                backgroundColor: ['#1e3c72', '#2a5298', '#4a6fa5', '#6b8cae', '#8aa9c9', '#aac6e0']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

function updateMonthlyChart(filteredAid) {
    // تجميع المساعدات حسب الشهر
    const monthlyData = {};
    filteredAid.forEach(record => {
        const date = new Date(record.date);
        const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
        monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1;
    });
    
    const months = Object.keys(monthlyData).sort();
    const counts = months.map(m => monthlyData[m]);
    const monthNames = months.map(m => {
        const [year, month] = m.split('-');
        return `${month}/${year}`;
    });
    
    const ctx = document.getElementById('monthlyChart').getContext('2d');
    
    if (monthlyChart) monthlyChart.destroy();
    
    monthlyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: monthNames,
            datasets: [{
                label: 'عدد المساعدات',
                data: counts,
                borderColor: '#1e3c72',
                backgroundColor: 'rgba(30, 60, 114, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true
        }
    });
}

function updateReportTable(filteredAid) {
    const tbody = document.getElementById('reportTableBody');
    
    if (filteredAid.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4 text-muted">
                    لا توجد بيانات في الفترة المحددة
                </td>
            </tr>
        `;
        return;
    }
    
    const sortedAid = [...filteredAid].reverse();
    
    tbody.innerHTML = sortedAid.map(record => {
        const beneficiary = beneficiaries.find(b => b.id === record.beneficiaryId);
        return `
            <tr>
                <td>${record.date}</td>
                <td>${record.beneficiaryName}</td>
                <td><span class="badge bg-primary">${record.aidTypeName}</span></td>
                <td>${record.quantity}</td>
                <td>${beneficiary?.area || 'غير محدد'}</td>
                <td>${record.registeredBy}</td>
            </tr>
        `;
    }).join('');
}

function exportToExcel() {
    const fromDate = document.getElementById('fromDate').value;
    const toDate = document.getElementById('toDate').value;
    
    const filteredAid = aidRecords.filter(record => {
        const recordDate = new Date(record.date);
        const from = new Date(fromDate);
        const to = new Date(toDate);
        to.setHours(23, 59, 59);
        return recordDate >= from && recordDate <= to;
    });
    
    const exportData = filteredAid.map(record => ({
        'التاريخ': record.date,
        'المستفيد': record.beneficiaryName,
        'رقم الهوية': record.beneficiaryIdNumber,
        'نوع المساعدة': record.aidTypeName,
        'الكمية/القيمة': record.quantity,
        'مكان التسليم': record.location || 'غير محدد',
        'المسجل بواسطة': record.registeredBy,
        'تاريخ التسجيل': new Date(record.registeredAt).toLocaleString('ar-EG')
    }));
    
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'تقرير المساعدات');
    
    // ضبط عرض الأعمدة
    ws['!cols'] = [{wch:12}, {wch:20}, {wch:15}, {wch:12}, {wch:12}, {wch:15}, {wch:15}, {wch:18}];
    
    XLSX.writeFile(wb, `gadis_report_${fromDate}_to_${toDate}.xlsx`);
    
    logActivity('تصدير تقرير', `تم تصدير تقرير المساعدات للفترة ${fromDate} إلى ${toDate}`);
    
    // إشعار نجاح
    alert('✓ تم تصدير التقرير بنجاح');
}

function printReport() {
    window.print();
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