const mongoose = require('mongoose');
require('dotenv').config();
const MenuItem = require('./models/MenuItem');
const Table = require('./models/Table');

const menuItems = [
    { name: "Classic Burger", category: "Main Course", price: 12.99, stock: 50 },
    { name: "Margherita Pizza", category: "Main Course", price: 14.50, stock: 40 },
    { name: "Caesar Salad", category: "Appetizer", price: 9.99, stock: 30 },
    { name: "Chocolate Lava Cake", category: "Dessert", price: 8.50, stock: 20 },
    { name: "Iced Tea", category: "Beverage", price: 3.50, stock: 100 },
    { name: "Grilled Salmon", category: "Main Course", price: 18.99, stock: 15 },
    { name: "Vegetable Soup", category: "Appetizer", price: 6.50, stock: 25 },
    { name: "Tiramisu", category: "Dessert", price: 9.00, stock: 10 }
];

const tables = [
    { tableNumber: 1, capacity: 2, status: 'available' },
    { tableNumber: 2, capacity: 2, status: 'occupied' },
    { tableNumber: 3, capacity: 4, status: 'available' },
    { tableNumber: 4, capacity: 4, status: 'reserved' },
    { tableNumber: 5, capacity: 6, status: 'available' },
    { tableNumber: 6, capacity: 8, status: 'available' }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB...');

        // Clear existing data
        await MenuItem.deleteMany({});
        await Table.deleteMany({});
        console.log('Cleared existing Menu Items and Tables...');

        // Insert new data
        await MenuItem.insertMany(menuItems);
        await Table.insertMany(tables);
        console.log('Database seeded successfully!');

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedDB();
