# 🚀 Quick Start Guide

## Step 1: Install Dependencies (Already Done ✅)

```bash
npm install
```

## Step 2: Set Up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account or sign in
3. Create a new cluster (free tier is fine)
4. Click "Connect" → "Connect your application"
5. Copy the connection string

## Step 3: Configure Environment Variables

Create a `.env` file in the root directory:

```bash
# Copy the example file
cp .env.example .env
```

Then edit `.env` and add your MongoDB Atlas connection string:

```env
MONGO_URI=mongodb+srv://yourUsername:yourPassword@cluster0.xxxxx.mongodb.net/restaurant?retryWrites=true&w=majority
PORT=5002
```

## Step 4: Start the Server

```bash
npm start
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on port 5002
📍 API endpoint: http://localhost:5002
```

## Step 5: Test the API

Open your browser and go to:
```
http://localhost:5002
```

You should see:
```json
{
  "message": "Restaurant Management API running 🚀"
}
```

## Step 6: Test with Sample Data

### Create a Menu Item
```bash
curl -X POST http://localhost:5002/menu -H "Content-Type: application/json" -d "{\"name\":\"Margherita Pizza\",\"category\":\"Pizza\",\"price\":12.99,\"stock\":50}"
```

### Create a Table
```bash
curl -X POST http://localhost:5002/tables -H "Content-Type: application/json" -d "{\"tableNumber\":1,\"capacity\":4}"
```

### View All Menu Items
```bash
curl http://localhost:5002/menu
```

### View All Tables
```bash
curl http://localhost:5002/tables
```

## 🎉 You're All Set!

Your Restaurant Management System backend is now running. Check the README.md for complete API documentation.

## 📱 Recommended Tools for Testing

- **Postman** - https://www.postman.com/
- **Thunder Client** (VS Code Extension)
- **Insomnia** - https://insomnia.rest/

## 🐛 Troubleshooting

**MongoDB Connection Error?**
- Check your `.env` file has the correct MONGO_URI
- Make sure your IP address is whitelisted in MongoDB Atlas
- Verify your username and password are correct

**Port Already in Use?**
- Change the PORT in `.env` to a different number (e.g., 5003)

**Module Not Found?**
- Run `npm install` again
