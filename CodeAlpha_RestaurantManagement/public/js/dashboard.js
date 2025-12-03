// API Base URL
const API_URL = 'http://localhost:5002';

// Fetch and display dashboard statistics
async function loadDashboardStats() {
    try {
        const response = await fetch(`${API_URL}/api/stats`);
        const data = await response.json();

        document.getElementById('todayReservations').textContent = data.todayReservations;
        document.getElementById('totalOrders').textContent = data.totalOrders;
        document.getElementById('availableTables').textContent = data.availableTables;
        document.getElementById('lowStockItems').textContent = data.lowStockItems;
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

// Load stats when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadDashboardStats();

    // Refresh stats every 30 seconds
    setInterval(loadDashboardStats, 30000);
});
