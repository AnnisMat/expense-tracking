// expense-manager.js - Core functionality for expense tracker

class ExpenseManager {
    constructor() {
        this.currentFilters = {
            category: '',
            startDate: '',
            endDate: '',
            sortBy: 'date',
            sortOrder: 'desc'
        };
        this.currentTab = 'dashboard';
        this.initializeEventListeners();
        this.updateDisplay();
    }

    // Initialize all event listeners
    initializeEventListeners() {
        // Tab navigation
        document.getElementById('dashboard-tab').addEventListener('click', () => this.switchTab('dashboard'));
        document.getElementById('add-tab').addEventListener('click', () => this.switchTab('add'));
        document.getElementById('list-tab').addEventListener('click', () => this.switchTab('list'));

        // Expense form
        document.getElementById('expense-form').addEventListener('submit', (e) => this.handleAddExpense(e));

        // Filter controls
        document.getElementById('filter-category').addEventListener('change', (e) => this.updateFilter('category', e.target.value));
        document.getElementById('filter-start-date').addEventListener('change', (e) => this.updateFilter('startDate', e.target.value));
        document.getElementById('filter-end-date').addEventListener('change', (e) => this.updateFilter('endDate', e.target.value));
        document.getElementById('sort-by').addEventListener('change', (e) => this.updateFilter('sortBy', e.target.value));
        document.getElementById('sort-order').addEventListener('change', (e) => this.updateFilter('sortOrder', e.target.value));

        // Set current date as default
        document.getElementById('date').value = new Date().toISOString().split('T')[0];
    }

    // Switch between tabs
    switchTab(tabName) {
        // Hide all tab contents
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.add('hidden');
        });

        // Remove active class from all nav buttons
        document.querySelectorAll('.nav-button').forEach(button => {
            button.classList.remove('active');
        });

        // Show selected tab content
        document.getElementById(`${tabName}-content`).classList.remove('hidden');
        document.getElementById(`${tabName}-tab`).classList.add('active');

        this.currentTab = tabName;

        // Update display when switching to dashboard or list
        if (tabName === 'dashboard' || tabName === 'list') {
            this.updateDisplay();
        }
    }

    // Handle add expense form submission
    handleAddExpense(e) {
        e.preventDefault();

        const formData = {
            amount: document.getElementById('amount').value,
            category: document.getElementById('category').value,
            description: document.getElementById('description').value,
            date: document.getElementById('date').value
        };

        // Validate form data
        const errors = window.expenseData.validateExpense(formData);
        if (errors.length > 0) {
            this.showMessage(errors.join('\n'), 'error');
            return;
        }

        // Add expense
        try {
            window.expenseData.addExpense(formData);
            this.showMessage('เพิ่มค่าใช้จ่ายเรียบร้อยแล้ว', 'success');
            this.resetForm();
            this.updateDisplay();
        } catch (error) {
            this.showMessage('เกิดข้อผิดพลาดในการเพิ่มข้อมูล', 'error');
            console.error('Error adding expense:', error);
        }
    }

    // Reset the expense form
    resetForm() {
        document.getElementById('amount').value = '';
        document.getElementById('category').value = '';
        document.getElementById('description').value = '';
        document.getElementById('date').value = new Date().toISOString().split('T')[0];
    }

    // Update filter and refresh display
    updateFilter(filterKey, value) {
        this.currentFilters[filterKey] = value;
        this.updateDisplay();
    }

    // Update all displays
    updateDisplay() {
        this.updateSummaryCards();
        this.updateExpenseList();
        if (this.currentTab === 'dashboard') {
            this.updateCharts();
        }
    }

    // Update summary cards
    updateSummaryCards() {
        const filteredExpenses = window.expenseData.getFilteredExpenses(this.currentFilters);
        const summary = window.expenseData.getSummary(filteredExpenses);

        document.getElementById('total-amount').textContent = 
            window.expenseData.formatCurrency(summary.totalAmount);
        document.getElementById('total-items').textContent = 
            summary.totalItems.toLocaleString();
        document.getElementById('average-amount').textContent = 
            window.expenseData.formatCurrency(Math.round(summary.averageAmount));
        document.getElementById('total-categories').textContent = 
            summary.totalCategories;
    }

    // Update expense list
    updateExpenseList() {
        const filteredExpenses = window.expenseData.getFilteredExpenses(this.currentFilters);
        const expenseList = document.getElementById('expense-list');
        const expenseCount = document.getElementById('expense-count');

        // Update count
        expenseCount.textContent = `รายการค่าใช้จ่าย (${filteredExpenses.length} รายการ)`;

        // Clear current list
        expenseList.innerHTML = '';

        if (filteredExpenses.length === 0) {
            expenseList.innerHTML = `
                <div class="empty-state p-12 text-center text-gray-500">
                    <svg class="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                    </svg>
                    <p class="text-lg">ไม่พบค่าใช้จ่าย</p>
                    <p>ลองปรับเปลี่ยนตัวกรองหรือเพิ่มค่าใช้จ่ายใหม่</p>
                </div>
            `;
            return;
        }

        // Add expense items
        filteredExpenses.forEach(expense => {
            const expenseItem = this.createExpenseItem(expense);
            expenseList.appendChild(expenseItem);
        });
    }

    // Create expense item element
    createExpenseItem(expense) {
        const item = document.createElement('div');
        item.className = 'expense-item p-6 hover:bg-gray-50 transition-colors';
        item.innerHTML = `
            <div class="flex items-center justify-between">
                <div class="flex-1">
                    <div class="flex items-center space-x-4">
                        <div class="flex-1">
                            <h3 class="text-lg font-medium text-gray-900">${this.escapeHtml(expense.description)}</h3>
                            <p class="text-sm text-gray-500">${expense.category} • ${window.expenseData.formatDate(expense.date)}</p>
                        </div>
                        <div class="text-right">
                            <p class="expense-amount text-2xl font-bold text-red-600">${window.expenseData.formatCurrency(expense.amount)}</p>
                        </div>
                    </div>
                </div>
                <button
                    class="delete-btn ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    onclick="expenseManager.deleteExpense(${expense.id})"
                    title="ลบรายการ"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                </button>
            </div>
        `;
        return item;
    }

    // Delete expense
    deleteExpense(id) {
        if (confirm('คุณแน่ใจหรือไม่ที่จะลบรายการนี้?')) {
            try {
                window.expenseData.deleteExpense(id);
                this.showMessage('ลบรายการเรียบร้อยแล้ว', 'success');
                this.updateDisplay();
            } catch (error) {
                this.showMessage('เกิดข้อผิดพลาดในการลบข้อมูล', 'error');
                console.error('Error deleting expense:', error);
            }
        }
    }

    // Update charts
    updateCharts() {
        if (window.chartManager) {
            const filteredExpenses = window.expenseData.getFilteredExpenses(this.currentFilters);
            window.chartManager.updateCharts(filteredExpenses);
        }
    }

    // Show message to user
    showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());

        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `message fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
            type === 'success' ? 'bg-green-600 text-white' : 
            type === 'error' ? 'bg-red-600 text-white' : 
            'bg-blue-600 text-white'
        }`;
        messageEl.textContent = message;

        document.body.appendChild(messageEl);

        // Auto remove after 3 seconds
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.remove();
            }
        }, 3000);
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Export data
    exportData() {
        try {
            const data = window.expenseData.exportData();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `expense-data-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            this.showMessage('ส่งออกข้อมูลเรียบร้อยแล้ว', 'success');
        } catch (error) {
            this.showMessage('เกิดข้อผิดพลาดในการส่งออกข้อมูล', 'error');
            console.error('Error exporting data:', error);
        }
    }

    // Import data
    importData(file) {
        try {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    if (window.expenseData.importData(data)) {
                        this.showMessage('นำเข้าข้อมูลเรียบร้อยแล้ว', 'success');
                        this.updateDisplay();
                    } else {
                        this.showMessage('ไฟล์ข้อมูลไม่ถูกต้อง', 'error');
                    }
                } catch (parseError) {
                    this.showMessage('ไฟล์ข้อมูลไม่ถูกต้อง', 'error');
                    console.error('Error parsing import file:', parseError);
                }
            };
            reader.readAsText(file);
        } catch (error) {
            this.showMessage('เกิดข้อผิดพลาดในการนำเข้าข้อมูล', 'error');
            console.error('Error importing data:', error);
        }
    }

    // Clear all filters
    clearFilters() {
        this.currentFilters = {
            category: '',
            startDate: '',
            endDate: '',
            sortBy: 'date',
            sortOrder: 'desc'
        };

        // Reset filter form controls
        document.getElementById('filter-category').value = '';
        document.getElementById('filter-start-date').value = '';
        document.getElementById('filter-end-date').value = '';
        document.getElementById('sort-by').value = 'date';
        document.getElementById('sort-order').value = 'desc';

        this.updateDisplay();
        this.showMessage('ล้างตัวกรองเรียบร้อยแล้ว', 'success');
    }

    // Get current data for analysis
    getCurrentData() {
        return {
            expenses: window.expenseData.getFilteredExpenses(this.currentFilters),
            summary: window.expenseData.getSummary(window.expenseData.getFilteredExpenses(this.currentFilters)),
            filters: { ...this.currentFilters }
        };
    }
}

// Initialize expense manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.expenseManager = new ExpenseManager();
});