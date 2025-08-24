// ตัวแปรเก็บกราฟ
let monthlyChart = null;
let categoryChart = null;

function updateDashboard() {
    const expenses = window.ExpenseManager.getExpenses();
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const avgAmount = expenses.length > 0 ? total / expenses.length : 0;
    const categories = [...new Set(expenses.map(e => e.category))].length;
    
    document.getElementById('total-amount').textContent = `฿${total.toLocaleString()}`;
    document.getElementById('total-items').textContent = expenses.length.toLocaleString();
    document.getElementById('average-amount').textContent = `฿${avgAmount.toLocaleString()}`;
    document.getElementById('total-categories').textContent = categories;
    
    // อัปเดตกราฟ
    updateCharts(expenses);
}

function updateCharts(expenses) {
    updateMonthlyChart(expenses);
    updateCategoryChart(expenses);
}

function updateMonthlyChart(expenses) {
    const ctx = document.getElementById('monthly-chart').getContext('2d');
    
    // จัดกลุ่มข้อมูลตามเดือน
    const monthlyData = {};
    expenses.forEach(expense => {
        const date = new Date(expense.date);
        const monthYear = `${date.getMonth() + 1}/${date.getFullYear()}`;
        
        if (!monthlyData[monthYear]) {
            monthlyData[monthYear] = 0;
        }
        monthlyData[monthYear] += expense.amount;
    });
    
    // เรียงลำดับเดือน
    const sortedMonths = Object.keys(monthlyData).sort((a, b) => {
        const [aMonth, aYear] = a.split('/').map(Number);
        const [bMonth, bYear] = b.split('/').map(Number);
        return aYear - bYear || aMonth - bMonth;
    });
    
    const labels = sortedMonths;
    const data = sortedMonths.map(month => monthlyData[month]);
    
    // ลบกราฟเก่าถ้ามี
    if (monthlyChart) {
        monthlyChart.destroy();
    }
    
    // สร้างกราฟใหม่
    monthlyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'ค่าใช้จ่ายรายเดือน (บาท)',
                data: data,
                backgroundColor: 'rgba(54, 162, 235, 0.5)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function updateCategoryChart(expenses) {
    const ctx = document.getElementById('category-chart').getContext('2d');
    
    // จัดกลุ่มข้อมูลตามหมวดหมู่
    const categoryData = {};
    expenses.forEach(expense => {
        if (!categoryData[expense.category]) {
            categoryData[expense.category] = 0;
        }
        categoryData[expense.category] += expense.amount;
    });
    
    const labels = Object.keys(categoryData);
    const data = Object.values(categoryData);
    
    // สีสำหรับแต่ละหมวดหมู่
    const backgroundColors = [
        'rgba(255, 99, 132, 0.5)',
        'rgba(54, 162, 235, 0.5)',
        'rgba(255, 206, 86, 0.5)',
        'rgba(75, 192, 192, 0.5)',
        'rgba(153, 102, 255, 0.5)',
        'rgba(255, 159, 64, 0.5)',
        'rgba(199, 199, 199, 0.5)',
        'rgba(83, 102, 255, 0.5)'
    ];
    
    // ลบกราฟเก่าถ้ามี
    if (categoryChart) {
        categoryChart.destroy();
    }
    
    // สร้างกราฟใหม่
    categoryChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: backgroundColors,
                borderColor: backgroundColors.map(color => color.replace('0.5', '1')),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'right',
                }
            }
        }
    });
}