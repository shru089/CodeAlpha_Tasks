# 🎨 Frontend Integration Guide

## 📡 Complete API Endpoints

### Dashboard Statistics
```javascript
GET /api/stats
Response: {
  todayReservations: 24,
  totalOrders: 156,
  availableTables: 8,
  lowStockItems: 3
}
```

### Menu Items
```javascript
// Get all menu items
GET /menu

// Create menu item
POST /menu
Body: { name, category, price, stock }

// Update menu item
PUT /menu/:id
Body: { name?, category?, price?, stock? }

// Delete menu item
DELETE /menu/:id
```

### Tables
```javascript
// Get all tables
GET /tables

// Create table
POST /tables
Body: { tableNumber, capacity }

// Update table
PUT /tables/:id
Body: { status?, capacity? }

// Delete table
DELETE /tables/:id
```

### Reservations
```javascript
// Get all reservations
GET /reservations

// Create reservation
POST /reservations
Body: { customerName, customerPhone?, numberOfPeople, reservationTime }

// Update reservation status
PUT /reservations/:id
Body: { status: "active" | "cancelled" | "completed" }

// Delete reservation
DELETE /reservations/:id
```

### Orders
```javascript
// Get all orders
GET /orders

// Create order
POST /orders
Body: {
  tableNumber: 1,
  items: [{ menuItemId: "...", quantity: 2 }]
}

// Update order status
PUT /orders/:id
Body: { status: "pending" | "preparing" | "served" | "cancelled" }

// Delete order
DELETE /orders/:id
```

## 🎯 Frontend Pages Needed

Based on the HTML you provided, create these pages in `/public`:

1. **index.html** - Dashboard (✅ Created)
2. **menu.html** - Menu management with cards
3. **tables.html** - Table status grid
4. **reservations.html** - Reservations table
5. **orders.html** - Orders list with modal

## 📝 JavaScript Integration Pattern

```javascript
const API_URL = 'http://localhost:5002';

// Fetch data
async function fetchData(endpoint) {
    const response = await fetch(`${API_URL}${endpoint}`);
    return await response.json();
}

// Create resource
async function createResource(endpoint, data) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return await response.json();
}

// Update resource
async function updateResource(endpoint, id, data) {
    const response = await fetch(`${API_URL}${endpoint}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return await response.json();
}

// Delete resource
async function deleteResource(endpoint, id) {
    const response = await fetch(`${API_URL}${endpoint}/${id}`, {
        method: 'DELETE'
    });
    return await response.json();
}
```

## 🎨 Status Badge Mapping

### Menu Items
- `stock > 10` → Green badge "Available"
- `stock <= 10 && stock > 0` → Orange badge "Low Stock"
- `stock === 0` → Red badge "Out of Stock"

### Tables
- `status === "available"` → Green badge
- `status === "reserved"` → Orange badge
- `status === "occupied"` → Red badge

### Reservations
- `status === "active"` → Green badge "Confirmed"
- `status === "cancelled"` → Red badge "Cancelled"
- `status === "completed"` → Gray badge "Completed"

### Orders
- `status === "pending"` → Gray badge
- `status === "preparing"` → Orange badge
- `status === "served"` → Green badge
- `status === "cancelled"` → Red badge

## 🚀 Quick Start

1. Start the backend server:
```bash
npm start
```

2. Open browser to:
```
http://localhost:5002
```

3. The dashboard will automatically load and display real-time stats

## 💡 Next Steps

Copy the HTML templates you provided and:
1. Replace hardcoded data with API calls
2. Add event listeners for buttons (Edit, Delete, Create)
3. Implement modals for creating/editing resources
4. Add form validation
5. Show success/error notifications

All backend endpoints are ready and tested! 🎉
