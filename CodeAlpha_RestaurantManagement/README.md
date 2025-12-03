# 🍽️ Restaurant Management System Backend

A complete backend API for managing restaurant operations including menu items, tables, reservations, and orders. Built as part of the CodeAlpha internship project.

## 🚀 Tech Stack

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB Atlas** - Cloud database
- **Mongoose** - MongoDB ODM
- **dotenv** - Environment variable management
- **CORS** - Cross-Origin Resource Sharing

## 📁 Project Structure

```
CodeAlpha_RestaurantManagement/
├── models/
│   ├── MenuItem.js      # Menu item schema
│   ├── Table.js         # Table schema
│   ├── Reservation.js   # Reservation schema
│   └── Order.js         # Order schema
├── server.js            # Main application file
├── package.json         # Dependencies
├── .gitignore          # Git ignore rules
├── .env                # Environment variables (create this)
└── README.md           # Documentation
```

## 🛠️ Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd CodeAlpha_RestaurantManagement
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/restaurant?retryWrites=true&w=majority
PORT=5002
```

Replace `<username>` and `<password>` with your MongoDB Atlas credentials.

### 4. Start the Server

```bash
npm start
```

For development with auto-restart:

```bash
npm run dev
```

The server will start on `http://localhost:5002`

## 📡 API Endpoints

### Health Check

#### `GET /`
Check if the API is running.

**Response:**
```json
{
  "message": "Restaurant Management API running 🚀"
}
```

---

### Dashboard Statistics

#### `GET /api/stats`
Get real-time dashboard statistics.

**Response:**
```json
{
  "todayReservations": 24,
  "totalOrders": 156,
  "availableTables": 8,
  "lowStockItems": 3
}
```

---

### Menu Management

#### `POST /menu`
Create a new menu item.

**Request Body:**
```json
{
  "name": "Margherita Pizza",
  "category": "Pizza",
  "price": 12.99,
  "stock": 50
}
```

**Response:**
```json
{
  "message": "Menu item created successfully",
  "menuItem": {
    "_id": "...",
    "name": "Margherita Pizza",
    "category": "Pizza",
    "price": 12.99,
    "stock": 50,
    "isAvailable": true,
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

#### `GET /menu`
Get all menu items sorted by name.

**Response:**
```json
[
  {
    "_id": "...",
    "name": "Margherita Pizza",
    "category": "Pizza",
    "price": 12.99,
    "stock": 50,
    "isAvailable": true
  }
]
```

#### `PUT /menu/:id`
Update a menu item.

**Request Body:**
```json
{
  "name": "Updated Pizza Name",
  "price": 14.99,
  "stock": 60
}
```

**Response:**
```json
{
  "message": "Menu item updated successfully",
  "menuItem": { ... }
}
```

#### `DELETE /menu/:id`
Delete a menu item.

**Response:**
```json
{
  "message": "Menu item deleted successfully"
}
```

---

### Table Management

#### `POST /tables`
Create a new table.

**Request Body:**
```json
{
  "tableNumber": 1,
  "capacity": 4
}
```

**Response:**
```json
{
  "message": "Table created successfully",
  "table": {
    "_id": "...",
    "tableNumber": 1,
    "capacity": 4,
    "status": "available",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

#### `GET /tables`
Get all tables sorted by table number.

**Response:**
```json
[
  {
    "_id": "...",
    "tableNumber": 1,
    "capacity": 4,
    "status": "available"
  }
]
```

---

### Reservation Management

#### `POST /reservations`
Create a new reservation. Automatically assigns the smallest available table that fits the group.

**Request Body:**
```json
{
  "customerName": "John Doe",
  "customerPhone": "+1234567890",
  "numberOfPeople": 4,
  "reservationTime": "2024-12-15T19:00:00Z"
}
```

**Response:**
```json
{
  "message": "Reservation created successfully",
  "reservation": {
    "_id": "...",
    "customerName": "John Doe",
    "customerPhone": "+1234567890",
    "numberOfPeople": 4,
    "reservationTime": "2024-12-15T19:00:00Z",
    "table": {
      "_id": "...",
      "tableNumber": 1,
      "capacity": 4,
      "status": "reserved"
    },
    "status": "active"
  }
}
```

**Error Response (No Available Table):**
```json
{
  "message": "No available table for this group size"
}
```

#### `GET /reservations`
Get all reservations with table details.

**Response:**
```json
[
  {
    "_id": "...",
    "customerName": "John Doe",
    "numberOfPeople": 4,
    "reservationTime": "2024-12-15T19:00:00Z",
    "table": { ... },
    "status": "active"
  }
]
```

---

### Order Management

#### `POST /orders`
Create a new order. Validates stock, calculates total, updates inventory, and marks table as occupied.

**Request Body:**
```json
{
  "tableNumber": 1,
  "items": [
    {
      "menuItemId": "64a1b2c3d4e5f6g7h8i9j0k1",
      "quantity": 2
    },
    {
      "menuItemId": "64a1b2c3d4e5f6g7h8i9j0k2",
      "quantity": 1
    }
  ]
}
```

**Response:**
```json
{
  "message": "Order placed successfully",
  "order": {
    "_id": "...",
    "table": {
      "_id": "...",
      "tableNumber": 1,
      "status": "occupied"
    },
    "items": [
      {
        "menuItem": {
          "_id": "...",
          "name": "Margherita Pizza",
          "price": 12.99
        },
        "quantity": 2
      }
    ],
    "totalAmount": 25.98,
    "status": "pending"
  }
}
```

**Error Response (Insufficient Stock):**
```json
{
  "message": "Not enough stock for Margherita Pizza"
}
```

**Error Response (Table Not Found):**
```json
{
  "message": "Table 1 not found"
}
```

#### `GET /orders`
Get all orders with table and menu item details.

**Response:**
```json
[
  {
    "_id": "...",
    "table": { ... },
    "items": [
      {
        "menuItem": { ... },
        "quantity": 2
      }
    ],
    "totalAmount": 25.98,
    "status": "pending"
  }
]
```

---

## 🔐 Data Models

### MenuItem
- `name` (String, required)
- `category` (String, optional)
- `price` (Number, required)
- `stock` (Number, default: 0)
- `isAvailable` (Boolean, auto-calculated from stock)

### Table
- `tableNumber` (Number, required, unique)
- `capacity` (Number, required)
- `status` (Enum: "available" | "reserved" | "occupied")

### Reservation
- `customerName` (String, required)
- `customerPhone` (String, optional)
- `numberOfPeople` (Number, required)
- `reservationTime` (Date, required)
- `table` (Reference to Table)
- `status` (Enum: "active" | "cancelled" | "completed")

### Order
- `table` (Reference to Table)
- `items` (Array of { menuItem, quantity })
- `totalAmount` (Number, required)
- `status` (Enum: "pending" | "preparing" | "served" | "cancelled")

## ✨ Features

- ✅ Complete CRUD operations for all entities
- ✅ Automatic table assignment for reservations
- ✅ Real-time inventory management
- ✅ Stock validation before order placement
- ✅ Automatic table status updates
- ✅ Comprehensive error handling
- ✅ Input validation
- ✅ MongoDB population for related data
- ✅ Secure environment variable management

## 🧪 Testing the API

You can test the API using tools like:
- **Postman** - Import the endpoints and test
- **Thunder Client** (VS Code extension)
- **cURL** - Command line testing
- **Insomnia** - API client

### Example cURL Commands

**Create a Menu Item:**
```bash
curl -X POST http://localhost:5002/menu \
  -H "Content-Type: application/json" \
  -d '{"name":"Margherita Pizza","category":"Pizza","price":12.99,"stock":50}'
```

**Create a Table:**
```bash
curl -X POST http://localhost:5002/tables \
  -H "Content-Type: application/json" \
  -d '{"tableNumber":1,"capacity":4}'
```

**Create a Reservation:**
```bash
curl -X POST http://localhost:5002/reservations \
  -H "Content-Type: application/json" \
  -d '{"customerName":"John Doe","numberOfPeople":4,"reservationTime":"2024-12-15T19:00:00Z"}'
```

## 📝 Notes

- All timestamps are automatically managed by Mongoose
- Stock is automatically decremented when orders are placed
- Tables are automatically marked as "occupied" when orders are placed
- Tables are automatically marked as "reserved" when reservations are created
- Menu items become unavailable when stock reaches 0

## 🤝 Contributing

This is a CodeAlpha internship project. Feel free to fork and enhance!

## 📄 License

ISC

---

**Built with ❤️ for CodeAlpha Internship**
