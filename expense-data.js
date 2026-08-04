// expense-data.js - Data management for expense tracker with database integration

class ExpenseData {
    constructor() {
        this.expenses = [];
        this.categories = [];
        this.isInitialized = false;
        this.useDatabase = true; // Flag to use database or fallback to localStorage
    }

    // Initialize with database or localStorage
    async init() {
        try {
            // Try to initialize database
            if (window.databaseManager) {
                await window.databaseManager.init();
                await this.loadFromDatabase();
                this.useDatabase = true;
            } else {
                // Fallback to localStorage
                this.loadFromLocalStorage();
                this.useDatabase = false;
            }
            
            this.isInitialized = true;
            console.log(`Data initialized with ${this.useDatabase ? 'database' : 'localStorage'}`);
        } catch (error) {
            console.error('Failed to initialize with database, falling back to localStorage:', error);
            this.loadFromLocalStorage();
            this.useDatabase = false;
            this.isInitialized = true;
        }
    }

    // Load data from database
    async loadFromDatabase() {
        try {
            this.expenses = await window.databaseManager.getAllExpenses();
            const categoriesData = await window.databaseManager.getActiveCategories();
            this.categories = categoriesData.map(cat => cat.name);
        } catch (error) {
            console.error('Failed to load from database:', error);
            throw error;
        }
    }

    // Load expenses from localStorage (fallback)
    loadFromLocalStorage() {
        const saved = localStorage.getItem('expenses');
        if (saved) {
            this.expenses = JSON.parse(saved);
        } else {
            // Sample data for portfolio demonstration
            this.expenses = [
                { id: 1, amount: 240, category: 'อาหาร', description: 'กาแฟ Starbucks & แซนด์วิช', date: '2026-08-01' },
                { id: 2, amount: 500, category: 'ขนส่ง', description: 'เติมเงินบัตร BTS / MRT', date: '2026-08-01' },
                { id: 3, amount: 1280, category: 'อาหาร', description: 'มื้อเย็นทานชาบู Mo-Mo-Paradise', date: '2026-08-02' },
                { id: 4, amount: 850, category: 'ช้อปปิ้ง', description: 'ซื้อของใช้น้ำยาทำความสะอาด (Tops)', date: '2026-08-03' },
                { id: 5, amount: 1890, category: 'สาธารณูปโภค', description: 'ค่าไฟฟ้านครหลวง (MEA)', date: '2026-08-04' },
                { id: 6, amount: 220, category: 'สาธารณูปโภค', description: 'ค่าน้ำประปานครหลวง (MWA)', date: '2026-08-04' },
                { id: 7, amount: 489, category: 'บันเทิง', description: 'ค่าสมาชิก Netflix & Spotify', date: '2026-07-28' },
                { id: 8, amount: 650, category: 'สุขภาพ', description: 'วิตามินบำรุงและยาสามัญประจำบ้าน', date: '2026-07-25' },
                { id: 9, amount: 490, category: 'การศึกษา', description: 'คอร์สเรียน Web Development บน Udemy', date: '2026-07-20' },
                { id: 10, amount: 1500, category: 'ขนส่ง', description: 'ค่าน้ำมันรถยนต์ (ปตท. PTT)', date: '2026-07-15' },
                { id: 11, amount: 1490, category: 'ช้อปปิ้ง', description: 'เสื้อเชิ้ตใส่ทำงาน Uniqlo', date: '2026-07-10' },
                { id: 12, amount: 180, category: 'อาหาร', description: 'มื้อเที่ยงฟู้ดคอร์ดสยามพารากอน', date: '2026-07-05' },
                { id: 13, amount: 639, category: 'สาธารณูปโภค', description: 'ค่าบริการอินเทอร์เน็ต AIS Fibre', date: '2026-06-30' },
                { id: 14, amount: 1200, category: 'อื่นๆ', description: 'ซื้อของขวัญวันเกิดเพื่อน', date: '2026-06-25' },
                { id: 15, amount: 1350, category: 'อาหาร', description: 'ซื้อวัตถุดิบทำอาหาร (Big C)', date: '2026-06-18' },
                { id: 16, amount: 2500, category: 'สุขภาพ', description: 'ค่าตรวจสุขภาพประจำปี', date: '2026-06-12' }
            ];
        }

        this.categories = [
            'อาหาร', 'ขนส่ง', 'บันเทิง', 'ช้อปปิ้ง', 
            'สาธารณูปโภค', 'สุขภาพ', 'การศึกษา', 'อื่นๆ'
        ];
    }

    // Save expenses to localStorage (fallback)
    saveToLocalStorage() {
        localStorage.setItem('expenses', JSON.stringify(this.expenses));
    }

    // Get next available ID
    getNextId() {
        if (this.expenses.length === 0) return 1;
        return Math.max(...this.expenses.map(e => e.id)) + 1;
    }

    // Add new expense
    addExpense(expenseData) {
        const expense = {
            id: this.nextId++,
            amount: parseFloat(expenseData.amount),
            category: expenseData.category,
            description: expenseData.description,
            date: expenseData.date
        };

        this.expenses.push(expense);
        this.saveExpenses();
        return expense;
    }

    // Delete expense by ID
    deleteExpense(id) {
        const index = this.expenses.findIndex(e => e.id === id);
        if (index !== -1) {
            this.expenses.splice(index, 1);
            this.saveExpenses();
            return true;
        }
        return false;
    }

    // Get all expenses
    getAllExpenses() {
        return [...this.expenses];
    }

    // Get filtered and sorted expenses
    getFilteredExpenses(filters = {}) {
        let filtered = [...this.expenses];

        // Apply category filter
        if (filters.category) {
            filtered = filtered.filter(e => e.category === filters.category);
        }

        // Apply date range filter
        if (filters.startDate) {
            filtered = filtered.filter(e => e.date >= filters.startDate);
        }
        if (filters.endDate) {
            filtered = filtered.filter(e => e.date <= filters.endDate);
        }

        // Apply sorting
        const sortBy = filters.sortBy || 'date';
        const sortOrder = filters.sortOrder || 'desc';

        filtered.sort((a, b) => {
            let aValue = a[sortBy];
            let bValue = b[sortBy];

            // Handle numeric sorting for amount
            if (sortBy === 'amount') {
                aValue = parseFloat(aValue);
                bValue = parseFloat(bValue);
            }

            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });

        return filtered;
    }

    // Get summary statistics
    getSummary(expenses = null) {
        const expenseList = expenses || this.expenses;
        
        if (expenseList.length === 0) {
            return {
                totalAmount: 0,
                totalItems: 0,
                averageAmount: 0,
                totalCategories: 0,
                categoryTotals: {},
                monthlyTotals: {}
            };
        }

        const categoryTotals = {};
        const monthlyTotals = {};
        let totalAmount = 0;

        expenseList.forEach(expense => {
            totalAmount += expense.amount;
            
            // Category totals
            categoryTotals[expense.category] = 
                (categoryTotals[expense.category] || 0) + expense.amount;
            
            // Monthly totals
            const month = expense.date.substring(0, 7); // YYYY-MM
            monthlyTotals[month] = 
                (monthlyTotals[month] || 0) + expense.amount;
        });

        return {
            totalAmount,
            totalItems: expenseList.length,
            averageAmount: totalAmount / expenseList.length,
            totalCategories: Object.keys(categoryTotals).length,
            categoryTotals,
            monthlyTotals
        };
    }

    // Get chart data for categories
    getCategoryChartData(expenses = null) {
        const summary = this.getSummary(expenses);
        return Object.entries(summary.categoryTotals).map(([category, amount]) => ({
            label: category,
            amount: amount,
            percentage: (amount / summary.totalAmount) * 100
        })).sort((a, b) => b.amount - a.amount);
    }

    // Get chart data for monthly trends
    getMonthlyChartData(expenses = null) {
        const summary = this.getSummary(expenses);
        return Object.entries(summary.monthlyTotals)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([month, amount]) => ({
                month: this.formatMonth(month),
                amount: amount
            }));
    }

    // Format month for display
    formatMonth(monthString) {
        const [year, month] = monthString.split('-');
        const monthNames = [
            'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
            'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
        ];
        return `${monthNames[parseInt(month) - 1]} ${year}`;
    }

    // Format currency
    formatCurrency(amount) {
        return `฿${amount.toLocaleString('th-TH', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        })}`;
    }

    // Format date for display
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    // Validate expense data
    validateExpense(expenseData) {
        const errors = [];

        if (!expenseData.amount || isNaN(expenseData.amount) || parseFloat(expenseData.amount) <= 0) {
            errors.push('จำนวนเงินต้องเป็นตัวเลขที่มากกว่า 0');
        }

        if (!expenseData.category || !this.categories.includes(expenseData.category)) {
            errors.push('กรุณาเลือกหมวดหมู่ที่ถูกต้อง');
        }

        if (!expenseData.description || expenseData.description.trim().length === 0) {
            errors.push('กรุณากรอกรายละเอียด');
        }

        if (!expenseData.date) {
            errors.push('กรุณาเลือกวันที่');
        }

        return errors;
    }

    // Clear all data (for testing purposes)
    clearAllData() {
        this.expenses = [];
        this.nextId = 1;
        this.saveExpenses();
    }

    // Export data as JSON
    exportData() {
        return {
            expenses: this.expenses,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
    }

    // Import data from JSON
    importData(data) {
        try {
            if (data.expenses && Array.isArray(data.expenses)) {
                this.expenses = data.expenses;
                this.nextId = this.getNextId();
                this.saveExpenses();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }
}

// Create global instance
window.expenseData = new ExpenseData();