require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Import models
const MenuItem = require('./models/MenuItem');
const Table = require('./models/Table');
const Reservation = require('./models/Reservation');
const Order = require('./models/Order');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve static files

// MongoDB Connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB connected successfully');
    } catch (err) {
        console.error('❌ MongoDB connection error:', err.message);
        process.exit(1);
    }
};

connectDB();

// ==================== ROUTES ====================

// Health Check
app.get('/', (req, res) => {
    res.json({ message: 'Restaurant Management API running 🚀' });
});

// ==================== DASHBOARD STATS ====================

app.get('/api/stats', async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayReservations = await Reservation.countDocuments({
            reservationTime: { $gte: today },
            status: 'active'
        });

        const totalOrders = await Order.countDocuments();

        const availableTables = await Table.countDocuments({ status: 'available' });

        const lowStockItems = await MenuItem.countDocuments({ stock: { $lte: 10, $gt: 0 } });

        res.json({
            todayReservations,
            totalOrders,
            availableTables,
            lowStockItems
        });
    } catch (err) {
        console.error('Error fetching stats:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// ==================== MENU ROUTES ====================

// Create Menu Item
app.post('/menu', async (req, res) => {
    try {
        const { name, category, price, stock } = req.body;

        if (!name || price === undefined) {
            return res.status(400).json({ message: 'Name and price are required' });
        }

        const menuItem = new MenuItem({
            name,
            category,
            price,
            stock: stock !== undefined ? stock : 0,
        });

        await menuItem.save();
        res.status(201).json({ message: 'Menu item created successfully', menuItem });
    } catch (err) {
        console.error('Error creating menu item:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// Get All Menu Items
app.get('/menu', async (req, res) => {
    try {
        const menuItems = await MenuItem.find().sort({ name: 1 });
        res.json(menuItems);
    } catch (err) {
        console.error('Error fetching menu items:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// Update Menu Item
app.put('/menu/:id', async (req, res) => {
    try {
        const { name, category, price, stock } = req.body;

        const menuItem = await MenuItem.findById(req.params.id);
        if (!menuItem) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        if (name) menuItem.name = name;
        if (category !== undefined) menuItem.category = category;
        if (price !== undefined) menuItem.price = price;
        if (stock !== undefined) menuItem.stock = stock;

        await menuItem.save();
        res.json({ message: 'Menu item updated successfully', menuItem });
    } catch (err) {
        console.error('Error updating menu item:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// Delete Menu Item
app.delete('/menu/:id', async (req, res) => {
    try {
        const menuItem = await MenuItem.findByIdAndDelete(req.params.id);
        if (!menuItem) {
            return res.status(404).json({ message: 'Menu item not found' });
        }
        res.json({ message: 'Menu item deleted successfully' });
    } catch (err) {
        console.error('Error deleting menu item:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// ==================== TABLE ROUTES ====================

// Create Table
app.post('/tables', async (req, res) => {
    try {
        const { tableNumber, capacity } = req.body;

        if (!tableNumber || !capacity) {
            return res.status(400).json({ message: 'Table number and capacity are required' });
        }

        const existingTable = await Table.findOne({ tableNumber });
        if (existingTable) {
            return res.status(400).json({ message: `Table ${tableNumber} already exists` });
        }

        const table = new Table({ tableNumber, capacity });
        await table.save();

        res.status(201).json({ message: 'Table created successfully', table });
    } catch (err) {
        console.error('Error creating table:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// Get All Tables
app.get('/tables', async (req, res) => {
    try {
        const tables = await Table.find().sort({ tableNumber: 1 });
        res.json(tables);
    } catch (err) {
        console.error('Error fetching tables:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// Update Table Status
app.put('/tables/:id', async (req, res) => {
    try {
        const { status, capacity } = req.body;

        const table = await Table.findById(req.params.id);
        if (!table) {
            return res.status(404).json({ message: 'Table not found' });
        }

        if (status) table.status = status;
        if (capacity) table.capacity = capacity;

        await table.save();
        res.json({ message: 'Table updated successfully', table });
    } catch (err) {
        console.error('Error updating table:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// Delete Table
app.delete('/tables/:id', async (req, res) => {
    try {
        const table = await Table.findByIdAndDelete(req.params.id);
        if (!table) {
            return res.status(404).json({ message: 'Table not found' });
        }
        res.json({ message: 'Table deleted successfully' });
    } catch (err) {
        console.error('Error deleting table:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// ==================== RESERVATION ROUTES ====================

// Create Reservation
app.post('/reservations', async (req, res) => {
    try {
        const { customerName, customerPhone, numberOfPeople, reservationTime } = req.body;

        if (!customerName || !numberOfPeople || !reservationTime) {
            return res.status(400).json({
                message: 'Customer name, number of people, and reservation time are required',
            });
        }

        // Find the smallest available table that can accommodate the group
        const availableTable = await Table.findOne({
            capacity: { $gte: numberOfPeople },
            status: 'available',
        }).sort({ capacity: 1 });

        if (!availableTable) {
            return res.status(400).json({
                message: 'No available table for this group size',
            });
        }

        // Create reservation
        const reservation = new Reservation({
            customerName,
            customerPhone,
            numberOfPeople,
            reservationTime,
            table: availableTable._id,
        });

        await reservation.save();

        // Update table status
        availableTable.status = 'reserved';
        await availableTable.save();

        const populatedReservation = await Reservation.findById(reservation._id).populate('table');

        res.status(201).json({
            message: 'Reservation created successfully',
            reservation: populatedReservation,
        });
    } catch (err) {
        console.error('Error creating reservation:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// Get All Reservations
app.get('/reservations', async (req, res) => {
    try {
        const reservations = await Reservation.find().populate('table').sort({ reservationTime: 1 });
        res.json(reservations);
    } catch (err) {
        console.error('Error fetching reservations:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// Update Reservation Status
app.put('/reservations/:id', async (req, res) => {
    try {
        const { status } = req.body;

        const reservation = await Reservation.findById(req.params.id).populate('table');
        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found' });
        }

        reservation.status = status;
        await reservation.save();

        // If cancelled or completed, make table available
        if (status === 'cancelled' || status === 'completed') {
            const table = await Table.findById(reservation.table._id);
            if (table) {
                table.status = 'available';
                await table.save();
            }
        }

        res.json({ message: 'Reservation updated successfully', reservation });
    } catch (err) {
        console.error('Error updating reservation:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// Delete Reservation
app.delete('/reservations/:id', async (req, res) => {
    try {
        const reservation = await Reservation.findById(req.params.id);
        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found' });
        }

        // Make table available again
        const table = await Table.findById(reservation.table);
        if (table && table.status === 'reserved') {
            table.status = 'available';
            await table.save();
        }

        await Reservation.findByIdAndDelete(req.params.id);
        res.json({ message: 'Reservation deleted successfully' });
    } catch (err) {
        console.error('Error deleting reservation:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// ==================== ORDER ROUTES ====================

// Create Order
app.post('/orders', async (req, res) => {
    try {
        const { tableNumber, items } = req.body;

        if (!tableNumber || !items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: 'Table number and items array are required',
            });
        }

        // Find table
        const table = await Table.findOne({ tableNumber });
        if (!table) {
            return res.status(404).json({ message: `Table ${tableNumber} not found` });
        }

        // Validate items and calculate total
        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const { menuItemId, quantity } = item;

            if (!menuItemId || !quantity || quantity < 1) {
                return res.status(400).json({
                    message: 'Each item must have a valid menuItemId and quantity',
                });
            }

            const menuItem = await MenuItem.findById(menuItemId);
            if (!menuItem) {
                return res.status(404).json({
                    message: `Menu item with ID ${menuItemId} not found`,
                });
            }

            // Check stock
            if (menuItem.stock < quantity) {
                return res.status(400).json({
                    message: `Not enough stock for ${menuItem.name}`,
                });
            }

            // Add to order items
            orderItems.push({
                menuItem: menuItem._id,
                quantity,
            });

            // Calculate total
            totalAmount += menuItem.price * quantity;

            // Update stock
            menuItem.stock -= quantity;
            if (menuItem.stock <= 0) {
                menuItem.stock = 0;
                menuItem.isAvailable = false;
            }
            await menuItem.save();
        }

        // Create order
        const order = new Order({
            table: table._id,
            items: orderItems,
            totalAmount,
        });

        await order.save();

        // Update table status
        table.status = 'occupied';
        await table.save();

        // Populate order details
        const populatedOrder = await Order.findById(order._id)
            .populate('table')
            .populate('items.menuItem');

        res.status(201).json({
            message: 'Order placed successfully',
            order: populatedOrder,
        });
    } catch (err) {
        console.error('Error creating order:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// Get All Orders
app.get('/orders', async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('table')
            .populate('items.menuItem')
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        console.error('Error fetching orders:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// Update Order Status
app.put('/orders/:id', async (req, res) => {
    try {
        const { status } = req.body;

        const order = await Order.findById(req.params.id).populate('table');
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        order.status = status;
        await order.save();

        // If order is served or cancelled, make table available
        if (status === 'served' || status === 'cancelled') {
            const table = await Table.findById(order.table._id);
            if (table) {
                table.status = 'available';
                await table.save();
            }
        }

        const populatedOrder = await Order.findById(order._id)
            .populate('table')
            .populate('items.menuItem');

        res.json({ message: 'Order updated successfully', order: populatedOrder });
    } catch (err) {
        console.error('Error updating order:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// Delete Order
app.delete('/orders/:id', async (req, res) => {
    try {
        const order = await Order.findByIdAndDelete(req.params.id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        res.json({ message: 'Order deleted successfully' });
    } catch (err) {
        console.error('Error deleting order:', err);
        res.status(500).json({ message: err.message || 'Server error' });
    }
});

// ==================== SERVER START ====================

const PORT = process.env.PORT || 5002;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📍 API endpoint: http://localhost:${PORT}`);
});
