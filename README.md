# JanSetu - Municipal Services Platform

A comprehensive Next.js-based municipal services platform for citizen engagement and issue management. Built for the Jharkhand Municipal Corporation to streamline civic services and improve citizen-government interaction.

## 🌟 Features

### Core Functionality
- **Issue Tracking System** - Citizens can report municipal issues with location and image attachments
- **Dashboard Analytics** - Real-time KPIs and municipal service metrics
- **User Management** - Role-based access control (Admin, Manager, Staff, User)
- **Community Engagement** - Forums, events calendar, and volunteer hub
- **GIS Integration** - Interactive maps for issue visualization and management
- **AI-Powered Chatbot** - Automated citizen assistance and query resolution

### Technical Stack
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: NextAuth.js with JWT
- **UI Components**: Tailwind CSS + Radix UI + Shadcn/ui
- **File Uploads**: Local storage with UUID naming
- **Maps**: Leaflet with React-Leaflet
- **AI Integration**: Google Generative AI (Gemini)
- **Charts**: Recharts for analytics visualization

## 🚀 Quick Setup

### Prerequisites
- Node.js 18+ installed
- MongoDB database (local or MongoDB Atlas)
- Git for version control

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/SIH-BIT/jansetu.git
   cd jansetu
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   
   The `.env.local` file is already configured with default values. Update the following:
   
   ```env
   # Database Configuration
   MONGODB_URI="your-mongodb-connection-string"
   
   # NextAuth Configuration
   NEXTAUTH_SECRET="your-secret-key-here"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_URL_INTERNAL="http://localhost:3000"
   
   # AI Configuration (Optional)
   GOOGLE_GENERATIVE_AI_API_KEY="your-gemini-api-key-here"
   
   # Email Configuration (Optional)
   EMAIL_FROM="noreply@jharkhandmc.gov.in"
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="587"
   SMTP_USER="your-email@gmail.com"
   SMTP_PASSWORD="your-app-password"
   ```

4. **Database Setup**
   
   Choose one of the following options:
   
   **Option A: MongoDB Atlas (Recommended)**
   - Create account at [MongoDB Atlas](https://cloud.mongodb.com)
   - Create a free cluster
   - Get connection string and update `MONGODB_URI`
   
   **Option B: Local MongoDB**
   ```bash
   # Install MongoDB locally or use Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```
   
   **Option C: Docker Compose**
   ```bash
   # Use the included docker-compose.yml (if available)
   docker-compose up -d
   ```

5. **Start the application**
   ```bash
   # Development mode
   npm run dev
   
   # Production build
   npm run build
   npm run start
   ```

6. **Access the application**
   - Open [http://localhost:3000](http://localhost:3000)
   - Login with demo credentials (see below)

## 🔐 Demo Credentials

The application includes demo authentication for testing:

- **Admin**: `admin@jharkhandmc.gov.in` / `demo123`
- **Manager**: `manager@jharkhandmc.gov.in` / `demo123`
- **Staff**: `staff@jharkhandmc.gov.in` / `demo123`

## 📁 Project Structure

```
jansetu/
├── app/                     # Next.js App Router
│   ├── api/                 # API routes
│   ├── dashboard/           # Dashboard pages
│   ├── issues/              # Issue management
│   ├── analytics/           # Analytics pages
│   └── community/           # Community features
├── components/              # React components
│   ├── ui/                  # Base UI components
│   ├── auth/                # Authentication components
│   ├── dashboard/           # Dashboard components
│   └── issues/              # Issue-related components
├── lib/                     # Utility libraries
│   ├── models/              # Database models
│   ├── services/            # Business logic
│   └── utils/               # Helper functions
├── hooks/                   # Custom React hooks
├── types/                   # TypeScript type definitions
├── public/                  # Static assets
│   └── uploads/             # File uploads directory
└── docs/                    # Additional documentation
```

## 🛠️ Development

### Available Scripts

```bash
# Development with hot reload
npm run dev

# Development with Turbopack (faster)
npm run dev:turbo

# Build for production
npm run build

# Start production server
npm run start

# Lint code
npm run lint
```

### Key Features Implementation

#### Issue Management System
- Citizens can report issues with location, images, and descriptions
- Staff can track, assign, and resolve issues
- Real-time status updates and timeline tracking
- File upload system with image preview

#### Role-Based Access Control
- **Admin**: Full system access, user management, settings
- **Manager**: Oversight, analytics, staff management
- **Staff**: Issue resolution, basic analytics
- **User**: Issue creation and tracking

#### Dashboard Analytics
- Real-time KPI cards (issues, resolution rate, response time)
- Interactive charts and graphs
- Filterable data by date range, category, status
- Export functionality for reports

#### File Upload System
- Secure file storage in `public/uploads/`
- Support for images (JPEG, PNG, GIF, WebP) and documents (PDF, DOC)
- UUID-based naming for security
- 10MB per file, 5 files per upload limit

## 🔒 Security Features

### Authentication & Authorization
- JWT-based authentication with NextAuth.js
- Role-based permission system
- Protected routes and API endpoints
- Email verification system (configurable)

### File Security
- File type validation
- Size restrictions
- UUID-based file naming
- Upload directory protection

### Data Protection
- Environment variables for sensitive data
- MongoDB connection security
- CSRF protection
- Input validation and sanitization

## 📊 Database Schema

### User Model
```typescript
{
  name: string,
  email: string,
  password: string, // Hashed with bcrypt
  role: 'admin' | 'manager' | 'staff' | 'user',
  isVerified: boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Issue Model
```typescript
{
  title: string,
  description: string,
  category: string,
  priority: 'low' | 'medium' | 'high' | 'urgent',
  status: 'open' | 'in-progress' | 'resolved' | 'closed',
  location: { lat: number, lng: number, address: string },
  images: string[], // File URLs
  reportedBy: ObjectId,
  assignedTo: ObjectId,
  resolutionDetails: {
    description: string,
    resolutionImages: string[],
    resolvedBy: ObjectId,
    resolvedAt: Date
  },
  timeline: [{ action: string, user: ObjectId, date: Date }],
  createdAt: Date,
  updatedAt: Date
}
```

## 🔧 Configuration

### Environment Variables

**Required:**
- `MONGODB_URI` - MongoDB connection string
- `NEXTAUTH_SECRET` - JWT signing secret
- `NEXTAUTH_URL` - Application base URL

**Optional:**
- `GOOGLE_GENERATIVE_AI_API_KEY` - For AI chatbot
- `SMTP_*` - For email notifications
- `CLOUDINARY_*` - For cloud file storage (future)

### Feature Toggles

Enable/disable features in `lib/env.ts`:
```typescript
export const FEATURES = {
  EMAIL_VERIFICATION: false, // Currently disabled for development
  AI_CHATBOT: true,
  FILE_UPLOADS: true,
  GIS_MAPPING: true,
  ANALYTICS: true
};
```

## 🚀 Deployment

### Production Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Set production environment variables**
   ```bash
   # Update .env.production or deployment platform
   MONGODB_URI="production-mongodb-uri"
   NEXTAUTH_SECRET="secure-production-secret"
   NEXTAUTH_URL="https://your-domain.com"
   ```

3. **Deploy to platform**
   - **Vercel**: Connect GitHub repo for automatic deployment
   - **Railway**: `railway up`
   - **Docker**: Use provided Dockerfile
   - **PM2**: For Node.js servers

### Docker Deployment

```bash
# Build Docker image
docker build -t jansetu .

# Run container
docker run -p 3000:3000 -e MONGODB_URI="your-uri" jansetu
```

### Production Considerations

- Use cloud file storage (AWS S3, Cloudinary)
- Set up CDN for static assets
- Configure proper SMTP for emails
- Set up monitoring and logging
- Regular database backups
- SSL certificate setup

## 🧪 Testing

### Running Tests
```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

### Test Coverage
- Authentication flows
- Issue CRUD operations
- Permission system
- File upload functionality
- API endpoints

## 📈 Performance

### Optimization Features
- Next.js App Router with automatic code splitting
- Image optimization with Next.js Image component
- Lazy loading of components
- Efficient database queries with Mongoose
- Caching strategies for static data

### Monitoring
- Built-in analytics dashboard
- Performance metrics tracking
- Error logging and reporting
- User activity monitoring

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Use ESLint and Prettier for code formatting
- Write unit tests for new features
- Update documentation for API changes
- Follow conventional commit messages

## 🐛 Troubleshooting

### Common Issues

**MongoDB Connection Error**
- Verify `MONGODB_URI` in `.env.local`
- Check network connectivity
- Ensure MongoDB service is running

**Login Redirect Issues**
- Verify `NEXTAUTH_URL` configuration
- Check browser console for errors
- Clear browser cache and cookies

**File Upload Failures**
- Check file size (10MB limit)
- Verify file type is allowed
- Ensure `public/uploads/` directory exists

**Build Errors**
- Run `npm install` to update dependencies
- Check Node.js version compatibility
- Clear `.next` directory and rebuild

### Debug Mode

Enable debug logging:
```bash
# Set debug environment variable
DEBUG=jansetu:* npm run dev
```

## 📞 Support

- **Documentation**: Check `/docs` directory for detailed guides
- **Issues**: Report bugs on GitHub Issues
- **Discussions**: Use GitHub Discussions for questions
- **Email**: Contact development team for urgent issues

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Vercel for hosting and deployment tools
- MongoDB for the database solution
- All contributors and testers

---

**Built with ❤️ for better civic engagement in Jharkhand**
