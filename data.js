// js/data.js

// تهيئة البيانات الافتراضية عند أول استخدام
function initializeData() {
    // المستفيدين الافتراضيين
    if (!localStorage.getItem('gadis_beneficiaries')) {
        const defaultBeneficiaries = [
            {
                id: '1',
                firstName: 'مالك',
                secondName: 'إيمن',
                thirdName: 'حافظ',
                fourthName: 'بركة',
                fullName: 'مالك إيمن حافظ بركة',
                idNumber: '409120383',
                phone: '0567720039',
                birthDate: '1985-03-15',
                familyMembers: 4,
                area: 'خانيونس',
                address: 'شارع الجلاء، بجانب المسجد الكبير',
                status: 'approved',
                registrationDate: '2025-01-15T10:30:00.000Z'
            },
            {
                id: '2',
                firstName: 'محمد',
                secondName: 'أبو',
                thirdName: 'العلا',
                fourthName: '',
                fullName: 'محمد أبو العلا',
                idNumber: '409120000',
                phone: '0599123456',
                birthDate: '1990-07-22',
                familyMembers: 5,
                area: 'غزة',
                address: 'الرمال، شارع عمر المختار',
                status: 'approved',
                registrationDate: '2025-01-20T14:15:00.000Z'
            },
            {
                id: '3',
                firstName: 'محمود',
                secondName: 'حسين',
                thirdName: 'برهوم',
                fourthName: '',
                fullName: 'محمود حسين برهوم',
                idNumber: '909090909',
                phone: '0598877665',
                birthDate: '1978-11-05',
                familyMembers: 6,
                area: 'الشمال',
                address: 'جباليا، مخيم الشاطئ',
                status: 'pending',
                registrationDate: '2025-02-01T09:45:00.000Z'
            },
            {
                id: '4',
                firstName: 'سليم',
                secondName: 'أحمد',
                thirdName: 'الرقابي',
                fourthName: '',
                fullName: 'سليم أحمد الرقابي',
                idNumber: '409120382',
                phone: '0567890123',
                birthDate: '1982-04-18',
                familyMembers: 3,
                area: 'رفح',
                address: 'حي السلام، شارع 12',
                status: 'pending',
                registrationDate: '2025-02-05T11:20:00.000Z'
            }
        ];
        localStorage.setItem('gadis_beneficiaries', JSON.stringify(defaultBeneficiaries));
    }
    
    // سجلات المساعدات الافتراضية
    if (!localStorage.getItem('gadis_aid_records')) {
        const defaultAidRecords = [
            {
                id: '1',
                beneficiaryId: '1',
                beneficiaryName: 'مالك إيمن حافظ بركة',
                beneficiaryIdNumber: '409120383',
                aidType: 'food',
                aidTypeName: 'طرود غذائية',
                quantity: 2,
                date: '2025-02-10',
                location: 'مركز توزيع خانيونس',
                notes: 'طرد غذائي كامل',
                registeredBy: 'مشرف المساعدات',
                registeredAt: '2025-02-10T08:30:00.000Z'
            },
            {
                id: '2',
                beneficiaryId: '1',
                beneficiaryName: 'مالك إيمن حافظ بركة',
                beneficiaryIdNumber: '409120383',
                aidType: 'cash',
                aidTypeName: 'مساعدات مالية',
                quantity: 500,
                date: '2025-02-15',
                location: 'بنك فلسطين',
                notes: 'مساعدة نقدية',
                registeredBy: 'مشرف المساعدات',
                registeredAt: '2025-02-15T10:15:00.000Z'
            },
            {
                id: '3',
                beneficiaryId: '2',
                beneficiaryName: 'محمد أبو العلا',
                beneficiaryIdNumber: '409120000',
                aidType: 'food',
                aidTypeName: 'طرود غذائية',
                quantity: 1,
                date: '2025-02-12',
                location: 'مركز توزيع غزة',
                notes: '',
                registeredBy: 'مشرف المساعدات',
                registeredAt: '2025-02-12T13:45:00.000Z'
            }
        ];
        localStorage.setItem('gadis_aid_records', JSON.stringify(defaultAidRecords));
    }
    
    // النشاطات الافتراضية
    if (!localStorage.getItem('gadis_activities')) {
        const defaultActivities = [
            {
                action: 'تسجيل دخول',
                details: 'تم تسجيل الدخول إلى النظام',
                user: 'مدير النظام',
                timestamp: new Date().toISOString()
            },
            {
                action: 'إضافة مستفيد',
                details: 'تم إضافة مستفيد جديد: مالك إيمن حافظ بركة',
                user: 'مشرف المساعدات',
                timestamp: new Date(Date.now() - 86400000).toISOString()
            },
            {
                action: 'تسجيل مساعدة',
                details: 'تم تسجيل طرود غذائية للمستفيد مالك إيمن حافظ بركة',
                user: 'مشرف المساعدات',
                timestamp: new Date(Date.now() - 172800000).toISOString()
            }
        ];
        localStorage.setItem('gadis_activities', JSON.stringify(defaultActivities));
    }
    
    // الإشعارات الافتراضية
    if (!localStorage.getItem('gadis_notifications')) {
        const defaultNotifications = [
            {
                id: '1',
                title: 'مرحباً بك في نظام GADIS',
                message: 'نظام تسليم وإصدار المساعدات في غزة جاهز للاستخدام',
                type: 'success',
                read: false,
                timestamp: new Date().toISOString()
            },
            {
                id: '2',
                title: 'تم قبول طلب جديد',
                message: 'تم قبول طلب المستفيد محمود حسين برهوم',
                type: 'info',
                read: false,
                timestamp: new Date(Date.now() - 3600000).toISOString()
            }
        ];
        localStorage.setItem('gadis_notifications', JSON.stringify(defaultNotifications));
    }
    
    // إعدادات النظام الافتراضية
    if (!localStorage.getItem('gadis_settings')) {
        const defaultSettings = {
            language: 'ar',
            currency: 'ILS',
            notificationsEnabled: true,
            darkMode: false
        };
        localStorage.setItem('gadis_settings', JSON.stringify(defaultSettings));
    }
}

// استدعاء التهيئة
initializeData();