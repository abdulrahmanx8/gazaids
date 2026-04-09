/* ===============================
   إدارة المستخدم
================================ */

function setSession(user){
    localStorage.setItem("loggedUser", JSON.stringify(user));
}

function getSession(){
    return JSON.parse(localStorage.getItem("loggedUser"));
}

function logout(){
    localStorage.removeItem("loggedUser");
    window.location.href="index.html";
}

/* ===============================
   رصيد المؤسسة
================================ */

function getInstitutionBalance(){
    return parseFloat(localStorage.getItem("institutionBalance")) || 0;
}

function addToInstitution(amount){
    let balance = getInstitutionBalance();
    balance += amount;
    localStorage.setItem("institutionBalance", balance);
}

/* ===============================
   تحويل العملات (تقريبي)
================================ */

const rates = {
    USD:1,
    JOD:1.41,
    ILS:0.27
};

function convertToUSD(amount,currency){
    return amount * rates[currency];
}

/* ===============================
   إنشاء عملية تبرع
================================ */

function createDonation(amount,currency){

    const user = getSession();

    const donation = {
        id:"DON-"+Date.now(),
        user:user.username,
        amount:amount,
        currency:currency,
        usdValue:convertToUSD(amount,currency),
        date:new Date().toLocaleString(),
        status:"PAID"
    };

    let donations =
        JSON.parse(localStorage.getItem("donations")) || [];

    donations.push(donation);

    localStorage.setItem("donations",JSON.stringify(donations));

    addToInstitution(donation.usdValue);

    return donation;
}