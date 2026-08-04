window.ExpenseManager = {
    expenses: (function() {
        const saved = localStorage.getItem('expenses');
        if (saved && JSON.parse(saved).length > 0) return JSON.parse(saved);
        const defaultData = [
            { id: '1', amount: 240, category: 'อาหาร', description: 'กาแฟ Starbucks & แซนด์วิช', date: '2026-08-01' },
            { id: '2', amount: 500, category: 'ขนส่ง', description: 'เติมเงินบัตร BTS / MRT', date: '2026-08-01' },
            { id: '3', amount: 1280, category: 'อาหาร', description: 'มื้อเย็นทานชาบู Mo-Mo-Paradise', date: '2026-08-02' },
            { id: '4', amount: 850, category: 'ช้อปปิ้ง', description: 'ซื้อของใช้น้ำยาทำความสะอาด (Tops)', date: '2026-08-03' },
            { id: '5', amount: 1890, category: 'สาธารณูปโภค', description: 'ค่าไฟฟ้านครหลวง (MEA)', date: '2026-08-04' },
            { id: 6, amount: 220, category: 'สาธารณูปโภค', description: 'ค่าน้ำประปานครหลวง (MWA)', date: '2026-08-04' },
            { id: '7', amount: 489, category: 'บันเทิง', description: 'ค่าสมาชิก Netflix & Spotify', date: '2026-07-28' },
            { id: '8', amount: 650, category: 'สุขภาพ', description: 'วิตามินบำรุงและยาสามัญประจำบ้าน', date: '2026-07-25' },
            { id: '9', amount: 490, category: 'การศึกษา', description: 'คอร์สเรียน Web Development บน Udemy', date: '2026-07-20' },
            { id: '10', amount: 1500, category: 'ขนส่ง', description: 'ค่าน้ำมันรถยนต์ (ปตท. PTT)', date: '2026-07-15' },
            { id: '11', amount: 1490, category: 'ช้อปปิ้ง', description: 'เสื้อเชิ้ตใส่ทำงาน Uniqlo', date: '2026-07-10' },
            { id: '12', amount: 180, category: 'อาหาร', description: 'มื้อเที่ยงฟู้ดคอร์ดสยามพารากอน', date: '2026-07-05' },
            { id: '13', amount: 639, category: 'สาธารณูปโภค', description: 'ค่าบริการอินเทอร์เน็ต AIS Fibre', date: '2026-06-30' },
            { id: '14', amount: 1200, category: 'อื่นๆ', description: 'ซื้อของขวัญวันเกิดเพื่อน', date: '2026-06-25' },
            { id: '15', amount: 1350, category: 'อาหาร', description: 'ซื้อวัตถุดิบทำอาหาร (Big C)', date: '2026-06-18' },
            { id: '16', amount: 2500, category: 'สุขภาพ', description: 'ค่าตรวจสุขภาพประจำปี', date: '2026-06-12' }
        ];
        localStorage.setItem('expenses', JSON.stringify(defaultData));
        return defaultData;
    })(),

    addExpense(expense){
        if(expense.id){ // แก้ไขรายการเดิม
            const i = this.expenses.findIndex(e => e.id === expense.id);
            if(i !== -1) this.expenses[i] = {...this.expenses[i], ...expense};
        } else { // เพิ่มรายการใหม่
            expense.id = Date.now().toString();
            expense.createdAt = new Date().toISOString();
            this.expenses.push(expense);
        }
        this.saveToStorage();
        return expense;
    },

    getExpenses(){ return this.expenses; },

    deleteExpense(id){
        this.expenses = this.expenses.filter(e => e.id !== id);
        this.saveToStorage();
    },

    saveToStorage(){ localStorage.setItem('expenses', JSON.stringify(this.expenses)); }
};

// ================= ChartManager =================
class ChartManager {
    constructor() {
        this.monthlyChart = null;
        this.categoryChart = null;
        this.initializeCharts();
    }

    initializeCharts() {
        const monthlyCtx = document.getElementById('monthly-chart')?.getContext('2d');
        const categoryCtx = document.getElementById('category-chart')?.getContext('2d');

        if(monthlyCtx){
            this.monthlyChart = new Chart(monthlyCtx, {
                type: 'bar',
                data: { labels: [], datasets: [{ label:'ค่าใช้จ่ายรายเดือน', data: [], backgroundColor:'rgba(54,162,235,0.5)', borderColor:'rgba(54,162,235,1)', borderWidth:1 }] },
                options: { responsive:true, scales:{ y:{ beginAtZero:true } } }
            });
        }

        if(categoryCtx){
            this.categoryChart = new Chart(categoryCtx, {
                type: 'pie',
                data: { labels: [], datasets: [{ data: [], backgroundColor: [], borderColor: [], borderWidth:1 }] },
                options: { responsive:true, plugins:{ legend:{ position:'right' } } }
            });
        }
    }

    updateCharts(expenses){
        this.updateMonthlyChart(expenses);
        this.updateCategoryChart(expenses);
    }

    updateMonthlyChart(expenses){
        if(!this.monthlyChart) return;
        const monthlyData = {};
        expenses.forEach(e => {
            const d = new Date(e.date);
            const m = `${d.getMonth()+1}/${d.getFullYear()}`;
            monthlyData[m] = (monthlyData[m] || 0) + e.amount;
        });

        const sortedMonths = Object.keys(monthlyData).sort((a,b)=>{
            const [am,ay] = a.split('/').map(Number);
            const [bm,by] = b.split('/').map(Number);
            return ay - by || am - bm;
        });

        this.monthlyChart.data.labels = sortedMonths;
        this.monthlyChart.data.datasets[0].data = sortedMonths.map(m => monthlyData[m]);
        this.monthlyChart.update('active');
    }

    updateCategoryChart(expenses){
        if(!this.categoryChart) return;
        const categoryData = {};
        expenses.forEach(e => categoryData[e.category] = (categoryData[e.category]||0)+e.amount);
        const labels = Object.keys(categoryData);
        const data = Object.values(categoryData);
        const colors = ['rgba(255,99,132,0.5)','rgba(54,162,235,0.5)','rgba(255,206,86,0.5)','rgba(75,192,192,0.5)','rgba(153,102,255,0.5)','rgba(255,159,64,0.5)','rgba(199,199,199,0.5)','rgba(83,102,255,0.5)'];

        this.categoryChart.data.labels = labels;
        this.categoryChart.data.datasets[0].data = data;
        this.categoryChart.data.datasets[0].backgroundColor = colors.slice(0, labels.length);
        this.categoryChart.data.datasets[0].borderColor = colors.slice(0, labels.length).map(c => c.replace('0.5','1'));
        this.categoryChart.update('active');
    }
}

// ================= ExpenseTrackerApp =================
class ExpenseTrackerApp {
    constructor() {
        this.version = '1.0.0';
        this.initialized = false;
        this.init();
    }

    async init(){
        try{
            if(document.readyState === 'loading'){
                document.addEventListener('DOMContentLoaded', ()=>this.setup());
            } else { this.setup(); }
        } catch(err){
            console.error(err);
            this.showError('เกิดข้อผิดพลาดในการเริ่มต้นโปรแกรม');
        }
    }

    setup(){
        try{
            if(typeof lucide !== 'undefined') lucide.createIcons();
            this.setupErrorHandling();
            this.setupKeyboardShortcuts();
            this.setupAutoSave();
            this.setupOnlineOfflineHandlers();
            this.setupPerformanceMonitoring();

            this.initialized = true;
            console.log(`Expense Tracker v${this.version} initialized successfully`);
            this.showWelcomeMessage();
        } catch(err){
            console.error(err);
            this.showError('เกิดข้อผิดพลาดในการตั้งค่าโปรแกรม');
        }
    }

    setupErrorHandling(){
        window.addEventListener('error', e => { console.error(e.error); this.showError('เกิดข้อผิดพลาดที่ไม่คาดคิด'); });
        window.addEventListener('unhandledrejection', e => { console.error(e.reason); this.showError('เกิดข้อผิดพลาดในการประมวลผล'); });
    }

    setupKeyboardShortcuts(){
        document.addEventListener('keydown', e=>{
            if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)) return;
            if(e.ctrlKey || e.metaKey){
                switch(e.key){
                    case '1': e.preventDefault(); showTab('dashboard'); break;
                    case '2': e.preventDefault(); showTab('add'); break;
                    case '3': e.preventDefault(); showTab('list'); break;
                    case 's': e.preventDefault(); this.saveData(); break;
                }
            }
        });
    }

    setupAutoSave(){
        setInterval(()=>{
            try{
                if(window.ExpenseManager){
                    localStorage.setItem('lastAutoBackup', Date.now().toString());
                    console.log('Auto backup simulated');
                }
            } catch(err){ console.error(err); }
        }, 30000);
    }

    setupOnlineOfflineHandlers(){
        window.addEventListener('online', ()=>this.showMessage('กลับมาออนไลน์แล้ว','success'));
        window.addEventListener('offline', ()=>this.showMessage('ออฟไลน์ - ข้อมูลจะถูกบันทึกในเครื่อง','warning'));
    }

    setupPerformanceMonitoring(){
        window.addEventListener('load', ()=>{
            const perf = performance.getEntriesByType('navigation')[0];
            console.log(`Page load time: ${perf.loadEventEnd-perf.fetchStart}ms`);
        });
    }

    showWelcomeMessage(){
        if(!localStorage.getItem('hasShownWelcome')){
            setTimeout(()=>{
                this.showMessage('ยินดีต้อนรับสู่โปรแกรมบันทึกค่าใช้จ่าย!','welcome');
                localStorage.setItem('hasShownWelcome','true');
            },1000);
        }
    }

    showMessage(msg,type='info'){ console.log(`${type.toUpperCase()}: ${msg}`); }
    showError(msg){ this.showMessage(msg,'error'); }
    async saveData(){ this.showMessage('บันทึกข้อมูลเรียบร้อยแล้ว','success'); }
}

// ================= Initialization =================
document.addEventListener('DOMContentLoaded', ()=>{
    window.expenseApp = new ExpenseTrackerApp();
    window.chartManager = new ChartManager();
    document.getElementById('date').value = new Date().toISOString().split('T')[0];

    setupEventListeners();
    updateDashboard();
    updateExpenseList();
});

// ================= Event Listeners =================
function setupEventListeners(){
    document.getElementById('dashboard-tab').addEventListener('click', ()=>showTab('dashboard'));
    document.getElementById('add-tab').addEventListener('click', ()=>showTab('add'));
    document.getElementById('list-tab').addEventListener('click', ()=>showTab('list'));
    document.getElementById('expense-form').addEventListener('submit', handleFormSubmit);
}

// ================= Tab Switching =================
function showTab(tabName){
    document.querySelectorAll('.tab-content').forEach(tab=>tab.classList.add('hidden'));
    document.getElementById(tabName+'-content').classList.remove('hidden');
    document.querySelectorAll('.nav-button').forEach(btn=>btn.classList.remove('active'));
    document.getElementById(tabName+'-tab').classList.add('active');

    if(tabName==='dashboard') updateDashboard();
    else if(tabName==='list') updateExpenseList();
}

// ================= Form Submission =================
function handleFormSubmit(e){
    e.preventDefault();
    const id = document.getElementById('expense-id').value;
    const expense = {
        id: id||undefined,
        amount: parseFloat(document.getElementById('amount').value),
        category: document.getElementById('category').value,
        description: document.getElementById('description').value,
        date: document.getElementById('date').value
    };

    window.ExpenseManager.addExpense(expense);
    resetForm();
    updateDashboard();
    updateExpenseList();
    showTab('list');
}

// ================= Reset Form =================
function resetForm(){
    document.getElementById('expense-form').reset();
    document.getElementById('expense-id').value = '';
    document.getElementById('form-title').textContent = 'เพิ่มค่าใช้จ่ายใหม่';
    document.getElementById('submit-text').textContent = 'เพิ่มค่าใช้จ่าย';
    document.getElementById('date').value = new Date().toISOString().split('T')[0];
}

// ================= Dashboard Update =================
function updateDashboard(){
    const expenses = window.ExpenseManager.getExpenses();
    const total = expenses.reduce((sum,e)=>sum+e.amount,0);
    const avg = expenses.length>0 ? total/expenses.length : 0;
    const categories = new Set(expenses.map(e=>e.category));

    document.getElementById('total-amount').textContent = `฿${total.toLocaleString()}`;
    document.getElementById('total-items').textContent = expenses.length;
    document.getElementById('average-amount').textContent = `฿${avg.toFixed(2)}`;
    document.getElementById('total-categories').textContent = categories.size;

    if(window.chartManager) window.chartManager.updateCharts(expenses);
}

// ================= Expense List =================
function updateExpenseList(){
    const expenses = window.ExpenseManager.getExpenses();
    const container = document.getElementById('expense-list');
    container.innerHTML = '';

    if(expenses.length === 0){
        container.innerHTML = '<div class="empty-state">ไม่พบรายการค่าใช้จ่าย</div>';
        return;
    }

    expenses.forEach(exp=>{
        const div = document.createElement('div');
        div.className = 'expense-item flex justify-between items-center mb-2 p-2 border rounded';
        div.innerHTML = `
            <div>
                <div class="font-medium">${exp.description}</div>
                <div class="text-sm text-gray-500">${exp.category} | ${exp.date}</div>
            </div>
            <div class="flex items-center space-x-2">
                <p class="font-semibold text-blue-600">฿${exp.amount.toLocaleString()}</p>
                <button class="edit-btn text-blue-500" data-id="${exp.id}" title="แก้ไข">
                    <i data-lucide="edit" class="w-5 h-5"></i>
                </button>
                <button class="delete-btn text-red-500" data-id="${exp.id}" title="ลบ">
                    <i data-lucide="trash-2" class="w-5 h-5"></i>
                </button>
            </div>
        `;
        container.appendChild(div);
    });

    // Attach delete events
    container.querySelectorAll('.delete-btn').forEach(btn=>{
        btn.addEventListener('click', function(){
            const id = this.getAttribute('data-id'); // string
            if(confirm('คุณต้องการลบรายการนี้ใช่หรือไม่?')){
                window.ExpenseManager.deleteExpense(id);
                updateDashboard();
                updateExpenseList();
            }
        });
    });

    // Attach edit events
    container.querySelectorAll('.edit-btn').forEach(btn=>{
        btn.addEventListener('click', function(){
            const id = this.getAttribute('data-id');
            const exp = window.ExpenseManager.getExpenses().find(e=>e.id===id);
            if(exp){
                document.getElementById('expense-id').value = exp.id;
                document.getElementById('amount').value = exp.amount;
                document.getElementById('category').value = exp.category;
                document.getElementById('description').value = exp.description;
                document.getElementById('date').value = exp.date;
                document.getElementById('form-title').textContent = 'แก้ไขค่าใช้จ่าย';
                document.getElementById('submit-text').textContent = 'บันทึกการแก้ไข';
                showTab('add');
            }
        });
    });

    if(window.lucide) lucide.replace();
}
