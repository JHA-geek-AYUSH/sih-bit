# Quick Setup Guide

This guide will help you get the Jharkhand Municipal Corporation Portal running locally.

## Prerequisites

- Node.js 18+ installed
- MongoDB database (local installation or MongoDB Atlas)

## Setup Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Setup

**Option A: MongoDB Atlas (Recommended)**
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in `.env.local`

**Option B: Local MongoDB**
```bash
# Install MongoDB locally (Windows)
# Download from https://www.mongodb.com/try/download/community

# Or use Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 3. Environment Variables
The `.env.local` file is already configured with default values:
- `MONGODB_URI` - Update with your MongoDB connection string
- `NEXTAUTH_SECRET` - Change for production use
- Other variables are optional for basic functionality

### 4. Run the Application

**Development Mode:**
```bash
npm run dev
```
Application will be available at http://localhost:3000

**Production Build:**
```bash
npm run build
npm run start
```

## Default Demo Credentials

The application includes demo authentication with these credentials:

- **Admin:** admin@jharkhandmc.gov.in / demo123
- **Manager:** manager@jharkhandmc.gov.in / demo123
- **Staff:** staff@jharkhandmc.gov.in / demo123

## Application Features

✅ **Working Features:**
- Authentication system (NextAuth.js with demo credentials)
- Role-based access control (Admin, Manager, Staff)
- Dashboard with municipal KPIs
- Issue tracking system
- Community engagement features
- Analytics and reporting
- AI Chatbot (rule-based)
- Responsive UI with Tailwind CSS

## Development Status

✅ **Completed:**
- Database architecture fixed (Mongoose + MongoDB)
- Authentication system working
- All dependencies properly installed
- Build system working
- Environment variables configured

⚠️ **Notes:**
- Currently uses mock data for demonstration
- Database models are ready but not populated
- AI chatbot uses rule-based responses (prepared for AI integration)

## Next Steps for Production

1. Set up MongoDB database with real data
2. Replace mock authentication with real user data
3. Configure email services for notifications
4. Set up Google AI API for chatbot functionality
5. Deploy to production environment

## Troubleshooting

**Common Issues:**
- If you get MongoDB connection errors, ensure your MongoDB URI is correct
- For NextAuth errors, verify your NEXTAUTH_SECRET is set
- Build errors usually indicate missing dependencies - run `npm install`

**Support:**
- Check the `WARP.md` file for detailed architecture information
- Review console logs for specific error messages
