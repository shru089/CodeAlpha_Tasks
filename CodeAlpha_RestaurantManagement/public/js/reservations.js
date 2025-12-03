const API_URL = 'http://localhost:5002';

// Load all reservations
async function loadReservations() {
    try {
        const response = await fetch(`${API_URL}/reservations`);
        const reservations = await response.json();

        const tbody = document.querySelector('#reservationsTable tbody');

        if (!tbody) {
            console.error('Table body not found');
            return;
        }

        if (reservations.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                        No reservations found
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = reservations.map(res => {
            const statusColors = {
                'active': { bg: 'bg-success/20', text: 'text-success' },
                'cancelled': { bg: 'bg-error/20', text: 'text-error' },
                'completed': { bg: 'bg-gray-200 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-200' }
            };

            const colors = statusColors[res.status] || statusColors.active;
            const date = new Date(res.reservationTime);

            return `
                <tr class="hover:bg-secondary/50 dark:hover:bg-gray-800/50 transition-colors">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-text-dark dark:text-white">${res.customerName}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">${res.customerPhone || 'N/A'}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">${res.numberOfPeople}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">Table ${res.table.tableNumber}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">${date.toLocaleString()}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <span class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${colors.bg} ${colors.text}">
                            ${res.status.charAt(0).toUpperCase() + res.status.slice(1)}
                        </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div class="flex items-center gap-4">
                            <button onclick="updateReservationStatus('${res._id}', '${res.status}')" class="text-gray-400 hover:text-primary transition-colors">
                                <span class="material-symbols-outlined">edit</span>
                            </button>
                            <button onclick="deleteReservation('${res._id}')" class="text-gray-400 hover:text-error transition-colors">
                                <span class="material-symbols-outlined">delete</span>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading reservations:', error);
        alert('Failed to load reservations. Please check if the server is running.');
    }
}

// Update reservation status
async function updateReservationStatus(id, currentStatus) {
    const statuses = ['active', 'completed', 'cancelled'];
    const currentIndex = statuses.indexOf(currentStatus);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];

    try {
        const response = await fetch(`${API_URL}/reservations/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: nextStatus })
        });

        const result = await response.json();

        if (response.ok) {
            loadReservations();
        } else {
            alert(result.message || 'Failed to update reservation');
        }
    } catch (error) {
        console.error('Error updating reservation:', error);
        alert('Failed to update reservation');
    }
}

// Delete reservation
async function deleteReservation(id) {
    if (!confirm('Are you sure you want to delete this reservation?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/reservations/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (response.ok) {
            alert(result.message);
            loadReservations();
        } else {
            alert(result.message || 'Failed to delete reservation');
        }
    } catch (error) {
        console.error('Error deleting reservation:', error);
        alert('Failed to delete reservation');
    }
}

// Load reservations when page loads
document.addEventListener('DOMContentLoaded', loadReservations);
