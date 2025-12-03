const API_URL = 'http://localhost:5002';

// Load all tables
async function loadTables() {
    try {
        const response = await fetch(`${API_URL}/tables`);
        const tables = await response.json();

        const tablesGrid = document.getElementById('tablesGrid');

        if (tables.length === 0) {
            tablesGrid.innerHTML = `
                <div class="col-span-full flex flex-col items-center justify-center py-16">
                    <span class="material-symbols-outlined text-7xl text-gray-300 dark:text-gray-600">table_restaurant</span>
                    <p class="text-text-dark dark:text-white text-xl font-bold mt-4">No tables found</p>
                    <p class="text-gray-500 dark:text-gray-400 mt-2">Add your first table to get started</p>
                </div>
            `;
            return;
        }

        tablesGrid.innerHTML = tables.map(table => {
            const statusColors = {
                'available': { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-200', dot: 'bg-green-500' },
                'reserved': { bg: 'bg-orange-100 dark:bg-orange-900', text: 'text-orange-800 dark:text-orange-200', dot: 'bg-orange-500' },
                'occupied': { bg: 'bg-red-100 dark:bg-red-900', text: 'text-red-800 dark:text-red-200', dot: 'bg-red-500' }
            };

            const colors = statusColors[table.status] || statusColors.available;

            return `
                <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-5 flex flex-col justify-between border border-transparent hover:border-primary/50 transition-all">
                    <div>
                        <p class="text-gray-500 dark:text-gray-400 text-sm">Capacity: ${table.capacity} Seats</p>
                        <h3 class="text-2xl font-bold text-text-dark dark:text-white mt-1">Table ${table.tableNumber}</h3>
                    </div>
                    <div class="mt-4">
                        <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${colors.bg} ${colors.text}">
                            <span class="w-2 h-2 mr-2 ${colors.dot} rounded-full"></span>
                            ${table.status.charAt(0).toUpperCase() + table.status.slice(1)}
                        </span>
                    </div>
                    <div class="mt-4 flex gap-2">
                        <button onclick="updateTableStatus('${table._id}', '${table.status}')" class="flex-1 px-3 py-2 text-sm bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors">
                            Change Status
                        </button>
                        <button onclick="deleteTable('${table._id}')" class="px-3 py-2 text-sm bg-error/10 text-error rounded-lg hover:bg-error/20 transition-colors">
                            <span class="material-symbols-outlined text-base">delete</span>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading tables:', error);
        alert('Failed to load tables. Please check if the server is running.');
    }
}

// Update table status
async function updateTableStatus(id, currentStatus) {
    const statuses = ['available', 'reserved', 'occupied'];
    const currentIndex = statuses.indexOf(currentStatus);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];

    try {
        const response = await fetch(`${API_URL}/tables/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: nextStatus })
        });

        const result = await response.json();

        if (response.ok) {
            loadTables();
        } else {
            alert(result.message || 'Failed to update table');
        }
    } catch (error) {
        console.error('Error updating table:', error);
        alert('Failed to update table');
    }
}

// Delete table
async function deleteTable(id) {
    if (!confirm('Are you sure you want to delete this table?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/tables/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (response.ok) {
            alert(result.message);
            loadTables();
        } else {
            alert(result.message || 'Failed to delete table');
        }
    } catch (error) {
        console.error('Error deleting table:', error);
        alert('Failed to delete table');
    }
}

// Add new table
async function addTable() {
    const tableNumber = prompt('Enter table number:');
    const capacity = prompt('Enter table capacity:');

    if (!tableNumber || !capacity) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/tables`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                tableNumber: parseInt(tableNumber),
                capacity: parseInt(capacity)
            })
        });

        const result = await response.json();

        if (response.ok) {
            alert(result.message);
            loadTables();
        } else {
            alert(result.message || 'Failed to add table');
        }
    } catch (error) {
        console.error('Error adding table:', error);
        alert('Failed to add table');
    }
}

// Load tables when page loads
document.addEventListener('DOMContentLoaded', loadTables);
