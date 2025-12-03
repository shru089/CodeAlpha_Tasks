const API_URL = 'http://localhost:5002';

// Load all menu items
async function loadMenuItems() {
    try {
        const response = await fetch(`${API_URL}/menu`);
        const items = await response.json();

        const menuGrid = document.getElementById('menuGrid');
        const emptyState = document.getElementById('emptyState');

        if (items.length === 0) {
            menuGrid.classList.add('hidden');
            emptyState.classList.remove('hidden');
            emptyState.classList.add('flex');
            return;
        }

        menuGrid.classList.remove('hidden');
        emptyState.classList.add('hidden');

        menuGrid.innerHTML = items.map(item => {
            const stockStatus = item.stock === 0 ? 'Out of Stock' :
                item.stock <= 10 ? 'Low Stock' : 'Available';
            const statusClass = item.stock === 0 ? 'error' :
                item.stock <= 10 ? 'warning' : 'success';

            return `
                <div class="flex flex-col gap-3 pb-3 bg-white dark:bg-background-dark/50 rounded-xl shadow-sm hover:shadow-lg transition-shadow overflow-hidden">
                    <div class="w-full bg-center bg-no-repeat aspect-[4/3] bg-cover bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <span class="material-symbols-outlined text-6xl text-gray-400">restaurant</span>
                    </div>
                    <div class="px-4">
                        <div class="flex items-start justify-between">
                            <p class="text-text-dark dark:text-white text-lg font-bold leading-normal">${item.name}</p>
                            <span class="inline-flex items-center rounded-full bg-${statusClass}/10 px-2.5 py-0.5 text-xs font-semibold text-${statusClass}">${stockStatus}</span>
                        </div>
                        <p class="text-gray-500 dark:text-gray-400 text-sm font-normal leading-normal mt-1">Price: $${item.price.toFixed(2)}</p>
                        <p class="text-gray-500 dark:text-gray-400 text-sm font-normal leading-normal">Stock: ${item.stock}${item.category ? ' | ' + item.category : ''}</p>
                    </div>
                    <div class="mt-2 flex gap-2 border-t border-gray-100 dark:border-gray-800 px-4 pt-3">
                        <button onclick="editMenuItem('${item._id}')" class="flex-1 h-9 px-4 rounded-lg bg-secondary dark:bg-gray-700/50 text-text-dark dark:text-gray-200 text-sm font-bold hover:bg-primary/20 dark:hover:bg-primary/20 transition-colors flex items-center justify-center gap-2">
                            <span class="material-symbols-outlined text-base">edit</span>Edit
                        </button>
                        <button onclick="deleteMenuItem('${item._id}')" class="flex-1 h-9 px-4 rounded-lg bg-error/10 text-error text-sm font-bold hover:bg-error/20 transition-colors flex items-center justify-center gap-2">
                            <span class="material-symbols-outlined text-base">delete</span>Delete
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading menu items:', error);
        alert('Failed to load menu items. Please check if the server is running.');
    }
}

// Open add modal
function openAddModal() {
    document.getElementById('modalTitle').textContent = 'Add New Menu Item';
    document.getElementById('menuForm').reset();
    document.getElementById('itemId').value = '';
    document.getElementById('menuModal').classList.remove('hidden');
}

// Edit menu item
async function editMenuItem(id) {
    try {
        const response = await fetch(`${API_URL}/menu`);
        const items = await response.json();
        const item = items.find(i => i._id === id);

        if (item) {
            document.getElementById('modalTitle').textContent = 'Edit Menu Item';
            document.getElementById('itemId').value = item._id;
            document.getElementById('itemName').value = item.name;
            document.getElementById('itemCategory').value = item.category || '';
            document.getElementById('itemPrice').value = item.price;
            document.getElementById('itemStock').value = item.stock;
            document.getElementById('menuModal').classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error loading item:', error);
        alert('Failed to load item details');
    }
}

// Save menu item (create or update)
async function saveMenuItem() {
    const id = document.getElementById('itemId').value;
    const data = {
        name: document.getElementById('itemName').value,
        category: document.getElementById('itemCategory').value,
        price: parseFloat(document.getElementById('itemPrice').value),
        stock: parseInt(document.getElementById('itemStock').value)
    };

    if (!data.name || !data.price || data.stock === undefined) {
        alert('Please fill in all required fields');
        return;
    }

    try {
        const url = id ? `${API_URL}/menu/${id}` : `${API_URL}/menu`;
        const method = id ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok) {
            alert(result.message);
            closeModal();
            loadMenuItems();
        } else {
            alert(result.message || 'Failed to save item');
        }
    } catch (error) {
        console.error('Error saving item:', error);
        alert('Failed to save item');
    }
}

// Delete menu item
async function deleteMenuItem(id) {
    if (!confirm('Are you sure you want to delete this menu item?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/menu/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (response.ok) {
            alert(result.message);
            loadMenuItems();
        } else {
            alert(result.message || 'Failed to delete item');
        }
    } catch (error) {
        console.error('Error deleting item:', error);
        alert('Failed to delete item');
    }
}

// Close modal
function closeModal() {
    document.getElementById('menuModal').classList.add('hidden');
}

// Load items when page loads
document.addEventListener('DOMContentLoaded', loadMenuItems);
