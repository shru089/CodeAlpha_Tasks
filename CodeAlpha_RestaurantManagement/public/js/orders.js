const API_URL = 'http://localhost:5002';

// Load all orders
async function loadOrders() {
    try {
        const response = await fetch(`${API_URL}/orders`);
        const orders = await response.json();

        const tbody = document.querySelector('#ordersTable tbody');

        if (!tbody) {
            console.error('Table body not found');
            return;
        }

        if (orders.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="4" class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                        No orders found
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = orders.map(order => {
            const itemsSummary = order.items.map(i =>
                `${i.quantity}x ${i.menuItem.name}`
            ).join(', ');

            const statusColors = {
                'pending': { bg: 'bg-gray-200 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-200' },
                'preparing': { bg: 'bg-warning/20', text: 'text-warning' },
                'served': { bg: 'bg-success/20', text: 'text-success' },
                'cancelled': { bg: 'bg-error/20', text: 'text-error' }
            };

            const colors = statusColors[order.status] || statusColors.pending;

            return `
                <tr class="hover:bg-secondary/50 dark:hover:bg-gray-800/50 transition-colors">
                    <td class="h-[72px] px-6 py-4 whitespace-nowrap text-sm font-medium text-text-dark dark:text-gray-200">
                        T-${order.table.tableNumber}
                    </td>
                    <td class="h-[72px] px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                        ${itemsSummary}
                    </td>
                    <td class="h-[72px] px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                        $${order.totalAmount.toFixed(2)}
                    </td>
                    <td class="h-[72px] px-6 py-4 whitespace-nowrap text-sm">
                        <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold leading-5 ${colors.bg} ${colors.text}">
                            ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                    </td>
                    <td class="h-[72px] px-6 py-4 whitespace-nowrap text-sm">
                        <div class="flex items-center gap-2">
                            <button onclick="updateOrderStatus('${order._id}', '${order.status}')" class="px-3 py-1 text-xs bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors">
                                Next Status
                            </button>
                            <button onclick="deleteOrder('${order._id}')" class="px-3 py-1 text-xs bg-error/10 text-error rounded hover:bg-error/20 transition-colors">
                                Delete
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading orders:', error);
        alert('Failed to load orders. Please check if the server is running.');
    }
}

// Update order status
async function updateOrderStatus(id, currentStatus) {
    const statuses = ['pending', 'preparing', 'served', 'cancelled'];
    const currentIndex = statuses.indexOf(currentStatus);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];

    try {
        const response = await fetch(`${API_URL}/orders/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: nextStatus })
        });

        const result = await response.json();

        if (response.ok) {
            loadOrders();
        } else {
            alert(result.message || 'Failed to update order');
        }
    } catch (error) {
        console.error('Error updating order:', error);
        alert('Failed to update order');
    }
}

// Delete order
async function deleteOrder(id) {
    if (!confirm('Are you sure you want to delete this order?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/orders/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (response.ok) {
            alert(result.message);
            loadOrders();
        } else {
            alert(result.message || 'Failed to delete order');
        }
    } catch (error) {
        console.error('Error deleting order:', error);
        alert('Failed to delete order');
    }
}

// Load orders when page loads
document.addEventListener('DOMContentLoaded', loadOrders);
