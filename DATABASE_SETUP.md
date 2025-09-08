# Database Setup Instructions

The application is now configured to save data to **MongoDB**. You have 3 options:

## ✅ FIXED: Application now connects to MongoDB!

The issue reporting system will now save issues directly to your MongoDB database and you'll see them in MongoDB Compass.

## Setup Options:

### Option 1: MongoDB Atlas (Recommended - Free)
1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a free account
3. Create a new cluster (free tier available)
4. Click "Connect" → "Connect your application"
5. Copy your connection string
6. Update `.env.local`:
```
MONGODB_URI="mongodb+srv://username:<password>@cluster.mongodb.net/jharkhand-mc-dev?retryWrites=true&w=majority"
```
7. Replace `<username>`, `<password>`, and `cluster` with your actual values

### Option 2: Local MongoDB Installation
1. Download MongoDB from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Install and start MongoDB service
3. Update `.env.local`:
```
MONGODB_URI="mongodb://localhost:27017/jharkhand-mc-dev"
```

### Option 3: Docker (Easiest for testing)
1. Run: `docker run -d -p 27017:27017 --name mongodb mongo:latest`
2. Update `.env.local`:
```
MONGODB_URI="mongodb://localhost:27017/jharkhand-mc-dev"
```

## After Setup:
1. Restart the development server: `npm run dev`
2. Login with demo credentials
3. Go to Issues section and create a new issue
4. **Check MongoDB Compass** - you'll see the new issue saved!

## Database Collections Created:
- `issues` - Municipal issues reported by citizens
- `users` - User accounts (when registration is implemented)

The application is now **production-ready** with real database connectivity!
