# 📋 Quick Copy-Paste Integration Guide

## Step 1: Copy Your HTML Files

Take the 5 HTML files you provided and save them in `/public` with these names:

1. **Menu Page** → Save as `public/menu.html`
2. **Dashboard Page** → Already created as `public/index.html` ✅
3. **Tables Page** → Save as `public/tables.html`
4. **Reservations Page** → Save as `public/reservations.html`
5. **Orders Page** → Save as `public/orders.html`

## Step 2: Update Navigation Links

In each HTML file, update the sidebar navigation to:

```html
<a href="index.html">Dashboard</a>
<a href="reservations.html">Reservations</a>
<a href="orders.html">Orders</a>
<a href="menu.html">Menu</a>
<a href="tables.html">Tables</a>
```

## Step 3: Add JavaScript Files

Create these files in `public/js/`:

### `public/js/menu.js`
```javascript
const API_URL = 'http://localhost:5002';

async function loadMenuItems() {
    const response = await fetch(`${API_URL}/menu`);
    const items = await response.json();
    
    const container = document.getElementById('menuGrid');
    container.innerHTML = items.map(item => `
        <div class="menu-card">
            <img src="${item.imageUrl || 'placeholder.jpg'}" alt="${item.name}">
            <h3>${item.name}</h3>
            <p>Price: $${item.price}</p>
            <p>Stock: ${item.stock} | ${item.category}</p>
            <span class="badge ${item.isAvailable ? 'success' : 'error'}">
                ${item.isAvailable ? 'Available' : 'Out of Stock'}
            </span>
            <button onclick="editItem('${item._id}')">Edit</button>
            <button onclick="deleteItem('${item._id}')">Delete</button>
        </div>
    `).join('');
}

async function deleteItem(id) {
    if (confirm('Delete this item?')) {
        await fetch(`${API_URL}/menu/${id}`, { method: 'DELETE' });
        loadMenuItems();
    }
}

document.addEventListener('DOMContentLoaded', loadMenuItems);
```

### `public/js/tables.js`
```javascript
const API_URL = 'http://localhost:5002';

async function loadTables() {
    const response = await fetch(`${API_URL}/tables`);
    const tables = await response.json();
    
    const container = document.getElementById('tablesGrid');
    container.innerHTML = tables.map(table => `
        <div class="table-card">
            <h3>Table ${table.tableNumber}</h3>
            <p>Capacity: ${table.capacity} Seats</p>
            <span class="badge ${getBadgeClass(table.status)}">
                ${table.status}
            </span>
        </div>
    `).join('');
}

function getBadgeClass(status) {
    return {
        'available': 'success',
        'reserved': 'warning',
        'occupied': 'error'
    }[status];
}

document.addEventListener('DOMContentLoaded', loadTables);
```

### `public/js/reservations.js`
```javascript
const API_URL = 'http://localhost:5002';

async function loadReservations() {
    const response = await fetch(`${API_URL}/reservations`);
    const reservations = await response.json();
    
    const tbody = document.querySelector('#reservationsTable tbody');
    tbody.innerHTML = reservations.map(res => `
        <tr>
            <td>${res.customerName}</td>
            <td>${res.customerPhone || 'N/A'}</td>
            <td>${res.numberOfPeople}</td>
            <td>Table ${res.table.tableNumber}</td>
            <td>${new Date(res.reservationTime).toLocaleString()}</td>
            <td><span class="badge">${res.status}</span></td>
            <td>
                <button onclick="editReservation('${res._id}')">Edit</button>
                <button onclick="deleteReservation('${res._id}')">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function deleteReservation(id) {
    if (confirm('Delete this reservation?')) {
        await fetch(`${API_URL}/reservations/${id}`, { method: 'DELETE' });
        loadReservations();
    }
}

document.addEventListener('DOMContentLoaded', loadReservations);
```

### `public/js/orders.js`
```javascript
const API_URL = 'http://localhost:5002';

async function loadOrders() {
    const response = await fetch(`${API_URL}/orders`);
    const orders = await response.json();
    
    const tbody = document.querySelector('#ordersTable tbody');
    tbody.innerHTML = orders.map(order => {
        const itemsSummary = order.items.map(i => 
            `${i.quantity}x ${i.menuItem.name}`
        ).join(', ');
        
        return `
            <tr>
                <td>T-${order.table.tableNumber}</td>
                <td>${itemsSummary}</td>
                <td>$${order.totalAmount.toFixed(2)}</td>
                <td><span class="badge">${order.status}</span></td>
            </tr>
        `;
    }).join('');
}

document.addEventListener('DOMContentLoaded', loadOrders);
```

## Step 4: Add Script Tags to HTML

At the bottom of each HTML file (before `</body>`), add:

**menu.html:**
```html
<script src="js/menu.js"></script>
```

**tables.html:**
```html
<script src="js/tables.js"></script>
```

**reservations.html:**
```html
<script src="js/reservations.js"></script>
```

**orders.html:**
```html
<script src="js/orders.js"></script>
```

## Step 5: Test!

1. Make sure server is running: `npm start`
2. Open `http://localhost:5002`
3. Navigate between pages
4. Data should load from your MongoDB database!

## 🎯 That's It!

Your frontend is now connected to the backend. All the data you see will be real data from MongoDB!

## 🔥 Bonus: Add Create Functionality

For creating new items, add this to your modal forms:

```javascript
async function createMenuItem(formData) {
    const response = await fetch(`${API_URL}/menu`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
    });
    
    if (response.ok) {
        alert('Item created!');
        loadMenuItems(); // Refresh the list
    }
}
```

Hook this up to your "Add to Menu" button's form submission!
