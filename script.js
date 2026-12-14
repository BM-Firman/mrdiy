console.log("MR DIY SCRIPT BERHASIL LOAD");

/* =====================================================
   MR DIY STORE TOOLS v2.0
   MAIN SCRIPT
===================================================== */


/* =====================================================
   MR DIY STORE TOOLS v2.0
   MAIN SCRIPT
===================================================== */

let hasilGlobal = [];
let itemizeGlobal = [];
let isItemizeChanged = false;

let masterGlobal = {};
let currentFilter = "all";
let currentKeyword = "";

// =====================================================
// SESSION
// =====================================================

const SESSION_DURATION = 60 * 60 * 1000; // 1 jam
let sessionTimer = null;

const GAS_URL =
"https://script.google.com/macros/s/AKfycbxoflrpjf93Avm7ZYLM0Sfix9c0imq1LGgEgs_rXc6tA-SK2AZzBhxV-DU4qjfU9M5T/exec";


// =====================================================
// SESSION ACTIVITY
// =====================================================

function resetSessionTimer(){

    const storeCode =
        localStorage.getItem("storeCode");

    if(!storeCode){
        return;
    }

    localStorage.setItem(
        "lastActivity",
        Date.now()
    );

    clearTimeout(sessionTimer);

    sessionTimer =
        setTimeout(
            autoLogout,
            SESSION_DURATION
        );
}


// =====================================================
// CEK SESSION
// =====================================================

function checkSession(){

    const storeCode =
        localStorage.getItem("storeCode");

    if(!storeCode){
        return false;
    }

    const lastActivity =
        Number(
            localStorage.getItem("lastActivity")
        );

    if(!lastActivity){

        resetSessionTimer();

        return true;
    }

    const inactive =
        Date.now() - lastActivity;

    if(inactive >= SESSION_DURATION){

        autoLogout();

        return false;
    }

    clearTimeout(sessionTimer);

    sessionTimer =
        setTimeout(
            autoLogout,
            SESSION_DURATION - inactive
        );

    return true;
}


// =====================================================
// AUTO LOGOUT
// =====================================================

function autoLogout(){

    clearTimeout(sessionTimer);

    localStorage.removeItem("storeCode");
    localStorage.removeItem("storeName");
    localStorage.removeItem("loginTime");
    localStorage.removeItem("lastActivity");

    hasilGlobal = [];
    itemizeGlobal = [];

    isItemizeChanged = false;

    const btnSave =
        document.getElementById("btnSave");

    if(btnSave){
        btnSave.disabled = true;
    }

    document
        .querySelectorAll(".modulePage")
        .forEach(el=>{
            el.style.display = "none";
        });

    const dashboard =
        document.getElementById("dashboardPage");

    if(dashboard){
        dashboard.style.display = "none";
    }

    const loginPage =
        document.getElementById("loginPage");

    if(loginPage){
        loginPage.style.display = "block";
    }

    const storeCodeInput =
        document.getElementById("storeCode");

    const passwordInput =
        document.getElementById("password");

    if(storeCodeInput){
        storeCodeInput.value = "";
    }

    if(passwordInput){
        passwordInput.value = "";
    }

    updateSaveStatus(false);

    showPopup(
        "Session habis, silakan login kembali.",
        "⏱"
    );
}


// =====================================================
// DETEKSI AKTIVITAS USER
// =====================================================

[
    "click",
    "mousemove",
    "keydown",
    "scroll",
    "touchstart"
].forEach(eventName=>{

    document.addEventListener(
        eventName,
        ()=>{
            if(
                localStorage.getItem("storeCode")
            ){
                resetSessionTimer();
            }
        },
        {passive:true}
    );

});


// =====================================================
// STORE INFO
// =====================================================

function updateStoreInfo(storeCode,storeName){

    document
    .querySelectorAll(".storeInfo")
    .forEach(el=>{

        el.innerHTML =
        `${storeCode} - ${storeName || ""}`;

    });

}


// =====================================================
// LOGIN
// =====================================================

function login(){

    console.log("FUNCTION LOGIN JALAN");

    const storeCode =
        document
        .getElementById("storeCode")
        .value
        .trim();

    const password =
        document
        .getElementById("password")
        .value
        .trim();

    const msg =
        document.getElementById("loginMsg");


    // =============================================
    // VALIDASI
    // =============================================

    if(!storeCode || !password){

        msg.innerHTML =
            "Store Code dan Password wajib diisi";

        showPopup(
            "Store Code dan Password wajib diisi",
            "⚠"
        );

        return;
    }

    msg.innerHTML = "";


    // =============================================
    // LOADING
    // =============================================

    showLoading("Login, sabar daks");


    // =============================================
    // URL
    // =============================================

    const url =
        GAS_URL +
        "?action=login" +
        "&storeCode=" +
        encodeURIComponent(storeCode) +
        "&password=" +
        encodeURIComponent(password);

    console.log("LOGIN URL:", url);


    // =============================================
    // FETCH
    // =============================================

    fetch(url)

    .then(res => {

        console.log(
            "LOGIN STATUS:",
            res.status
        );

        if(!res.ok){

            throw new Error(
                "Server error: " +
                res.status
            );

        }

        return res.text();

    })

    .then(text => {

        console.log(
            "LOGIN RAW:",
            text
        );


        // =============================================
        // PARSE JSON
        // =============================================

        let data;

        try{

            data =
                JSON.parse(text);

        }
        catch(err){

            console.error(
                "JSON ERROR:",
                err
            );

            throw new Error(
                "Response server tidak valid"
            );

        }


        // =============================================
        // HIDE LOADING
        // =============================================

        hideLoading();


        // =============================================
        // LOGIN BERHASIL
        // =============================================

        if(data.success){

            console.log(
                "LOGIN BERHASIL:",
                data
            );


            // =========================================
            // SIMPAN SESSION
            // =========================================

            localStorage.setItem(
                "storeCode",
                data.storeCode || storeCode
            );

            localStorage.setItem(
                "storeName",
                data.storeName || ""
            );

            localStorage.setItem(
                "loginTime",
                Date.now()
            );

            localStorage.setItem(
                "lastActivity",
                Date.now()
            );


            // =========================================
            // UPDATE STORE INFO
            // =========================================

            updateStoreInfo(
                data.storeCode || storeCode,
                data.storeName || ""
            );


            // =========================================
            // PINDAH KE DASHBOARD
            // =========================================

            document
                .getElementById("loginPage")
                .style.display = "none";

            document
                .getElementById("dashboardPage")
                .style.display = "block";


            // =========================================
            // RESET SESSION TIMER
            // =========================================

            resetSessionTimer();


            // =========================================
            // POPUP LOGIN BERHASIL
            // =========================================

            showPopup(
                "Login berhasil",
                "✔"
            );


            // =========================================
            // LOAD ITEMIZE
            // =========================================

            loadItemize();

        }

        // =============================================
        // LOGIN GAGAL
        // =============================================

        else{

            console.warn(
                "LOGIN DITOLAK:",
                data.message
            );

            msg.innerHTML =
                data.message ||
                "Login gagal";

            showPopup(
                data.message ||
                "Login gagal",
                "❌"
            );

        }

    })

    // =============================================
    // ERROR
    // =============================================

    .catch(err => {

        hideLoading();

        console.error(
            "LOGIN ERROR:",
            err
        );

        msg.innerHTML =
            err.message ||
            "Gagal koneksi ke server";

        showPopup(
            err.message ||
            "Gagal koneksi ke server",
            "❌"
        );

    });

}
// =====================================================
// AUTO LOGIN SAAT PAGE LOAD
// =====================================================

document.addEventListener(
    "DOMContentLoaded",
    ()=>{

        const storeCode =
            localStorage.getItem("storeCode");

        if(storeCode){

            if(!checkSession()){
                return;
            }

            const storeName =
                localStorage.getItem("storeName");

            updateStoreInfo(
                storeCode,
                storeName
            );

            document
                .getElementById("loginPage")
                .style.display = "none";

            document
                .getElementById("dashboardPage")
                .style.display = "block";

            loadItemize();

        }

        const btn =
            document.getElementById("loginBtn");

        if(btn){

            btn.addEventListener(
                "click",
                login
            );

        }

    }
);


// =====================================================
// LOGOUT MANUAL
// =====================================================

function logout(){

    clearTimeout(sessionTimer);

    localStorage.removeItem("storeCode");
    localStorage.removeItem("storeName");
    localStorage.removeItem("loginTime");
    localStorage.removeItem("lastActivity");

    hasilGlobal = [];
    itemizeGlobal = [];

    isItemizeChanged = false;

    document
        .querySelectorAll(".modulePage")
        .forEach(el=>{
            el.style.display = "none";
        });

    document
        .getElementById("dashboardPage")
        .style.display = "none";

    document
        .getElementById("loginPage")
        .style.display = "block";

    document
        .getElementById("storeCode")
        .value = "";

    document
        .getElementById("password")
        .value = "";

    updateSaveStatus(false);

    const btnSave =
        document.getElementById("btnSave");

    if(btnSave){
        btnSave.disabled = true;
    }

    showPopup(
        "Logout berhasil",
        "✔"
    );

}





/* =====================================================
   MODULE CONTROL
===================================================== */

function openModule(module){
    document.getElementById("dashboardPage").style.display="none";

    document.querySelectorAll(".modulePage")
    .forEach(el=>el.style.display="none");

    const target=document.getElementById(module+"Module");

    if(target){
        target.style.display="block";
    }
if(module === "training"){
    ensureTrainingExcelUploader();
    loadTrainingData();
}
    // Tampilkan hanya jika modul Itemize
    const counter=document.getElementById("itemizeCounter");
    if(counter){
        counter.style.display = module==="itemize" ? "block" : "none";
    }

    // Otomatis load data jika modul training dibuka
    if(module === "training"){
        loadTrainingData();
    }

    // Otomatis render jika modul Target Display CTN dibuka
    if(module === "ctnTarget"){
        if(typeof loadCtnLocal === "function" && loadCtnLocal()){
            renderCtnModule();
        } else if(typeof initCtnSchedule === "function"){
            initCtnSchedule(160, 3);
        }
    }
}
function backDashboard(){

    document
    .querySelectorAll(".modulePage")
    .forEach(el=>{
        el.style.display="none";
    });

    document
    .getElementById("dashboardPage")
    .style.display="block";

    // Sembunyikan counter Itemize
    const counter = document.getElementById("itemizeCounter");
    if(counter){
        counter.style.display = "none";
    }

}

// =====================================================
// CTN DISPLAY TARGET MODULE (DENGAN NAMA & BOBOT ROLE)
// =====================================================

const CTN_ROLE_WEIGHTS = {
    "Staff": 3,
    "Assistant Supervisor": 2,
    "Supervisor": 1
};

let ctnState = {
    totalCtn: 160,
    targetDays: 3,
    activeDay: 1,
    days: []
    // Setiap item day:
    // {
    //   day: 1,
    //   members: [{ id: "m1", name: "Budi", role: "Staff", completed: 0 }],
    //   targetTeam: 0,
    //   remainingAtStart: 0
    // }
};

function getCtnStorageKey() {
    const storeCode = localStorage.getItem("storeCode") || "DEFAULT";
    return `mrdiy_ctn_target_${storeCode}`;
}

function saveCtnLocal() {
    try {
        localStorage.setItem(getCtnStorageKey(), JSON.stringify(ctnState));
    } catch (err) {
        console.error("Gagal menyimpan state CTN:", err);
    }
}

function loadCtnLocal() {
    try {
        const raw = localStorage.getItem(getCtnStorageKey());
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.days) && parsed.days.length > 0) {
            // Migrasi otomatis jika masih format lama (staff string[])
            parsed.days = parsed.days.map(d => {
                if (!Array.isArray(d.members) && Array.isArray(d.staff)) {
                    const compMap = d.completedByStaff || {};
                    d.members = d.staff.map((name, idx) => ({
                        id: `m_${d.day}_${idx}_${Date.now()}`,
                        name,
                        role: "Staff",
                        completed: Math.max(0, Number(compMap[name]) || 0)
                    }));
                }
                return {
                    ...d,
                    members: Array.isArray(d.members) ? d.members : []
                };
            });
            ctnState = parsed;
            return true;
        }
    } catch (err) {
        console.error("Gagal memuat state CTN:", err);
    }
    return false;
}

function getDefaultMembers() {
    const ts = Date.now();
    return [
        { id: `def_1_${ts}`, name: "Staff 1", role: "Staff", completed: 0 },
        { id: `def_2_${ts}`, name: "Staff 2", role: "Staff", completed: 0 },
        { id: `def_3_${ts}`, name: "Ass. Supervisor 1", role: "Assistant Supervisor", completed: 0 },
        { id: `def_4_${ts}`, name: "Supervisor 1", role: "Supervisor", completed: 0 }
    ];
}

function initCtnSchedule(totalCtn, targetDays) {
    const safeCtn = Math.max(0, Math.floor(Number(totalCtn) || 0));
    const safeDays = Math.max(1, Math.min(30, Math.floor(Number(targetDays) || 1)));

    const days = [];
    for (let i = 1; i <= safeDays; i++) {
        days.push({
            day: i,
            members: getDefaultMembers().map((m, idx) => ({
                ...m,
                id: `d${i}_m${idx}_${Date.now()}`
            })),
            targetTeam: 0,
            remainingAtStart: 0
        });
    }

    ctnState = {
        totalCtn: safeCtn,
        targetDays: safeDays,
        activeDay: 1,
        days
    };

    recalculateCtnTargets();
    saveCtnLocal();
    renderCtnModule();
}

function getDayCompletedTotal(dayObj) {
    if (!dayObj || !Array.isArray(dayObj.members)) return 0;
    return dayObj.members.reduce(
        (acc, m) => acc + Math.max(0, Number(m.completed) || 0),
        0
    );
}

function getTotalCompletedUpToDay(dayIndex) {
    let sum = 0;
    for (let d = 0; d < dayIndex; d++) {
        sum += getDayCompletedTotal(ctnState.days[d]);
    }
    return sum;
}

function getAllCompletedCtn() {
    return ctnState.days.reduce((acc, dayObj) => acc + getDayCompletedTotal(dayObj), 0);
}

function recalculateCtnTargets() {
    const totalCtn = Math.max(0, Number(ctnState.totalCtn) || 0);
    const numDays = ctnState.days.length;
    if (numDays === 0) return;

    // Hitung total bobot untuk seluruh hari yang tersisa dari awal rencana
    // Hari 1 mendapat bobot terbesar (numDays), Hari 2 (numDays - 1), dst.
    const dayWeights = [];
    for (let i = 0; i < numDays; i++) {
        dayWeights.push(numDays - i);
    }

    const totalAllWeights = dayWeights.reduce((sum, w) => sum + w, 0);
    const plannedTargets = new Array(numDays).fill(0);

    // Alokasi awal berdasarkan bobot hari menurun (Hari 1 paling besar)
    if (totalAllWeights > 0) {
        const fractions = dayWeights.map((w, idx) => {
            const exact = (totalCtn * w) / totalAllWeights;
            const floored = Math.floor(exact);
            plannedTargets[idx] = floored;
            return { idx, w, frac: exact - floored };
        });

        let remainder = totalCtn - plannedTargets.reduce((a, b) => a + b, 0);
        fractions
            .sort((a, b) => (b.w - a.w) || (b.frac - a.frac) || (a.idx - b.idx))
            .forEach(item => {
                if (remainder > 0) {
                    plannedTargets[item.idx] += 1;
                    remainder -= 1;
                }
            });
    }

    // Sesuaikan secara dinamis berdasarkan realisasi aktual hari-hari sebelumnya
    for (let i = 0; i < numDays; i++) {
        const dayObj = ctnState.days[i];
        const doneBefore = getTotalCompletedUpToDay(i);
        const remainingCtn = Math.max(0, totalCtn - doneBefore);
        const remainingDays = numDays - i;

        if (remainingDays === 1) {
            // Hari terakhir menanggung seluruh sisa CTN
            dayObj.remainingAtStart = remainingCtn;
            dayObj.targetTeam = remainingCtn;
        } else if (i === 0) {
            dayObj.remainingAtStart = remainingCtn;
            dayObj.targetTeam = Math.min(remainingCtn, plannedTargets[0]);
        } else {
            // Hitung ulang proporsi sisa CTN berdasarkan bobot hari yang tersisa
            const remWeights = dayWeights.slice(i);
            const sumRemWeights = remWeights.reduce((a, b) => a + b, 0);
            const currentWeight = remWeights[0];

            const adjustedTarget = sumRemWeights > 0
                ? Math.round((remainingCtn * currentWeight) / sumRemWeights)
                : Math.ceil(remainingCtn / remainingDays);

            dayObj.remainingAtStart = remainingCtn;
            dayObj.targetTeam = Math.min(remainingCtn, Math.max(0, adjustedTarget));
        }
    }
}

function getRoleWeight(role) {
    return CTN_ROLE_WEIGHTS[role] ?? 1;
}

// Pembagian target tim berdasarkan bobot role (Staff > Assistant Supervisor > Supervisor)
// Total hasil pembagian selalu sama dengan targetTeam
function distributeWeightedTarget(targetTeam, members) {
    if (!Array.isArray(members) || members.length === 0) return [];
    const safeTarget = Math.max(0, Math.floor(Number(targetTeam) || 0));

    const weightedItems = members.map((m, idx) => {
        const weight = getRoleWeight(m.role);
        return { member: m, weight, idx };
    });

    const totalWeight = weightedItems.reduce((sum, item) => sum + item.weight, 0);

    if (totalWeight <= 0) {
        const even = Math.floor(safeTarget / weightedItems.length);
        const rem = safeTarget % weightedItems.length;
        return weightedItems.map((item, i) => ({
            ...item.member,
            weight: 1,
            target: even + (i < rem ? 1 : 0)
        }));
    }

    const rawShares = weightedItems.map(item => {
        const exact = (safeTarget * item.weight) / totalWeight;
        const floored = Math.floor(exact);
        return {
            ...item,
            target: floored,
            fraction: exact - floored
        };
    });

    let allocated = rawShares.reduce((sum, x) => sum + x.target, 0);
    let remainder = safeTarget - allocated;

    // Urutan prioritas sisa: bobot terbesar (Staff -> AS -> SPV), lalu fraction terbesar, lalu urutan input
    const priorityOrder = [...rawShares].sort((a, b) => {
        if (b.weight !== a.weight) return b.weight - a.weight;
        if (b.fraction !== a.fraction) return b.fraction - a.fraction;
        return a.idx - b.idx;
    });

    for (let i = 0; i < remainder; i++) {
        priorityOrder[i % priorityOrder.length].target += 1;
    }

    return rawShares.map(x => ({
        ...x.member,
        weight: x.weight,
        target: x.target
    }));
}

function createCtnPlan() {
    const ctnInput = document.getElementById("ctnArrivalInput");
    const daysInput = document.getElementById("ctnTargetDaysInput");

    const totalCtn = Number(ctnInput ? ctnInput.value : 160);
    const targetDays = Number(daysInput ? daysInput.value : 3);

    if (!totalCtn || totalCtn <= 0) {
        showPopup("Masukkan jumlah kedatangan carton (> 0)", "⚠");
        return;
    }
    if (!targetDays || targetDays <= 0) {
        showPopup("Masukkan target hari display (>= 1)", "⚠");
        return;
    }

    initCtnSchedule(totalCtn, targetDays);
    showPopup(`Plan ${totalCtn} CTN untuk ${targetDays} hari dibuat`, "✔");
}

function selectCtnDay(dayNumber) {
    ctnState.activeDay = dayNumber;
    recalculateCtnTargets();
    saveCtnLocal();
    renderCtnModule();
}

function addCtnMember() {
    const nameEl = document.getElementById("ctnNewStaffName");
    const roleEl = document.getElementById("ctnNewStaffRole");
    if (!nameEl || !roleEl) return;

    const name = nameEl.value.trim();
    const role = roleEl.value || "Staff";

    if (!name) {
        showPopup("Nama staff wajib diisi", "⚠");
        return;
    }

    const dayObj = ctnState.days[ctnState.activeDay - 1];
    if (!dayObj) return;

    dayObj.members.push({
        id: `m_${dayObj.day}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name,
        role,
        completed: 0
    });

    nameEl.value = "";
    recalculateCtnTargets();
    saveCtnLocal();
    renderCtnModule();
}

function updateCtnMemberRole(memberId, newRole) {
    const dayObj = ctnState.days[ctnState.activeDay - 1];
    if (!dayObj) return;

    const member = dayObj.members.find(m => m.id === memberId);
    if (!member) return;

    member.role = newRole;
    recalculateCtnTargets();
    saveCtnLocal();
    renderCtnModule();
}

function updateCtnMemberCompleted(memberId, value) {
    const dayObj = ctnState.days[ctnState.activeDay - 1];
    if (!dayObj) return;

    const member = dayObj.members.find(m => m.id === memberId);
    if (!member) return;

    member.completed = Math.max(0, Math.floor(Number(value) || 0));
    recalculateCtnTargets();
    saveCtnLocal();
    renderCtnModule();
}

function removeCtnMember(memberId) {
    const dayObj = ctnState.days[ctnState.activeDay - 1];
    if (!dayObj) return;

    if (dayObj.members.length <= 1) {
        showPopup("Minimal harus ada 1 orang in charge", "⚠");
        return;
    }

    dayObj.members = dayObj.members.filter(m => m.id !== memberId);
    recalculateCtnTargets();
    saveCtnLocal();
    renderCtnModule();
}

function copyCtnReportWA() {
    const dayObj = ctnState.days[ctnState.activeDay - 1];
    if (!dayObj) return;

    const doneBefore = getTotalCompletedUpToDay(ctnState.activeDay - 1);
    const dayDone = getDayCompletedTotal(dayObj);
    const totalDone = doneBefore + dayDone;
    const remainingTotal = Math.max(0, ctnState.totalCtn - totalDone);
    const breakdown = distributeWeightedTarget(dayObj.targetTeam, dayObj.members);

    const storeCode = localStorage.getItem("storeCode") || "-";
    const storeName = localStorage.getItem("storeName") || "";

    const lines = [
        "*TARGET DISPLAY CARTON (CTN)*",
        `Store: *${storeCode}${storeName ? " - " + storeName : ""}*`,
        `Hari ke-*${dayObj.day}* dari *${ctnState.targetDays}* hari`,
        `Total Kedatangan: *${ctnState.totalCtn} CTN* | Terdisplay: *${totalDone} CTN* | Sisa: *${remainingTotal} CTN*`,
        `Target Tim Hari Ini: *${dayObj.targetTeam} CTN* (${breakdown.length} Orang In Charge)`,
        "----------------------------------------"
    ];

    breakdown.forEach((m, idx) => {
        const realisasi = Math.max(0, Number(m.completed) || 0);
        const sisa = Math.max(0, m.target - realisasi);
        lines.push(
            `${idx + 1}. *${m.name}* (${m.role}, Bobot ${m.weight}) → Target: *${m.target} CTN* | Realisasi: ${realisasi} CTN (Sisa: ${sisa})`
        );
    });

    const text = lines.join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
            .then(() => showPopup("Report Target CTN berhasil di-copy", "📋"))
            .catch(() => showPopup("Gagal copy ke clipboard", "❌"));
    } else {
        showPopup("Browser tidak mendukung clipboard otomatis", "⚠");
    }
}

function renderCtnModule() {
    const container = document.getElementById("ctnTargetContent");
    if (!container) return;

    recalculateCtnTargets();

    const totalCtn = Math.max(0, Number(ctnState.totalCtn) || 0);
    const totalCompleted = getAllCompletedCtn();
    const totalRemaining = Math.max(0, totalCtn - totalCompleted);
    const progressPct = totalCtn > 0 ? Math.min(100, (totalCompleted / totalCtn) * 100).toFixed(1) : "0.0";

    const activeIdx = Math.min(Math.max(0, ctnState.activeDay - 1), ctnState.days.length - 1);
    const activeDayObj = ctnState.days[activeIdx];
    const staffBreakdown = distributeWeightedTarget(activeDayObj.targetTeam, activeDayObj.members);
    const activeDayCompleted = getDayCompletedTotal(activeDayObj);

    const dayTabsHtml = ctnState.days.map(d => {
        const isActive = d.day === activeDayObj.day;
        return `
            <button type="button"
                onclick="selectCtnDay(${d.day})"
                style="padding:7px 14px; border-radius:6px; border:1px solid ${isActive ? "#111" : "#ddd"};
                       background:${isActive ? "#111" : "#f7f7f7"}; color:${isActive ? "#FFD400" : "#222"};
                       font-weight:${isActive ? "700" : "500"}; cursor:pointer;">
                Hari ${d.day} (Target: ${d.targetTeam} CTN)
            </button>
        `;
    }).join("");

    const memberRowsHtml = staffBreakdown.map(m => {
        const doneQty = Math.max(0, Number(m.completed) || 0);
        const diffQty = m.target - doneQty;

        return `
            <tr>
                <td><b>${m.name}</b></td>
                <td>
                    <select onchange="updateCtnMemberRole('${m.id}', this.value)"
                        style="padding:5px 8px; border:1px solid #ccc; border-radius:4px; background:#fff;">
                        <option value="Staff" ${m.role === "Staff" ? "selected" : ""}>Staff (Bobot 3)</option>
                        <option value="Assistant Supervisor" ${m.role === "Assistant Supervisor" ? "selected" : ""}>Assistant Supervisor (Bobot 2)</option>
                        <option value="Supervisor" ${m.role === "Supervisor" ? "selected" : ""}>Supervisor (Bobot 1)</option>
                    </select>
                </td>
                <td style="text-align:center;"><b>${m.target} CTN</b></td>
                <td style="text-align:center;">
                    <input type="number" min="0" value="${doneQty}"
                        onchange="updateCtnMemberCompleted('${m.id}', this.value)"
                        style="width:85px; padding:5px 8px; border:1px solid #ccc; border-radius:4px; text-align:center;">
                </td>
                <td style="text-align:center; color:${diffQty <= 0 ? "#16803c" : "#e65100"}; font-weight:600;">
                    ${diffQty <= 0 ? "✔ Selesai" : `Sisa ${diffQty} CTN`}
                </td>
                <td style="text-align:center;">
                    <button type="button" onclick="removeCtnMember('${m.id}')"
                        style="background:#d32f2f; color:#fff; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-size:12px;">
                        Hapus
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    container.innerHTML = `
        <div class="summary" style="margin-bottom:18px;">
            <div class="card total">
                <h3>${totalCtn}</h3>
                <p>Total Kedatangan CTN</p>
            </div>
            <div class="card tally">
                <h3>${totalCompleted}</h3>
                <p>Sudah Terdisplay</p>
            </div>
            <div class="card short">
                <h3>${totalRemaining}</h3>
                <p>Sisa CTN</p>
            </div>
            <div class="card extra">
                <h3>${progressPct}%</h3>
                <p>Progress Display</p>
            </div>
        </div>

        <div style="background:#fff; border:1px solid #ddd; border-radius:8px; padding:15px; margin-bottom:18px;">
            <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:end;">
                <div>
                    <label style="display:block; font-size:12px; font-weight:600; margin-bottom:4px;">Jumlah Kedatangan (CTN)</label>
                    <input id="ctnArrivalInput" type="number" min="1" value="${totalCtn}"
                        style="padding:7px 10px; border:1px solid #ccc; border-radius:4px; width:140px;">
                </div>
                <div>
                    <label style="display:block; font-size:12px; font-weight:600; margin-bottom:4px;">Target Hari Habis</label>
                    <input id="ctnTargetDaysInput" type="number" min="1" max="30" value="${ctnState.targetDays}"
                        style="padding:7px 10px; border:1px solid #ccc; border-radius:4px; width:120px;">
                </div>
                <button type="button" onclick="createCtnPlan()"
                    style="background:#111; color:#FFD400; border:none; padding:8px 16px; border-radius:4px; font-weight:700; cursor:pointer;">
                    Buat / Reset Plan
                </button>
                <button type="button" onclick="copyCtnReportWA()"
                    style="background:#16803c; color:#fff; border:none; padding:8px 14px; border-radius:4px; font-weight:600; cursor:pointer; margin-left:auto;">
                    📋 Copy Report WA
                </button>
            </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
            ${dayTabsHtml}
        </div>

        <div style="background:#fff; border:1px solid #ddd; border-radius:8px; overflow:hidden;">
            <div style="background:#FFD400; color:#111; padding:10px 15px; font-weight:700; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
                <span>📦 Hari ke-${activeDayObj.day} — Sisa Awal: ${activeDayObj.remainingAtStart} CTN | Target Tim: ${activeDayObj.targetTeam} CTN</span>
                <span>In Charge: ${activeDayObj.members.length} Orang | Realisasi Hari Ini: ${activeDayCompleted} CTN</span>
            </div>

            <div style="padding:12px 15px; background:#fffdf2; border-bottom:1px solid #eee; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
                <input id="ctnNewStaffName" type="text" placeholder="Nama orang in charge hari ini..."
                    style="padding:7px 10px; border:1px solid #ccc; border-radius:4px; min-width:210px;">
                <select id="ctnNewStaffRole"
                    style="padding:7px 10px; border:1px solid #ccc; border-radius:4px; background:#fff;">
                    <option value="Staff">Staff (Bobot 3)</option>
                    <option value="Assistant Supervisor">Assistant Supervisor (Bobot 2)</option>
                    <option value="Supervisor">Supervisor (Bobot 1)</option>
                </select>
                <button type="button" onclick="addCtnMember()"
                    style="background:#111; color:#FFD400; border:none; padding:7px 14px; border-radius:4px; font-weight:600; cursor:pointer;">
                    + Tambah Orang
                </button>
            </div>

            <div style="overflow-x:auto;">
                <table style="width:100%; border-collapse:collapse;">
                    <thead>
                        <tr>
                            <th>Nama</th>
                            <th>Role / Bobot</th>
                            <th>Target Display Hari Ini</th>
                            <th>Realisasi Terdisplay</th>
                            <th>Status / Sisa</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${memberRowsHtml}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}
/* =====================================================
   TRAINING MODULE
===================================================== */
// Ambil daftar toko user (bisa diisi saat login atau fallback ke storeCode aktif)
function getUserStoreList() {
    try {
        const rawList = localStorage.getItem("userStores");
        if (rawList) {
            const parsed = JSON.parse(rawList);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed.map(s => String(s).trim().toUpperCase());
            }
        }
    } catch (e) {
        console.error("Gagal parse userStores:", e);
    }

    const activeStore = localStorage.getItem("storeCode");
    return activeStore ? [String(activeStore).trim().toUpperCase()] : [];
}
// Toko untuk filter tampilan & history (mencakup toko lama + toko baru Anda)
const MY_VISIBLE_TRAINING_STORES = [
    "BDIP",
    "KINN",
    "MIKO",
    "DBOT",
    "ISTN",
    "XMGY",
    "CIMA",
    "XEUM",
    "XRUY"
];

// Toko target saat import Excel baru
const MY_IMPORT_TRAINING_STORES = [
    "DBOT",
    "ISTN",
    "XMGY",
    "CIMA",
    "XEUM",
    "XRUY"
];

// Alias/nama lokasi -> kode toko standar (bisa ditambah sesuai kebutuhan)
const STORE_ALIAS_MAP = {
    "DBOT": "DBOT",
    "D'BOTANICA": "DBOT",
    "D'BOTANICA BANDUNG MALL": "DBOT",
    "ISTN": "ISTN",
    "XMGY": "XMGY",
    "CIMA": "CIMA",
    "CIMAHI": "CIMA",
    "CIMAHI MALL": "CIMA",
    "XEUM": "XEUM",
    "XRUY": "XRUY"
};

function getMyTrainingStores() {
    return MY_VISIBLE_TRAINING_STORES.map(code => String(code).trim().toUpperCase());
}

function getMyImportTrainingStores() {
    return MY_IMPORT_TRAINING_STORES.map(code => String(code).trim().toUpperCase());
}

function normalizeHeaderKey(key) {
    return String(key || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
}

function resolveMatchedStore(rawValue, allowedStores) {
    const clean = String(rawValue || "").trim().toUpperCase();
    if (!clean) return "";

    if (STORE_ALIAS_MAP[clean] && allowedStores.includes(STORE_ALIAS_MAP[clean])) {
        return STORE_ALIAS_MAP[clean];
    }
    if (allowedStores.includes(clean)) {
        return clean;
    }

    for (const [alias, code] of Object.entries(STORE_ALIAS_MAP)) {
        if (!allowedStores.includes(code)) continue;
        const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(`(^|[^A-Z0-9])${escaped}([^A-Z0-9]|$)`, "i");
        if (regex.test(clean)) {
            return code;
        }
    }

    return "";
}

function extractStoreFromRow(row, allowedStores) {
    const entries = Object.entries(row || {});
    const exactPriority = [
        "location id", "store", "store code", "kode store",
        "work location", "homebase", "outlet", "branch", "cabang", "site"
    ];

    for (const targetKey of exactPriority) {
        for (const [colName, val] of entries) {
            if (normalizeHeaderKey(colName) === targetKey) {
                const matched = resolveMatchedStore(val, allowedStores);
                if (matched) return matched;
            }
        }
    }

    for (const [colName, val] of entries) {
        const normCol = normalizeHeaderKey(colName);
        if (
            normCol.includes("store") ||
            normCol.includes("loc") ||
            normCol.includes("homebase") ||
            normCol.includes("outlet") ||
            normCol.includes("branch") ||
            normCol.includes("cabang")
        ) {
            const matched = resolveMatchedStore(val, allowedStores);
            if (matched) return matched;
        }
    }

    for (const [, val] of entries) {
        const matched = resolveMatchedStore(val, allowedStores);
        if (matched) return matched;
    }

    return "";
}

function findFlexibleField(row, candidates, fallback = "") {
    const entries = Object.entries(row || {});
    for (const cand of candidates) {
        const normCand = normalizeHeaderKey(cand);
        for (const [colName, val] of entries) {
            if (normalizeHeaderKey(colName) === normCand) {
                const str = String(val ?? "").trim();
                if (str) return str;
            }
        }
    }
    return fallback;
}

function formatImportedTrainingDate(rawDate) {
    if (rawDate === null || rawDate === undefined || rawDate === "") return "";

    if (typeof rawDate === "number") {
        const utcDays = Math.floor(rawDate - 25569);
        const dt = new Date(utcDays * 86400 * 1000);
        if (!Number.isNaN(dt.getTime())) {
            const dd = String(dt.getUTCDate()).padStart(2, "0");
            const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
            const yyyy = dt.getUTCFullYear();
            return `${dd}/${mm}/${yyyy}`;
        }
    }

    if (Object.prototype.toString.call(rawDate) === "[object Date]" && !Number.isNaN(rawDate.getTime())) {
        const dd = String(rawDate.getDate()).padStart(2, "0");
        const mm = String(rawDate.getMonth() + 1).padStart(2, "0");
        const yyyy = rawDate.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
    }

    return String(rawDate)
        .replace(/^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\s*,\s*/i, "")
        .trim();
}

function extractMeetOrLinkFromRow(row) {
    const directLink = findFlexibleField(
        row,
        [
            "Link Training", "Link Google Meet", "Google Meet", "GMeet",
            "Link GMeet", "Meet", "Link Meet", "Link Zoom", "Zoom",
            "Link Meeting", "Meeting Link", "Meeting URL", "Link", "URL", "Tautan"
        ],
        ""
    );
    if (directLink) return directLink.trim();

    const combinedText = Object.values(row || {})
        .map(v => String(v ?? "").trim())
        .join(" ");

    const gmeetMatch = combinedText.match(/(?:https?:\/\/)?meet\.google\.com\/[a-z0-9\-]+(?:\?[^\s,;"<>]*)?/i);
    if (gmeetMatch && gmeetMatch[0]) return gmeetMatch[0].trim();

    const anyUrlMatch = combinedText.match(/https?:\/\/[^\s,;"<>]+/i);
    if (anyUrlMatch && anyUrlMatch[0]) return anyUrlMatch[0].trim();

    return "";
}

function handleImportTrainingExcelClick() {
    const input = document.getElementById("importTrainingExcelInput");
    const file = input && input.files ? input.files[0] : null;
    importTrainingFromExcel(file);
}

function importTrainingFromExcel(file) {
    if (!file) {
        showPopup("Pilih file Excel (.xlsx/.xls/.csv) terlebih dahulu", "⚠");
        return;
    }

    if (typeof XLSX === "undefined") {
        showPopup("Library XLSX belum termuat di halaman", "❌");
        return;
    }

    const allowedStores = getMyImportTrainingStores();
    showLoading("Membaca & memfilter data Excel...");

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: "array" });
            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
            const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: "" });

            const filteredRows = rows
                .map((r, idx) => {
                    const matchedStore = extractStoreFromRow(r, allowedStores);
                    if (!matchedStore) return null;

                    const nama = findFlexibleField(
                        r,
                        ["Employee Name", "Nama", "Nama Peserta", "Peserta", "Staff Name", "Full Name"],
                        `Peserta (${matchedStore})`
                    );

                    const superior = findFlexibleField(
                        r,
                        ["Superior 1 Name", "Superior Name", "Superior", "Atasan", "Nama Superior", "Manager", "BM"],
                        "-"
                    );

                    const batch = findFlexibleField(r, ["Batch"]);
                    const position = findFlexibleField(r, ["Position", "Jabatan", "Role"]);
                    const judulDefault = [batch ? `Batch ${batch}` : "", position].filter(Boolean).join(" - ") || "Training";
                    const judul = findFlexibleField(
                        r,
                        ["Judul Training", "Judul", "Training", "Topic", "Materi", "Program"],
                        judulDefault
                    );

                    const rawTanggal = findFlexibleField(
                        r,
                        ["Hari & Tanggal Pelaksanaan", "Tanggal Pelaksanaan", "Tanggal", "Date", "Schedule Date"],
                        ""
                    );

                    const pukul = findFlexibleField(
                        r,
                        ["Waktu Pelaksanaan", "Waktu", "Pukul", "Jam", "Time"],
                        "-"
                    );

                    const linkTraining = extractMeetOrLinkFromRow(r);
                    const id = findFlexibleField(
                        r,
                        ["Employee ID", "NIK", "ID", "No"],
                        `TR-${Date.now()}-${idx}`
                    );

                    return {
                        id,
                        superior,
                        nama,
                        store: matchedStore,
                        judul,
                        tanggal: formatImportedTrainingDate(rawTanggal),
                        pukul,
                        linkTraining,
                        status: "Belum Hadir"
                    };
                })
                .filter(Boolean);

            const infoEl = document.getElementById("importTrainingExcelInfo");
            if (infoEl) {
                infoEl.textContent = `Ditemukan ${filteredRows.length} baris untuk toko Anda (${allowedStores.join(", ")}) dari ${rows.length} baris Excel.`;
            }

            if (filteredRows.length === 0) {
                hideLoading();
                showPopup(
                    `Tidak ada data cocok untuk toko: ${allowedStores.join(", ")}`,
                    "⚠"
                );
                return;
            }

            fetch(GAS_URL, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify({
                    action: "importTrainingBatch",
                    storeCode: localStorage.getItem("storeCode"),
                    allowedStores,
                    data: filteredRows
                })
            })
            .then(res => res.json())
            .then(result => {
                hideLoading();
                if (result.success || result.status === "success") {
                    const inputEl = document.getElementById("importTrainingExcelInput");
                    if (inputEl) inputEl.value = "";
                    showPopup(result.message || `${filteredRows.length} jadwal berhasil diimport`, "✔");
                    loadTrainingData();
                } else {
                    showPopup(result.message || "Gagal import ke server", "❌");
                }
            })
            .catch(err => {
                hideLoading();
                console.error("IMPORT TRAINING ERROR:", err);
                showPopup("Gagal koneksi ke server saat import", "❌");
            });
        } catch (err) {
            hideLoading();
            console.error("EXCEL PARSE ERROR:", err);
            showPopup("Format file Excel tidak dapat dibaca", "❌");
        }
    };

    reader.readAsArrayBuffer(file);
}


let trainingGlobal = [];

function toggleFormTraining() {
    const formBox = document.getElementById("formTambahTrainingBox");
    const btnToggle = document.getElementById("btnToggleFormTraining");
    if (!formBox) return;

    const isHidden = formBox.style.display === "none" || formBox.style.display === "";
    formBox.style.display = isHidden ? "block" : "none";

    if (btnToggle) {
        btnToggle.textContent = isHidden
            ? "− Sembunyikan Form Training"
            : "+ Tambah Jadwal Training";
    }
}

function closeFormTraining() {
    const formBox = document.getElementById("formTambahTrainingBox");
    const btnToggle = document.getElementById("btnToggleFormTraining");
    if (formBox) {
        formBox.style.display = "none";
    }
    if (btnToggle) {
        btnToggle.textContent = "+ Tambah Jadwal Training";
    }
}
// 1. Load Data Training dari Google Sheet
// 1. Load Data Training dari Google Sheet
function loadTrainingData() {
    const storeCode = localStorage.getItem("storeCode");
    if (!storeCode) return;

    showLoading("Memuat data training...");

    const url = GAS_URL + "?action=getTrainingData&storeCode=" + encodeURIComponent(storeCode);

    fetch(url)
        .then(res => res.json())
        .then(result => {
            hideLoading();
            if (!result.success) {
                showPopup(result.message || "Gagal memuat data training", "❌");
                return;
            }

            trainingGlobal = result.data || [];
            populateSuperiorDropdown(trainingGlobal);
            filterTraining();
        })
        .catch(err => {
            hideLoading();
            console.error("TRAINING LOAD ERROR:", err);
            showPopup("Gagal koneksi ke server", "❌");
        });
}
// 1. Isi Dropdown Filter Superior
function populateSuperiorDropdown(data) {
    const select = document.getElementById("filterSuperiorTraining");
    if (!select) return;

    const superiorList = [...new Set(data.map(item => item.superior || item.atasan).filter(Boolean))];

    select.innerHTML = `<option value="all">Semua Superior</option>`;
    superiorList.forEach(superior => {
        select.innerHTML += `<option value="${superior}">${superior}</option>`;
    });
}

// 2. Filter & Search Data Training
function getFilteredTrainingData() {
    const superiorEl = document.getElementById("filterSuperiorTraining");
    const searchEl = document.getElementById("searchTraining");

    const superiorFilter = superiorEl ? superiorEl.value : "all";
    const keyword = searchEl ? searchEl.value.toLowerCase().trim() : "";
    const allowedStores = getMyTrainingStores();

    let filtered = [...(trainingGlobal || [])].filter(row =>
        allowedStores.includes(String(row.store || "").trim().toUpperCase())
    );

    if (superiorFilter && superiorFilter !== "all") {
        filtered = filtered.filter(
            row => (row.superior || row.atasan || "") === superiorFilter
        );
    }

    if (keyword) {
        filtered = filtered.filter(
            row =>
                (row.nama || "").toLowerCase().includes(keyword) ||
                (row.store || "").toLowerCase().includes(keyword) ||
                (row.judul || "").toLowerCase().includes(keyword) ||
                (row.superior || row.atasan || "").toLowerCase().includes(keyword)
        );
    }

    return filtered;
}
function filterTraining() {
    const filtered = getFilteredTrainingData();
    tampilkanTrainingResult(filtered);
}
// 3. Render Tabel Dikelompokkan Berdasarkan Superior
// Menyimpan kategori aktif per superior (default: "today" / Training Hari Ini)
const superiorActiveTab = {};

function getTodayDateKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function parseTrainingDateKey(rawDate) {
    if (!rawDate) return null;
    const str = String(rawDate).trim();

    // Format DD/MM/YYYY atau DD-MM-YYYY
    let match = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (match) {
        const d = match[1].padStart(2, "0");
        const m = match[2].padStart(2, "0");
        const y = match[3];
        return `${y}-${m}-${d}`;
    }

    // Format YYYY-MM-DD atau ISO string
    match = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
    if (match) {
        const y = match[1];
        const m = match[2].padStart(2, "0");
        const d = match[3].padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
        const y = parsed.getFullYear();
        const m = String(parsed.getMonth() + 1).padStart(2, "0");
        const d = String(parsed.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    return null;
}

function splitTrainingByTime(pesertaList) {
    const todayKey = getTodayDateKey();
    const today = [];
    const upcoming = [];
    const completed = [];

    pesertaList.forEach(row => {
        const dateKey = parseTrainingDateKey(row.tanggal);

        if (!dateKey) {
            // Jika tanggal kosong/tidak terbaca, masukkan ke upcoming agar tetap terpantau
            upcoming.push(row);
        } else if (dateKey === todayKey) {
            today.push(row);
        } else if (dateKey > todayKey) {
            upcoming.push(row);
        } else {
            completed.push(row);
        }
    });

    return {
        today,
        upcoming,
        completed,
        all: pesertaList
    };
}

function renderTrainingRowsHtml(pesertaList) {
    if (!Array.isArray(pesertaList) || pesertaList.length === 0) {
        return `
            <tr>
                <td colspan="7" style="text-align:center; padding:16px; color:#666;">
                    Tidak ada jadwal training pada kategori ini.
                </td>
            </tr>
        `;
    }

    return pesertaList.map(row => {
        const isHadir = row.status === "Hadir";
        const rawLink = String(row.linkTraining || "").trim();
        const safeLink = rawLink
            ? (/^https?:\/\//i.test(rawLink) ? rawLink : "https://" + rawLink)
            : "";

        const linkCell = safeLink
            ? `<a href="${safeLink}" target="_blank" rel="noopener noreferrer" style="color:#0b57d0; text-decoration:underline;">Buka Link</a>`
            : `-`;

        const tombolStatus = isHadir
            ? `<button disabled style="background:#16803c; color:#fff; border:none; padding:6px 12px; border-radius:4px; cursor:default;">✔ Hadir</button>`
            : `<button type="button" onclick="konfirmasiHadir('${row.id}', '${row.nama}')" style="background:#e65100; color:#fff; border:none; padding:6px 12px; border-radius:4px; cursor:pointer;">Konfirmasi Hadir</button>`;

        return `
            <tr class="${isHadir ? 'sama' : ''}">
                <td>${row.nama}</td>
                <td>${row.store}</td>
                <td>${row.judul}</td>
                <td>${row.tanggal || "-"}</td>
                <td>${row.pukul}</td>
                <td style="text-align:center;">${linkCell}</td>
                <td style="text-align:center;">${tombolStatus}</td>
            </tr>
        `;
    }).join("");
}

function switchSuperiorTab(encodedSuperior, tabKey) {
    const superior = decodeURIComponent(encodedSuperior);
    superiorActiveTab[superior] = tabKey;

    const filtered = typeof getFilteredTrainingData === "function"
        ? getFilteredTrainingData()
        : trainingGlobal;

    tampilkanTrainingResult(filtered);
}

// Render Tabel Dikelompokkan Berdasarkan Superior & Break Down Waktu
function tampilkanTrainingResult(data) {
    const container = document.getElementById("trainingResult");
    if (!container) return;

    if (!Array.isArray(data) || data.length === 0) {
        container.innerHTML = `<p style="text-align:center; padding:20px;">Tidak ada jadwal training ditemukan.</p>`;
        return;
    }

    const groupedBySuperior = data.reduce((acc, row) => {
        const namaSuperior = String(row.superior || row.atasan || "Tanpa Superior").trim() || "Tanpa Superior";
        if (!acc[namaSuperior]) {
            acc[namaSuperior] = [];
        }
        acc[namaSuperior].push(row);
        return acc;
    }, {});

    let html = "";

    Object.keys(groupedBySuperior).forEach((superior, idx) => {
        const pesertaList = groupedBySuperior[superior];
        const encodedSup = encodeURIComponent(superior);
        const buckets = splitTrainingByTime(pesertaList);

        const activeTab = superiorActiveTab[superior] || "today";
        const rowsToShow = buckets[activeTab] || buckets.today;
        const tbodyId = `tbodySuperior_${idx}`;

        const tabStyle = (key) => {
            const isActive = activeTab === key;
            return `
                padding: 7px 14px;
                border-radius: 6px;
                border: 1px solid ${isActive ? "#111" : "#ddd"};
                background: ${isActive ? "#111" : "#f7f7f7"};
                color: ${isActive ? "#FFD400" : "#222"};
                font-weight: ${isActive ? "700" : "500"};
                font-size: 13px;
                cursor: pointer;
            `;
        };

        html += `
        <div class="superior-group" style="margin-bottom: 25px; border: 1px solid #ddd; border-radius: 8px; overflow: hidden; background: #fff;">
            <div style="background: #FFD400; color: #111; padding: 10px 15px; font-weight: bold; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
                <span>👤 Superior: ${superior} (${pesertaList.length} Peserta)</span>
                <button type="button" onclick="copyReportBySingleSuperior('${encodedSup}')" style="background:#111; color:#FFD400; border:none; padding:5px 12px; border-radius:4px; cursor:pointer; font-size:12px;">
                    📋 Copy Report WA
                </button>
            </div>

            <div style="padding: 10px 15px; background: #fffdf2; border-bottom: 1px solid #eee; display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
                <button type="button" style="${tabStyle("today")}" onclick="switchSuperiorTab('${encodedSup}', 'today')">
                    Training Hari Ini (${buckets.today.length})
                </button>
                <button type="button" style="${tabStyle("upcoming")}" onclick="switchSuperiorTab('${encodedSup}', 'upcoming')">
                    Training yang Akan Datang (${buckets.upcoming.length})
                </button>
                <button type="button" style="${tabStyle("completed")}" onclick="switchSuperiorTab('${encodedSup}', 'completed')">
                    Training yang Sudah Selesai (${buckets.completed.length})
                </button>
                <button type="button" style="${tabStyle("all")}" onclick="switchSuperiorTab('${encodedSup}', 'all')">
                    Semua Training (${buckets.all.length})
                </button>
            </div>

            <div style="overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr>
                            <th>Nama</th>
                            <th>Store</th>
                            <th>Judul Training</th>
                            <th>Tanggal</th>
                            <th>Pukul</th>
                            <th>Link Training</th>
                            <th>Status Kehadiran</th>
                        </tr>
                    </thead>
                    <tbody id="${tbodyId}">
                        ${renderTrainingRowsHtml(rowsToShow)}
                    </tbody>
                </table>
            </div>
        </div>
        `;
    });

    container.innerHTML = html;
}
// 4. Tambah Jadwal Training
function tambahJadwalTraining() {
    const superior = document.getElementById("inputSuperior").value.trim();
    const nama = document.getElementById("inputNama").value.trim();
    const store = document.getElementById("inputStore").value.trim();
    const judul = document.getElementById("inputJudul").value.trim();
    const tanggal = document.getElementById("inputTanggal").value.trim();
    const pukul = document.getElementById("inputPukul").value.trim();
    const linkTraining = document.getElementById("inputLinkTraining").value.trim();

    if (!superior || !nama || !store || !judul || !tanggal || !pukul || !linkTraining) {
        showPopup("Semua kolom jadwal training wajib diisi", "⚠");
        return;
    }

    const newId = "TR-" + Date.now();

    showLoading("Menyimpan jadwal training...");

    fetch(GAS_URL, {
        method: "POST",
        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
            action: "addTraining", // sesuaikan jika action di GAS berbeda
            id: newId,
            superior,
            nama,
            store,
            judul,
            tanggal,
            pukul,
            linkTraining
        })
    })
   .then(res => res.json())
    .then(data => {
        hideLoading();
        if (data.status === "success" || data.success) {
            document.getElementById("inputSuperior").value = "";
            document.getElementById("inputNama").value = "";
            document.getElementById("inputStore").value = "";
            document.getElementById("inputJudul").value = "";
            document.getElementById("inputTanggal").value = "";
            document.getElementById("inputPukul").value = "";
            document.getElementById("inputLinkTraining").value = "";

            closeFormTraining();
            showPopup("Jadwal training berhasil disimpan", "✔");
            if (typeof loadTrainingData === "function") {
                loadTrainingData();
            }
        } else {
            showPopup(data.message || "Gagal menyimpan jadwal training", "⚠");
        }
    })
    .catch(err => {
        hideLoading();
        console.error(err);
        showPopup("Terjadi kesalahan saat menyimpan data", "⚠");
    });
}

// 5. Update Status Kehadiran ke Google Sheet
async function konfirmasiHadir(trainingId, namaPeserta) {
    const ok = await showConfirm(`Konfirmasi kehadiran training untuk <b>${namaPeserta}</b>?`);
    if (!ok) return;

    showLoading("Menyimpan kehadiran...");

    fetch(GAS_URL, {
        method: "POST",
        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
            action: "updateTrainingAttendance",
            id: trainingId,
            status: "Hadir"
        })
    })
    .then(res => res.json())
    .then(result => {
        hideLoading();
        if (result.success) {
            // Update data lokal agar UI langsung berubah tanpa reload penuh
            const item = trainingGlobal.find(x => String(x.id) === String(trainingId));
            if (item) {
                item.status = "Hadir";
            }
            filterTraining(); // Render ulang sesuai filter aktif
            showPopup("Kehadiran berhasil dikonfirmasi", "✔");
        } else {
            showPopup(result.message || "Gagal update status", "❌");
        }
    })
    .catch(err => {
        hideLoading();
        console.error("UPDATE TRAINING ERROR:", err);
        showPopup("Gagal koneksi ke server", "❌");
    });
}
function getSuperiorTabLabel(tabKey) {
    switch (tabKey) {
        case "today":
            return "Training Hari Ini";
        case "upcoming":
            return "Training yang Akan Datang";
        case "completed":
            return "Training yang Sudah Selesai";
        case "all":
        default:
            return "Semua Training";
    }
}

function copyReportBySingleSuperior(encodedSuperior) {
    const targetSuperior = decodeURIComponent(encodedSuperior);

    // Ambil data yang sudah melewati filter search/dropdown superior jika ada
    const baseData = typeof getFilteredTrainingData === "function"
        ? getFilteredTrainingData()
        : (trainingGlobal || []);

    const superiorData = baseData.filter(
        row => (String(row.superior || row.atasan || "Tanpa Superior").trim() || "Tanpa Superior") === targetSuperior
    );

    if (superiorData.length === 0) {
        showPopup("Tidak ada data untuk superior ini", "⚠");
        return;
    }

    // Ambil tab waktu yang sedang aktif di superior ini (default: "today")
    const activeTab = (typeof superiorActiveTab !== "undefined" && superiorActiveTab[targetSuperior])
        ? superiorActiveTab[targetSuperior]
        : "today";

    const buckets = typeof splitTrainingByTime === "function"
        ? splitTrainingByTime(superiorData)
        : { today: superiorData, upcoming: superiorData, completed: superiorData, all: superiorData };

    const data = buckets[activeTab] || buckets.today;
    const filterLabel = getSuperiorTabLabel(activeTab);

    if (data.length === 0) {
        showPopup(`Tidak ada data "${filterLabel}" untuk ${targetSuperior}`, "⚠");
        return;
    }

    const totalPeserta = data.length;
    const totalHadir = data.filter(x => x.status === "Hadir").length;
    const totalBelumHadir = totalPeserta - totalHadir;

    const now = new Date();
    const tanggalCetak = now.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });

    let lines = [];
    lines.push("*LAPORAN ATTENDANCE TRAINING*");
    lines.push(`Tanggal: ${tanggalCetak}`);
    lines.push(`Superior: *${targetSuperior}*`);
    lines.push(`Filter Waktu: *${filterLabel}*`);
    lines.push(`Ringkasan: *${totalHadir}* Hadir | *${totalBelumHadir}* Belum Hadir (Total: ${totalPeserta})`);
    lines.push("----------------------------------------");

    data.forEach((item, idx) => {
        const isHadir = item.status === "Hadir";
        const badgeStatus = isHadir ? "✅ Hadir" : "⏳ Belum Hadir";
        const tgl = item.tanggal ? ` | Tgl: ${item.tanggal}` : "";
        const pukul = item.pukul ? ` (${item.pukul})` : "";
        const link = item.linkTraining ? `\n   Link: ${item.linkTraining}` : "";

        lines.push(
            `${idx + 1}. *${item.nama}* - ${item.store}\n` +
            `   Judul: ${item.judul}${tgl}${pukul}\n` +
            `   Status: ${badgeStatus}${link}`
        );
    });

    const reportText = lines.join("\n");

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(reportText)
            .then(() => showPopup(`Report ${targetSuperior} (${filterLabel}) berhasil di-copy`, "📋"))
            .catch(() => fallbackCopyText(reportText));
    } else {
        fallbackCopyText(reportText);
    }
}

/* =====================================================
   STOCK BALANCE MODULE
===================================================== */



function generateData(){
   showLoading("Generate Stock...");


    const sistemFile =
    document
    .getElementById("sistemFile")
    .files[0];



    const fisikFiles =
    document
    .getElementById("fisikFile")
    .files;





    if(!sistemFile || fisikFiles.length===0){

    hideLoading();

    showPopup(
    "Upload Export Shelf dan Scan Fisik terlebih dahulu",
    "⚠"
    );

    return;

}






    let proses=[];



    proses.push(
        readTXT(sistemFile)
    );





    for(let i=0;i<fisikFiles.length;i++){


        proses.push(
            readTXT(fisikFiles[i])
        );


    }





    Promise.all(proses)
       .then(files=>{

    hideLoading();



        const sistem =
        parseSistem(files[0]);



        let fisik={};





        for(let i=1;i<files.length;i++){


            let scan =
            parseFisik(files[i]);



            Object.keys(scan)
            .forEach(sku=>{


                if(!fisik[sku]){


                    fisik[sku]=0;


                }



                fisik[sku]+=scan[sku];



            });



        }






hasilGlobal =
prosesStock(
    fisik,
    sistem
);





        tampilkanSummary(
    hasilGlobal
);


tampilkanHasil(
    hasilGlobal
);




    })

    .catch(err=>{
       hideLoading();


        console.error(err);


        showPopup("Gagal membaca file","❌");


    });



}



function readTXT(file){



    return new Promise(
    (resolve,reject)=>{



        let reader =
        new FileReader();




        reader.onload =
        e=>{


            resolve(
                e.target.result
            );


        };




        reader.onerror =
        reject;



        reader.readAsText(file);



    });



}









function parseFisik(text){



    let data={};



    let rows =
    text.split(/\r?\n/);





    rows.forEach(row=>{



        let col =
        row.split(",");




        if(col.length>=3){



            let sku =
            col[1]
            .trim();



            let qty =
            Number(
            col[2]
            ) || 0;





            if(sku){



                if(!data[sku]){


                    data[sku]=0;


                }



                data[sku]+=qty;



            }


        }



    });




    return data;



}









function parseSistem(text){



    let data={};



    let rows =
    text.split(/\r?\n/);





    rows.forEach(row=>{



        let col =
        row.split(",");





        if(col.length>=9){



            let sku =
            col[0]
            .trim();




            if(sku){



                data[sku]={



                    rack:
                    col[1]
                    .trim(),



                    price:
                    col[2]
                    .trim(),



                    system:
                    Number(col[3])
                    ||0,



                    desc:
                    col[8]
                    .trim()



                };



            }




        }




    });




    return data;



}









function prosesStock(fisik,sistem){



    let hasil=[];





    Object.keys(fisik)

    .forEach(sku=>{



        let row={};



        if(sistem[sku]){



            let sys =
            sistem[sku]
            .system;



            let fis =
            fisik[sku];



            let sel = 
    fis - sys;

let status = 
    "Tally";

if(sel < 0){

    status = "Short";

}
else if(sel > 0){

    status = "Extra";

}







            row={


                sku:sku,

                rack:
                sistem[sku].rack,

                desc:
                sistem[sku].desc,

                system:sys,

                fisik:fis,

                selisih:sel,

                status:status


            };



        }

        else{



            row={


                sku:sku,

                rack:"-",


                desc:
                "SKU Tidak Ada Di Export Shelf",


                system:0,


                fisik:fisik[sku],


                selisih:
                -fisik[sku],


                status:
                "Not In System"



            };


        }






        hasil.push(row);




    });








    hasil.sort(
    (a,b)=>{



        if(a.rack==="-")


        return 1;




        if(b.rack==="-")


        return -1;





        return a.rack.localeCompare(
            b.rack,
            undefined,
            {
                numeric:true
            }
        );



    });



    return hasil;



}
/* =====================================================
   STOCK RESULT DISPLAY
===================================================== */


function tampilkanSummary(data){


    let total =
    data.length;


    let tally=0;
    let short=0;
    let extra=0;



    data.forEach(row=>{


        if(row.status==="Tally"){

            tally++;

        }


        if(row.status==="Short"){

            short++;

        }


        if(row.status==="Extra"){

            extra++;

        }



    });


    let html=`


    <div class="summary">


        <div class="card total">

            <h3>${total}</h3>

            <p>Total SKU</p>

        </div>




        <div class="card tally">

            <h3>${tally}</h3>

            <p>Tally</p>

        </div>





        <div class="card short">

            <h3>${short}</h3>

            <p>Short</p>

        </div>





        <div class="card extra">

            <h3>${extra}</h3>

            <p>Extra</p>

        </div>



    </div>



    `;



    document
    .getElementById("summary")
    .innerHTML=html;



}









function tampilkanHasil(data){


    let html=`


    <table>


    <thead>

    <tr>

        <th>SKU</th>

        <th>Rack</th>

        <th>Description</th>

        <th>System</th>

        <th>Fisik</th>

        <th>Selisih</th>

        <th>Status</th>


    </tr>


    </thead>



    <tbody>


    `;






    data.forEach(row=>{



        let cls="sama";



        if(row.status==="Short"){


            cls="minus";


        }


        else if(row.status==="Extra"){


            cls="plus";


        }


        else if(row.status==="Not In System"){


            cls="notSystem";


        }





        html+=`


        <tr class="${cls}">


            <td>${row.sku}</td>


            <td>${row.rack}</td>


            <td>${row.desc}</td>


            <td>${row.system}</td>


            <td>${row.fisik}</td>


            <td>${row.selisih}</td>


            <td>${row.status}</td>



        </tr>


        `;



    });





    html+=`


    </tbody>


    </table>


    `;




    document
    .getElementById("hasil")
    .innerHTML=html;



}

/* =====================================================
   SEARCH & FILTER
===================================================== */


function filterTabel(){



    const keyword =

    document
    .getElementById("search")
    .value
    .toLowerCase();




    const filter =

    document
    .getElementById("filter")
    .value;

   let data =
      hasilGlobal.filter(row=>{

        let cocokSearch =



        row.sku
        .toLowerCase()
        .includes(keyword)



        ||



        row.desc
        .toLowerCase()
        .includes(keyword);







        let cocokFilter=true;





        if(filter==="plus"){


            cocokFilter =
            row.status==="Extra";


        }



        if(filter==="minus"){


            cocokFilter =
            row.status==="Short";


        }



        if(filter==="sama"){


            cocokFilter =
            row.status==="Tally";


        }





        return cocokSearch && cocokFilter;



    });






    tampilkanHasil(data);



}









/* =====================================================
   DOWNLOAD EXCEL STOCK
===================================================== */


function downloadExcel(){

    if(hasilGlobal.length===0){

        showPopup(
            "Belum ada data hasil",
            "⚠"
        );

        return;

    }


    showLoading("Creating Excel...");


    let exportData = hasilGlobal.map(row=>({

        SKU: row.sku,

        Rack_Number: row.rack,

        Description: row.desc,

        Qty_System: row.system,

        Qty_Fisik: row.fisik,

        Selisih: row.selisih,

        Status: row.status

    }));


    let ws =
    XLSX.utils.json_to_sheet(exportData);


    ws["!cols"]=[

        {wch:15},
        {wch:15},
        {wch:40},
        {wch:12},
        {wch:12},
        {wch:12},
        {wch:15}

    ];


    let wb =
    XLSX.utils.book_new();


    XLSX.utils.book_append_sheet(
        wb,
        ws,
        "Stock Balance"
    );


    let date=new Date();


    let filename =
    "StockBalance_" +
    date.getFullYear()+"-"+

    String(date.getMonth()+1)
    .padStart(2,"0")+"-"+

    String(date.getDate())
    .padStart(2,"0")+

    ".xlsx";


    XLSX.writeFile(
        wb,
        filename
    );


    hideLoading();

}
/* =====================================================
   ITEMIZE MODULE
===================================================== */



function generateItemize(){

    console.log("=== GENERATE ITEMIZE ===");

    showLoading("Generate Itemize...");

    const masterFile =
        document.getElementById("itemizeMasterFile").files[0];

    let scanFiles = Array.from(
        document.getElementById("itemizeScanFile").files
    );

    // Validasi Master
    if(!masterFile){

        hideLoading();

        showPopup(
            "Upload Master TXT terlebih dahulu",
            "⚠"
        );

        return;
    }

    // Hilangkan master jika ikut terpilih sebagai scan
   scanFiles =
    scanFiles.filter(
        file=>file!==masterFile
    );

    // Validasi Scan
    if(scanFiles.length===0){

        hideLoading();

        showPopup(
            "File Scan TXT tidak ditemukan",
            "⚠"
        );

        return;
    }

    // Siapkan Promise baca file
    const files = [readTXT(masterFile)];

    scanFiles.forEach(file=>{
        files.push(readTXT(file));
    });

    Promise.all(files)

    .then(data=>{

        console.log("SEMUA FILE BERHASIL DIBACA");

        const master =
            parseItemizeMaster(data[0]);

        console.log(
            "MASTER SKU :",
            Object.keys(master).length
        );

        let scan = {};

        // Gabungkan semua file scan
        for(let i=1;i<data.length;i++){

            const result =
                parseItemizeScan(data[i]);

            if(Object.keys(result).length===0){
                continue;
            }

            Object.keys(result).forEach(sku=>{

                if(!scan[sku]){
                    scan[sku]=[];
                }

                result[sku].forEach(rack=>{

                    if(!scan[sku].includes(rack)){
                        scan[sku].push(rack);
                    }

                });

            });

        }

        console.log(
            "SCAN SKU :",
            Object.keys(scan).length
        );
       
       const hasilBaru = prosesItemize(master, scan);
       
       itemizeGlobal = mergeItemize(itemizeGlobal, hasilBaru);
       
       isItemizeChanged = true;
       
       updateSaveStatus(true);
       
       const btnSave =
document.getElementById("btnSave");

if(btnSave){
    btnSave.disabled=false;
}

        tampilkanItemizeSummary(itemizeGlobal);

        tampilkanItemizeResult(itemizeGlobal);

        hideLoading();

        console.log("GENERATE ITEMIZE SELESAI");

    })

    .catch(err=>{

        hideLoading();

        console.error("ERROR GENERATE :", err);

        showPopup(
            "Gagal proses Itemize",
            "❌"
        );

    });

}

function normalizeSKU(value){

    return String(value ?? "")
        // hapus karakter tersembunyi
        .replace(/[\u200B-\u200D\uFEFF]/g, "")

        // hapus tanda kutip di awal / akhir
        .replace(/^["']+|["']+$/g, "")

        // hapus seluruh whitespace
        .replace(/\s+/g, "")

        // hapus BOM jika ada
        .replace(/^\uFEFF/, "")

        // samakan huruf
        .trim()
        .toUpperCase();

}

function parseItemizeMaster(text){

    let master={};

    let rows =
        text.split(/\r?\n/);

    rows.forEach(row=>{

        let col =
            row.split(",");

        if(col.length>=9){

            // NORMALISASI SKU
            let sku =
                normalizeSKU(col[0]);

            let rack =
                String(col[1] ?? "")
                .trim()
                .toUpperCase();

            let qtySystem =
                Number(
                    String(col[3] ?? "")
                    .replace(/,/g,"")
                    .trim()
                ) || 0;

            // skip SKU kosong / qty system 0
            if(
                !sku ||
                qtySystem<=0
            ){
                return;
            }

            master[sku]={

                sku:sku,

                rack:rack,

                system:qtySystem,

                desc:
                    String(col[8] ?? "")
                    .trim()

            };

        }

    });

    return master;

}
function loadMasterFile(){

    const masterFile =
        document.getElementById("itemizeMasterFile").files[0];

    if(!masterFile){

        showPopup("Upload Master TXT terlebih dahulu","⚠");

        return Promise.reject();

    }

    return readTXT(masterFile)

        .then(text=>{

            masterGlobal =
                parseItemizeMaster(text);

            console.log(
                "MASTER LOADED :",
                Object.keys(masterGlobal).length,
                "SKU"
            );

        });

}

function parseItemizeScan(txt){
    let scan={};

    txt.split(/\r?\n/).forEach(line=>{
        let col=line.split(",");

        if(col.length < 3) return;

        let rack = String(col[1] || "").trim();
        let sku = normalizeSKU(col[2]);

        if(!sku) return;

        if(!scan[sku]){
            scan[sku]=[];
        }

        scan[sku].push(rack);
    });

    return scan;
}
function prosesItemize(master, scan){

    let hasil = [];

    Object.keys(master).forEach(originalSku => {

        let item = master[originalSku];
       
       let sku =
          normalizeSKU(item.sku);
       
       let system =
          Number(
        item.system ??
        item.qtySystem ??
        item.qty_system ??
        0) || 0;

        let rackArea = "-";
        let display = "-";
        let remark = "Unscan";

        // Cari SKU pada hasil scan
        let scannedRacks =
            scan[sku];

        if(
            scannedRacks &&
            scannedRacks.length > 0
        ){

            remark = "Scanned";

            // Buang rack kosong
            scannedRacks =
                scannedRacks.filter(Boolean);

            // Ambil rack yang unik
            let uniqueRacks =
                [...new Set(scannedRacks)];

            rackArea =
                uniqueRacks.join(", ");

            // Lebih dari satu rack berbeda
            if(uniqueRacks.length > 1){

                display =
                    "Double Display";

            }

            // Hanya satu rack
            else if(uniqueRacks.length === 1){

                let scannedRack =
                    String(uniqueRacks[0])
                    .trim()
                    .toUpperCase();

                let masterRack =
                    String(item.rack ?? "")
                    .trim()
                    .toUpperCase();

                // Rack sama dengan master
                if(
                    scannedRack === masterRack
                ){

                    display =
                        "Single Display";

                }

                // Rack berbeda dengan master
                else{

                    display =
                        "Rack Not Updated";

                }

            }

        }

        hasil.push({ 
           sku: sku,
           rack: item.rack,
           desc: item.desc,
           system: system,
           rackArea: rackArea,
           display: display,
           remark: remark
        });
    });
   return hasil;

}

function mergeItemize(oldData,newData){

    const database={};


    // simpan data lama dulu
    oldData.forEach(item=>{

        database[item.sku]={
            ...item
        };

    });


    // update dengan master terbaru
    newData.forEach(item=>{

        database[item.sku]={
            ...database[item.sku],
            ...item
        };

    });

    // Data hasil generate terbaru menjadi dasar
    newData.forEach(item=>{

        database[item.sku]={...item};

    });

    // Pertahankan rackArea hasil scan lama
    oldData.forEach(old=>{

        if(
            old.remark!=="Scanned" ||
            !database[old.sku]
        ){
            return;
        }

        const rackSet=new Set();

        if(old.rackArea && old.rackArea!=="-"){
            old.rackArea
                .split(",")
                .forEach(r=>rackSet.add(r.trim()));
        }

        if(
            database[old.sku].rackArea &&
            database[old.sku].rackArea!=="-"
        ){
            database[old.sku]
                .rackArea
                .split(",")
                .forEach(r=>rackSet.add(r.trim()));
        }

        database[old.sku].rackArea =
            rackSet.size
            ? [...rackSet].join(", ")
            : "-";

        if(rackSet.size){

            database[old.sku].remark="Scanned";

            if(rackSet.size>1){

                database[old.sku].display="Double Display";

            }else{

                const area=[...rackSet][0];

                database[old.sku].display =
                    area===database[old.sku].rack
                    ? "Single Display"
                    : "Rack Not Updated";
            }

        }

    });

    return Object.values(database)
        .sort((a,b)=>
            a.rack.localeCompare(
                b.rack,
                undefined,
                {numeric:true}
            )
        );

}
function tampilkanItemizeSummary(data){

let total=data.length;

let scanned=0;
let unscan=0;
let doubleDisplay=0;
let wrongArea=0;


data.forEach(row=>{

    if(row.remark==="Scanned")
        scanned++;


    if(row.remark==="Unscan")
        unscan++;


    if(row.display==="Double Display")
        doubleDisplay++;


    if(row.display==="Rack Not Updated")
        wrongArea++;

});


const percentage =
total
?
((scanned/total)*100).toFixed(2)
:
0;



let html = `

<div class="summary">


    <div class="card total"
         data-filter="all"
         onclick="filterItemize('all')">

        <h3>${total}</h3>

        <p>Total SKU</p>

    </div>



    <div class="card tally"
         data-filter="scanned"
         onclick="filterItemize('scanned')">

        <h3>${scanned}</h3>

        <p>Scanned</p>

    </div>




    <div class="card short"
         data-filter="unscan"
         onclick="filterItemize('unscan')">

        <h3>${unscan}</h3>

        <p>Unscan</p>

    </div>





    <div class="card extra"
         data-filter="wrong"
         onclick="filterItemize('wrong')">

        <h3>${wrongArea}</h3>

        <p>Rack Not Updated</p>

    </div>





    <div class="card"
         data-filter="double"
         onclick="filterItemize('double')">

        <h3>${doubleDisplay}</h3>

        <p>Double Display</p>

    </div>



    <div class="card">

        <h3>${percentage}%</h3>

        <p>Progress</p>

    </div>


</div>

`;



document
.getElementById("itemizeSummary")
.innerHTML = html;


}

/* =====================================================
   ITEMIZE RESULT TABLE
===================================================== */

function filterItemize(type){

    currentFilter = type;

    applyItemizeFilter();

    updateFilterCard();

}


function searchItemize(keyword){

    currentKeyword =
    keyword.toLowerCase();

    applyItemizeFilter();

}


function applyItemizeFilter(){

    let data=[...itemizeGlobal];


    if(currentFilter==="all"){

        data=[...itemizeGlobal];

    }


    if(currentFilter==="scanned"){

        data=data.filter(
        x=>x.remark==="Scanned"
        );

    }

    if(currentFilter==="unscan"){

        data=data.filter(
        x=>x.remark==="Unscan"
        );

    }


    if(currentFilter==="double"){

        data=data.filter(
        x=>x.display==="Double Display"
        );

    }


    if(currentFilter==="wrong"){

        data=data.filter(
        x=>x.display==="Rack Not Updated"
        );

    }



    if(currentKeyword){

        data=data.filter(row=>

        row.sku
        .toLowerCase()
        .includes(currentKeyword)

        ||

        (row.desc || "")
.toLowerCase()
.includes(currentKeyword)

        ||

       (row.rack || "")
.toLowerCase()
        .includes(currentKeyword)

        );

    }



    updateCounter(data.length);

    tampilkanItemizeResult(data);

}



function tampilkanItemizeResult(data){

    let html = `


<table>


<thead>

<tr>

<th>SKU</th>

<th>Rack Number</th>

<th>Qty System</th>

<th>Description</th>

<th>Rack Area</th>

<th>Display</th>

<th>Remark</th>


</tr>

</thead>


<tbody>


`;




data.forEach(row=>{



    let cls="sama";



    if(row.remark==="Unscan"){


        cls="minus";


    }


    else if(row.display==="Double Display"){


        cls="plus";


    }


    else if(row.display==="Rack Not Updated"){


        cls="wrongArea";


    }






html += `

<tr class="${cls}">

<td class="copySku"
onclick="copyText('${row.sku}')">
${row.sku}
</td>

<td class="copyRack"
onclick="copyText('${row.rack}')">
${row.rack}
</td>

<td>${row.system}</td>

<td>${row.desc}</td>

<td class="copyRack"
onclick="copyText('${row.rackArea}')">
${row.rackArea}
</td>

<td>${row.display}</td>

<td>${row.remark}</td>

</tr>

`;

});




html+=`


</tbody>


</table>


`;





document
.getElementById("itemizeResult")
.innerHTML=html;



}

function updateFilterCard(){

    document
    .querySelectorAll(".summary .card")
    .forEach(card=>card.classList.remove("active"));

    const card =
    document.querySelector(`[data-filter="${currentFilter}"]`);

    if(card){

        card.classList.add("active");

    }

}

function updateCounter(total){

    document
    .getElementById("itemizeCounter")
    .innerHTML=

    `Showing <b>${total}</b> of <b>${itemizeGlobal.length}</b> SKU`;

}

function copyText(text){

    if(!text || text === "-") return;

    navigator.clipboard.writeText(text)
    .then(()=>{
        showPopup("Copied: " + text,"📋");
    })
    .catch(()=>{
        showPopup("Gagal copy","❌");
    });

}


/* =====================================================
   DOWNLOAD ITEMIZE EXCEL
===================================================== */



function downloadItemizeExcel(){



    if(itemizeGlobal.length===0){
       
       showPopup("Belum ada data Itemize","⚠");


        return;


    }






let exportData =

itemizeGlobal.map(row=>({

    SKU:row.sku,

    Rack_Number:row.rack,

    Qty_System:row.system,

    Description:row.desc,

    Rack_Area:row.rackArea,

    Display:row.display,

    Remark:row.remark

}));

let ws =

XLSX.utils
.json_to_sheet(exportData);






ws["!cols"]=[

{wch:15},
{wch:15},
{wch:12},
{wch:40},
{wch:25},
{wch:20},
{wch:15}

];

let wb =

XLSX.utils
.book_new();






XLSX.utils
.book_append_sheet(

wb,

ws,

"Itemize"


);







let now=new Date();





let filename =

"Itemize_"+

now.getFullYear()+"-"+

String(now.getMonth()+1)
.padStart(2,"0")+"-"+

String(now.getDate())
.padStart(2,"0")+

".xlsx";







XLSX.writeFile(

wb,

filename

);



}


/* =====================================================
   SAVE ITEMIZE TO GOOGLE SHEET
===================================================== */

function saveItemize(){

const storeCode =
localStorage.getItem("storeCode");


const data = itemizeGlobal;


const btnSave =
document.getElementById("btnSave");


if(!storeCode){

showPopup(
"Session login hilang",
"❌"
);

return;

}


if(btnSave){
    btnSave.disabled = true;
}


showLoading("Saving...");


fetch(GAS_URL,{
    method:"POST",

    headers:{
        "Content-Type":"text/plain;charset=utf-8"
    },

    body:JSON.stringify({

        action:"saveItemizeBatch",

        storeCode:storeCode,

        data:data

    })

})


.then(res=>res.text())


.then(text=>{

hideLoading();


console.log("SERVER:",text);


const result =
JSON.parse(text);


if(result.success){

    isItemizeChanged=false;


    if(btnSave){
        btnSave.disabled=true;
    }


    updateSaveStatus(false);

}


showPopup(
result.message,
"✔"
);


})


.catch(err=>{


hideLoading();


console.error(err);


if(btnSave){
    btnSave.disabled=false;
}


showPopup(
"Gagal koneksi ke server",
"❌"
);


});


}

/* =====================================================
   LOAD ITEMIZE AFTER LOGIN
===================================================== */
/* =====================================================
   LOAD ITEMIZE AFTER LOGIN
===================================================== */

function loadItemize(){

    const storeCode =
        localStorage.getItem("storeCode");

    if(!storeCode){
        console.log("STORE CODE TIDAK ADA");
        return;
    }

    const url =
        GAS_URL +
        "?action=loadItemize&storeCode=" +
        encodeURIComponent(storeCode);

    console.log("LOAD ITEMIZE URL:", url);

    fetch(url)

    .then(res => {

        console.log(
            "LOAD ITEMIZE STATUS:",
            res.status
        );

        if(!res.ok){
            throw new Error(
                "Server error: " + res.status
            );
        }

        return res.json();

    })

    .then(result => {

        console.log(
            "LOAD DARI SHEET:",
            result
        );

        if(!result.success){

            console.log(
                "LOAD ITEMIZE GAGAL:",
                result.message
            );

            return;
        }

        itemizeGlobal =
            (result.data || []).map(item => {

                const sku =
                    normalizeSKU(
                        item.sku
                    );

                const rack =
                    String(
                        item.rack ??
                        item.rackNumber ??
                        item.rack_number ??
                        ""
                    )
                    .trim()
                    .toUpperCase();

                const system =
                    Number(
                        item.system ??
                        item.qtySystem ??
                        item.qty_system ??
                        item.systemQty ??
                        item.qty_system_qty ??
                        0
                    ) || 0;

                const desc =
                    String(
                        item.desc ??
                        item.description ??
                        ""
                    )
                    .trim();

                const rackArea =
                    item.rackArea &&
                    String(item.rackArea).trim() !== ""
                        ? String(item.rackArea).trim()
                        : "-";

                let display = "-";
                let remark = "Unscan";

                if(rackArea !== "-"){

                    const rackList =
                        rackArea
                            .split(",")
                            .map(r =>
                                r.trim().toUpperCase()
                            )
                            .filter(Boolean);

                    if(rackList.length > 0){

                        remark = "Scanned";

                        if(rackList.length > 1){

                            display =
                                "Double Display";

                        }else{

                            display =
                                rackList[0] === rack
                                    ? "Single Display"
                                    : "Rack Not Updated";

                        }

                    }

                }

                return {
                    ...item,
                    sku: sku,
                    rack: rack,
                    system: system,
                    desc: desc,
                    rackArea: rackArea,
                    display: display,
                    remark: remark
                };

            });

        console.log(
            "ITEMIZE GLOBAL:",
            itemizeGlobal
        );

        tampilkanItemizeSummary(
            itemizeGlobal
        );

        tampilkanItemizeResult(
            itemizeGlobal
        );

        updateSaveStatus(false);

        const btnSave =
            document.getElementById("btnSave");

        if(btnSave){
            btnSave.disabled = true;
        }

    })

    .catch(err => {

        console.error(
            "LOAD ITEMIZE ERROR:",
            err
        );

    });

}

/* =====================================================
   DELETE ITEMIZE DATABASE
===================================================== */



async function deleteItemizeData(){

    const ok = await showConfirm(
        "Yakin ingin menghapus semua data Itemize?"
    );

    if(!ok) return;


    const storeCode =
    localStorage.getItem("storeCode");

   showLoading("Deleting...");
   
    fetch(GAS_URL,{

        method:"POST",

        headers:{
            "Content-Type":"text/plain;charset=utf-8"
        },


        body:JSON.stringify({

            action:"deleteItemize",

            storeCode:storeCode

        })


    })

    .then(res=>res.text())

    .then(text=>{
       hideLoading();


        console.log(text);


        const result =
        JSON.parse(text);



        if(result.success){


            itemizeGlobal = [];
           
           isItemizeChanged = false;
           
           updateSaveStatus(false);
           
          const btnSave =
document.getElementById("btnSave");

if(btnSave){
    btnSave.disabled=true;
}
           
           tampilkanItemizeSummary(itemizeGlobal);
           
           tampilkanItemizeResult(itemizeGlobal);
        
        }


        showPopup(result.message,"✔");



    })

    .catch(err=>{
       hideLoading();


        console.error(err);

        showPopup("Delete gagal koneksi","❌");


    });


}
window.addEventListener("beforeunload",function(e){

    if(isItemizeChanged){

        e.preventDefault();

        e.returnValue="";

    }

});

function updateSaveStatus(changed){

    const status =
    document.getElementById("saveStatus");

    if(!status) return;

    if(changed){

    status.innerHTML =
    "🟡 Terdapat perubahan baru, belum disimpan.";

    status.style.background="#fff8e1";
    status.style.color="#e65100";

}
   else{

    status.innerHTML =
    "🟢 Semua perubahan sudah tersimpan.";

    status.style.background="#FFD400";
    status.style.color="#111";
   }

}
let popupTimer;

function showPopup(text, icon){

    const overlay =
        document.getElementById("popupOverlay");

    const popupText =
        document.getElementById("popupText");

    const popupIcon =
        document.getElementById("popupIcon");

    if(!overlay || !popupText || !popupIcon){
        console.error("Popup element tidak ditemukan");
        return;
    }

    clearTimeout(popupTimer);

    popupText.innerHTML = text;
    popupIcon.innerHTML = icon;

    overlay.classList.add("show");

    popupTimer = setTimeout(() => {

        overlay.classList.remove("show");

    }, 2000);

}
function showConfirm(message){

    return new Promise(resolve=>{

        const overlay =
        document.getElementById("confirmOverlay");

        document.getElementById("confirmText").innerHTML =
        message;

        overlay.classList.add("show");

        document.getElementById("btnCancelConfirm").onclick=()=>{

            overlay.classList.remove("show");

            resolve(false);

        };

        document.getElementById("btnOkConfirm").onclick=()=>{

            overlay.classList.remove("show");

            resolve(true);

        };

    });

}

function showLoading(text="Loading..."){

    const overlay =
    document.getElementById("loadingOverlay");

    const txt =
    document.getElementById("loadingText");


    if(!overlay || !txt) return;


    txt.innerHTML=text;

    overlay.classList.add("show");

}

function hideLoading(){

    document
        .getElementById("loadingOverlay")
        .classList
        .remove("show");

}

// =====================================================
// SALES CHECK MODULE
// =====================================================

let salesGlobal = [];


// =====================================================
// BULAN
// =====================================================

const salesMonths = [

    {
        value: "1",
        name: "Januari"
    },

    {
        value: "2",
        name: "Februari"
    },

    {
        value: "3",
        name: "Maret"
    },

    {
        value: "4",
        name: "April"
    },

    {
        value: "5",
        name: "Mei"
    },

    {
        value: "6",
        name: "Juni"
    },

    {
        value: "7",
        name: "Juli"
    },

    {
        value: "8",
        name: "Agustus"
    },

    {
        value: "9",
        name: "September"
    },

    {
        value: "10",
        name: "Oktober"
    },

    {
        value: "11",
        name: "November"
    },

    {
        value: "12",
        name: "Desember"
    }

];


// =====================================================
// PILIH TAHUN
// =====================================================

function loadSalesMonths(){

    const year =
        document
        .getElementById("salesYear")
        .value;

    const monthBox =
        document
        .getElementById("salesMonthBox");

    const monthSelect =
        document
        .getElementById("salesMonth");

    if(!year){

        monthBox.style.display = "none";

        return;

    }

    monthSelect.innerHTML = `
        <option value="">
            Pilih Bulan
        </option>
    `;

    salesMonths.forEach(month=>{

        monthSelect.innerHTML += `

            <option value="${month.value}">
                ${month.name}
            </option>

        `;

    });

    monthBox.style.display = "block";

    document
        .getElementById("salesStoreBox")
        .style.display = "none";

    document
        .getElementById("salesSummary")
        .style.display = "none";

    document
        .getElementById("salesFilterBox")
        .style.display = "none";

    document
        .getElementById("salesTableBox")
        .style.display = "none";

}


// =====================================================
// LOAD STORE
// =====================================================

function loadSalesStores(){

    const year =
        document
        .getElementById("salesYear")
        .value;

    const month =
        document
        .getElementById("salesMonth")
        .value;

    const storeBox =
        document
        .getElementById("salesStoreBox");

    const storeSelect =
        document
        .getElementById("salesStore");

    if(!year || !month){

        storeBox.style.display = "none";

        return;

    }

    showLoading(
        "Loading Store..."
    );

    fetch(
        GAS_URL +
        "?action=getSalesStores" +
        "&year=" +
        encodeURIComponent(year) +
        "&month=" +
        encodeURIComponent(month)
    )

    .then(res=>res.json())

    .then(result=>{

        hideLoading();

        if(!result.success){

            showPopup(
                result.message ||
                "Gagal mengambil Store",
                "❌"
            );

            return;
        }

        storeSelect.innerHTML = `

            <option value="">
                Pilih Store
            </option>

        `;

        result.stores.forEach(store=>{

           storeSelect.innerHTML += `

    <option value="${store.code}">
        ${store.code}
    </option>

`;
        });

        storeBox.style.display = "block";

        document
            .getElementById("salesSummary")
            .style.display = "none";

        document
            .getElementById("salesFilterBox")
            .style.display = "none";

        document
            .getElementById("salesTableBox")
            .style.display = "none";

    })

    .catch(err=>{

        hideLoading();

        console.error(
            "SALES STORE ERROR:",
            err
        );

        showPopup(
            "Gagal koneksi ke server",
            "❌"
        );

    });

}


// =====================================================
// LOAD SALES DATA
// =====================================================

function loadSalesData(){

    const year =
        document
        .getElementById("salesYear")
        .value;

    const month =
        document
        .getElementById("salesMonth")
        .value;

    const store =
        document
        .getElementById("salesStore")
        .value;


    if(!year || !month || !store){

        return;

    }


    showLoading(
        "Loading Sales..."
    );


    fetch(
        GAS_URL +
        "?action=getSalesData" +
        "&year=" +
        encodeURIComponent(year) +
        "&month=" +
        encodeURIComponent(month) +
        "&store=" +
        encodeURIComponent(store)
    )


    .then(res => res.json())


    .then(result => {

        hideLoading();


        // =============================================
        // CEK RESPONSE
        // =============================================

        if(!result.success){

            showPopup(
                result.message ||
                "Data Sales tidak ditemukan",
                "❌"
            );

            return;

        }


        // =============================================
        // SIMPAN DATA SALES TAHUN INI
        // =============================================

        salesGlobal =
            result.data || [];


        // =============================================
        // SIMPAN SALES TAHUN LALU
        // =============================================

        window.salesPreviousYear =
            Number(
                result.previousYearSales
            ) || 0;


        // =============================================
        // TAMPILKAN SUMMARY
        // =============================================

        tampilkanSalesSummary(
            salesGlobal,
            window.salesPreviousYear
        );


        // =============================================
        // TAMPILKAN TABLE
        // =============================================

        tampilkanSalesResult(
            salesGlobal
        );


        // =============================================
        // TAMPILKAN CHART
        // =============================================

        tampilkanSalesChart(
            salesGlobal
        );


        // =============================================
        // TAMPILKAN CONTAINER
        // =============================================

        document
            .getElementById("salesSummary")
            .style.display = "block";


        document
            .getElementById("salesFilterBox")
            .style.display = "block";


        document
            .getElementById("salesTableBox")
            .style.display = "block";


        document
            .getElementById("salesChartBox")
            .style.display = "block";


    })


    .catch(err => {

        hideLoading();


        console.error(
            "SALES DATA ERROR:",
            err
        );


        showPopup(
            "Gagal koneksi ke server",
            "❌"
        );

    });

}

// =====================================================
// FORMAT RUPIAH
// =====================================================

function formatRupiah(value){

    const number =
        Number(value) || 0;

    return new Intl.NumberFormat(
        "id-ID",
        {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        }
    ).format(number);

}


// =====================================================
// FORMAT ANGKA
// =====================================================

function formatNumber(value){

    return new Intl.NumberFormat(
        "id-ID",
        {
            maximumFractionDigits: 2
        }
    ).format(
        Number(value) || 0
    );

}


// =====================================================
// SALES SUMMARY
// =====================================================

function tampilkanSalesSummary(
    data,
    previousYearSales = 0
){

    let totalSales = 0;

    let totalTarget = 0;

    let totalTransaction = 0;

    let totalQtySold = 0;


    data.forEach(row => {

        totalSales +=
            Number(row.sales) || 0;


        totalTarget +=
            Number(row.target) || 0;


        totalTransaction +=
            Number(row.transaction) || 0;


        totalQtySold +=
            Number(row.qtySold) || 0;

    });


    // =================================================
    // UPT
    // =================================================

    const totalUPT =
        totalTransaction > 0
        ? totalQtySold / totalTransaction
        : 0;


    // =================================================
    // ATV
    // =================================================

    const ATV =
        totalTransaction > 0
        ? totalSales / totalTransaction
        : 0;


    // =================================================
    // ACHIEVEMENT LEVEL 1
    // =================================================

    const achievement =
        totalTarget > 0
        ? (totalSales / totalTarget) * 100
        : 0;


    // =================================================
    // SSSG
    //
    // SALES TAHUN INI VS SALES TAHUN LALU
    // =================================================

    let sssg = 0;

    let sssgText = "N/A";


    if(previousYearSales > 0){

        sssg =
            (
                (
                    totalSales -
                    previousYearSales
                )
                /
                previousYearSales
            )
            * 100;


        sssgText =
            (
                sssg >= 0
                ? "+"
                : ""
            )
            +
            sssg.toFixed(2)
            +
            "%";

    }


    // =================================================
    // DISPLAY TOTAL SALES
    // =================================================

    document
        .getElementById("salesTotal")
        .innerHTML =
        formatRupiah(totalSales);


    // =================================================
    // DISPLAY ACHIEVEMENT
    // =================================================

    document
        .getElementById("salesAchievement")
        .innerHTML =
        achievement.toFixed(2) + "%";


    // =================================================
    // DISPLAY SSSG
    // =================================================

    const sssgElement =
        document.getElementById(
            "salesSSSG"
        );


    if(sssgElement){

        sssgElement.innerHTML =
            sssgText;


        // =============================================
        // WARNA SSSG
        // =============================================

        if(sssg > 0){

            sssgElement.style.color =
                "#16803c";

        }

        else if(sssg < 0){

            sssgElement.style.color =
                "#d32f2f";

        }

        else{

            sssgElement.style.color =
                "#333";

        }

    }


    // =================================================
    // TRANSAKSI
    // =================================================

    document
        .getElementById("salesTransaction")
        .innerHTML =
        formatNumber(totalTransaction);


    // =================================================
    // UPT
    // =================================================

    document
        .getElementById("salesUPT")
        .innerHTML =
        formatNumber(totalUPT);


    // =================================================
    // ATV
    // =================================================

    document
        .getElementById("salesATV")
        .innerHTML =
        formatRupiah(ATV);

}

// =====================================================
// SALES TABLE
// =====================================================

function tampilkanSalesResult(data){

    let html = `

        <div style="overflow-x:auto">

        <table>

            <thead>

                <tr>

                    <th>Tanggal</th>

                    <th>Sales</th>

                    <th>Target</th>

                    <th>Transaksi</th>

                    <th>Traffic</th>

                    <th>Qty Sold</th>

                    <th>UPT</th>

                    <th>ATV</th>

                </tr>

            </thead>

            <tbody>

    `;


    if(data.length === 0){

        html += `

            <tr>

                <td
                    colspan="8"
                    style="text-align:center"
                >
                    Tidak ada data
                </td>

            </tr>

        `;

    }


    data.forEach(row=>{

        html += `

            <tr>

                <td>
                    ${row.date}
                </td>

                <td>
                    ${formatRupiah(
                        row.sales
                    )}
                </td>

                <td>
                    ${formatRupiah(
                        row.target
                    )}
                </td>

                <td>
                    ${formatNumber(
                        row.transaction
                    )}
                </td>

                <td>
                    ${formatNumber(
                        row.traffic
                    )}
                </td>

                <td>
                    ${formatNumber(
                        row.qtySold
                    )}
                </td>

                <td>
                    ${formatNumber(
                        row.upt
                    )}
                </td>

                <td>
                    ${formatRupiah(
                        row.atv
                    )}
                </td>

            </tr>

        `;

    });


    html += `

            </tbody>

        </table>

        </div>

    `;


    document
        .getElementById("salesResult")
        .innerHTML = html;

}
// =====================================================
// FILTER TANGGAL
// =====================================================

function filterSalesTable(){

    const from =
        document
        .getElementById("salesDateFrom")
        .value;

    const to =
        document
        .getElementById("salesDateTo")
        .value;

    let filtered =
        [...salesGlobal];

    // =============================================
    // FILTER DARI TANGGAL
    // =============================================

    if(from){

        filtered =
            filtered.filter(row => {

                return row.isoDate >= from;

            });

    }

    // =============================================
    // FILTER SAMPAI TANGGAL
    // =============================================

    if(to){

        filtered =
            filtered.filter(row => {

                return row.isoDate <= to;

            });

    }

    // =============================================
    // UPDATE SUMMARY
    // =============================================

    tampilkanSalesSummary(
    filtered,
    window.salesPreviousYear
);

    // =============================================
    // UPDATE TABLE
    // =============================================

    tampilkanSalesResult(
        filtered
    );

    // =============================================
    // UPDATE GRAPH
    // =============================================

    tampilkanSalesChart(
        filtered
    );

}


// =====================================================
// RESET SALES FILTER
// =====================================================

function resetSalesFilter(){

    document
        .getElementById("salesDateFrom")
        .value = "";

    document
        .getElementById("salesDateTo")
        .value = "";


    // kembali ke seluruh data bulan

    tampilkanSalesSummary(
        salesGlobal
    );


    tampilkanSalesResult(
        salesGlobal
    );


    tampilkanSalesChart(
        salesGlobal
    );

}
// =====================================================
// SALES CHART
// =====================================================

let salesChartInstance = null;
let salesTransactionChartInstance = null;


// =====================================================
// TAMPILKAN SALES CHART
// =====================================================

function tampilkanSalesChart(data){

    const chartBox =
        document
        .getElementById("salesChartBox");


    if(!chartBox){
        return;
    }


    if(!data || data.length === 0){

        chartBox.style.display =
            "none";

        return;

    }


    chartBox.style.display =
        "block";


    // =============================================
    // DATA
    // =============================================

    const labels =
        data.map(row =>
            row.date
        );


    const salesData =
        data.map(row =>
            Number(row.sales) || 0
        );


    const transactionData =
        data.map(row =>
            Number(row.transaction) || 0
        );


    // =============================================
    // SALES CHART
    // =============================================

    const salesCanvas =
        document
        .getElementById("salesChart");


    if(!salesCanvas){
        return;
    }


    // Hancurkan chart lama

    if(salesChartInstance){

        salesChartInstance.destroy();

    }


    salesChartInstance =
        new Chart(
            salesCanvas,
            {

                type: "line",

                data: {

                    labels: labels,

                    datasets: [

                        {

                            label:
                                "Sales",

                            data:
                                salesData,

                            tension:
                                0.3,

                            fill:
                                false,

                            borderWidth:
                                2,

                            pointRadius:
                                4

                        }

                    ]

                },

                options: {

                    responsive:true,

                    maintainAspectRatio:false,

                    interaction: {

                        mode:
                            "index",

                        intersect:
                            false

                    },

                    plugins: {

                        legend: {

                            display:
                                true

                        },

                        tooltip: {

                            callbacks: {

                                label:
                                    function(context){

                                        return (
                                            "Sales: " +
                                            formatRupiah(
                                                context.raw
                                            )
                                        );

                                    }

                            }

                        }

                    },

                    scales: {

                        y: {

                            beginAtZero:
                                true,

                            ticks: {

                                callback:
                                    function(value){

                                        return formatRupiah(
                                            value
                                        );

                                    }

                            }

                        }

                    }

                }

            }
        );


    // =============================================
    // TRANSACTION CHART
    // =============================================

    const transactionCanvas =
        document
        .getElementById(
            "salesTransactionChart"
        );


    if(!transactionCanvas){
        return;
    }


    if(
        salesTransactionChartInstance
    ){

        salesTransactionChartInstance
            .destroy();

    }


    salesTransactionChartInstance =
        new Chart(
            transactionCanvas,
            {

                type:
                    "bar",

                data: {

                    labels:
                        labels,

                    datasets: [

                        {

                            label:
                                "Transaksi",

                            data:
                                transactionData,

                            borderWidth:
                                1

                        }

                    ]

                },

                options: {

                    responsive:
                        true,

                    maintainAspectRatio:
                        false,

                    plugins: {

                        legend: {

                            display:
                                true

                        }

                    },

                    scales: {

                        y: {

                            beginAtZero:
                                true,

                            ticks: {

                                precision:
                                    0

                            }

                        }

                    }

                }

            }

        );

}
