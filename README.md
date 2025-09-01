# SAR PMO Portal Backend

## Overview
This is the backend service for the SAR PMO Portal, built with Node.js, Express, and MongoDB. It provides RESTful APIs for comprehensive project management including user management, company management, document management, roles, authentication, and localization (English/Arabic). The backend is designed to be run locally or in Docker, and supports production and development environments.

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js (v18+)** and **npm (v8+)**
- **MongoDB (v5+)** (local or cloud instance)
- **Git** with SSH access to GitLab
- **Docker & Docker Compose** (for containerized setup)

### System Requirements
- **RAM**: Minimum 4GB, Recommended 8GB
- **Storage**: Minimum 10GB free space
- **Network**: Stable internet connection for dependencies and file uploads

## Architecture
- **Node.js/Express**: REST API server with comprehensive middleware
- **MongoDB**: Database for users, companies, roles, documents, categories
- **Mongoose**: ODM for MongoDB with advanced schemas
- **i18n**: Localization (English/Arabic) with dynamic language switching
- **JWT**: Secure authentication with role-based access control
- **Multer**: File uploads with validation and S3/OCI Object Storage support
- **Swagger/OpenAPI**: Comprehensive API documentation
- **Docker**: Containerization with optimized build process
- **ESLint**: Code quality and consistency

## Project Structure
```
project-root/
├── app/
│   ├── controllers/         # Route controllers with error handling
│   ├── data-db/             # MongoDB connection with pooling
│   ├── helpers/             # Helper functions and utilities
│   ├── locales/             # Localization files (en.json, ar.json)
│   ├── middlewares/         # Express middlewares (auth, validation)
│   ├── models/              # Mongoose models with validation
│   ├── routes/v1/           # API routes with Swagger docs
│   ├── services/            # Business logic and data processing
│   ├── startup/             # Database seeders and initialization
│   └── utils/               # Utilities (file upload, validation)
├── uploads/                 # Uploaded files storage
├── config/                  # Configuration files
├── Dockerfile               # Optimized Docker build file
├── compose.yaml             # Docker Compose with environment setup
├── package.json             # NPM dependencies and scripts
└── README.md                # This file
```

## Features

### 🔐 Authentication & Authorization
- JWT-based authentication with secure token management
- Role-based access control (Super Admin, Admin, User)
- Middleware for route protection
- Session management and token refresh

### 👥 User Management
- Complete CRUD operations for users
- Profile picture upload with S3/OCI Object Storage
- Bulk operations (delete, status toggle)
- Advanced filtering and search capabilities
- User statistics and analytics

### 🏢 Company Management
- Full company lifecycle management
- Multi-language support (Arabic/English names)
- Contact information and address management
- Bulk operations and status management


### 📄 Document Management
- File upload with validation
- Document categorization
- Version control and revision tracking
- Evidence management system

### 🌐 Localization
- Complete Arabic/English support
- Dynamic language switching
- Tajawal font integration for Arabic text
- RTL layout support

### 🔧 Technical Features
- Comprehensive API documentation with Swagger
- File upload with size and type validation
- Error handling and logging
- Database seeding for development
- Environment-based configuration

## 🛠️ Installation & Setup

### Option 1: Local Development Setup

#### Step 1: Clone and Setup
```bash
# Clone the repository
git clone ssh://git@gitlab.wulooj.com:1394/development/sar-pmo-portal-backend.git
cd sar-pmo-portal-backend

# Install dependencies
npm install
```

#### Step 2: Environment Configuration
Create a `.env` file in the root directory:

```env
# ========================================
# SERVER CONFIGURATION
# ========================================
PORT=5000
NODE_ENV=development

# ========================================
# DATABASE CONFIGURATION
# ========================================
MONGODB_URI=mongodb://localhost:27017/pmo_portal_db

# ========================================
# AUTHENTICATION CONFIGURATION
# ========================================
JWT_SECRET=your_secure_jwt_secret_here_minimum_32_characters
JWT_EXPIRES_IN=7d

# ========================================
# FILE UPLOAD CONFIGURATION (S3/OCI Object Storage)
# ========================================
OCI_BUCKET=sar-pmo-staging
OCI_ENDPOINT=https://axurcewxbp1i.compat.objectstorage.me-riyadh-1.oraclecloud.com
OCI_DEFAULT_REGION=me-riyadh-1
OCI_ACCESS_KEY_ID=your_access_key_id
OCI_SECRET_ACCESS_KEY=your_secret_access_key

# ========================================
# LOCALIZATION CONFIGURATION
# ========================================
DEFAULT_LOCALE=en
```

#### Step 3: Database Setup
```bash
# Start MongoDB (if running locally)
# On Windows: Start MongoDB service
# On macOS: brew services start mongodb-community
# On Linux: sudo systemctl start mongod

# Seed the database with demo data
npm run seed
```

#### Step 4: Start the Server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

#### Step 5: Verify Installation
```bash
# Test the API health endpoint
curl http://localhost:5000/api/health

# Check API documentation
open http://localhost:5000/api-docs
```

### Option 2: Docker Setup (Recommended for New Developers)

#### Prerequisites
- Docker Desktop installed and running
- Docker Compose v2+

#### Quick Start with Docker
```bash
# Clone the repository
git clone ssh://git@gitlab.wulooj.com:1394/development/sar-pmo-portal-backend.git
cd sar-pmo-portal-backend

# Start all services (Backend + MongoDB)
docker compose up --build

# Access the API
curl http://localhost:5000/api/health

# View logs
docker compose logs -f
```

#### Docker Services
The `compose.yaml` includes:
- **Backend API** on port `5000`
- **MongoDB** on port `27017`
- **Persistent storage** for database
- **Environment variables** pre-configured

#### Docker Commands
```bash
# Start services
docker compose up

# Start in background
docker compose up -d

# Stop services
docker compose down

# Rebuild and start
docker compose up --build

# View logs
docker compose logs -f sar-pmo-portal-backend

# Access MongoDB shell
docker compose exec mongo mongosh -u admin -p password
```

## Environment Configuration Guide

### 🔧 Local Development Environment

#### Required Environment Variables
| Variable | Value | Description |
|----------|-------|-------------|
| `PORT` | `5000` | Backend server port |
| `NODE_ENV` | `development` | Environment mode |
| `MONGODB_URI` | `mongodb://localhost:27017/pmo_portal_db` | Local MongoDB connection |
| `JWT_SECRET` | `your_secure_secret_here` | JWT signing secret (min 32 chars) |
| `JWT_EXPIRES_IN` | `7d` | Token expiration time |

#### Optional Environment Variables
| Variable | Value | Description |
|----------|-------|-------------|
| `OCI_BUCKET` | `sar-pmo-staging` | Object storage bucket name |
| `OCI_ENDPOINT` | `https://axurcewxbp1i.compat.objectstorage.me-riyadh-1.oraclecloud.com` | OCI Object Storage endpoint |
| `OCI_DEFAULT_REGION` | `me-riyadh-1` | OCI region |
| `OCI_ACCESS_KEY_ID` | `your_access_key` | OCI access key |
| `OCI_SECRET_ACCESS_KEY` | `your_secret_key` | OCI secret key |
| `DEFAULT_LOCALE` | `en` | Default language |

### 🌐 Staging Environment

#### Required Environment Variables
| Variable | Value | Description |
|----------|-------|-------------|
| `PORT` | `5000` | Backend server port |
| `NODE_ENV` | `staging` | Environment mode |
| `MONGODB_URI` | `mongodb://your-staging-mongodb-uri` | Staging MongoDB connection |
| `JWT_SECRET` | `your_staging_secret_here` | JWT signing secret (min 32 chars) |
| `JWT_EXPIRES_IN` | `7d` | Token expiration time |

#### Optional Environment Variables
| Variable | Value | Description |
|----------|-------|-------------|
| `OCI_BUCKET` | `sar-pmo-staging` | Object storage bucket name |
| `OCI_ENDPOINT` | `https://axurcewxbp1i.compat.objectstorage.me-riyadh-1.oraclecloud.com` | OCI Object Storage endpoint |
| `OCI_DEFAULT_REGION` | `me-riyadh-1` | OCI region |
| `OCI_ACCESS_KEY_ID` | `your_staging_access_key` | OCI access key |
| `OCI_SECRET_ACCESS_KEY` | `your_staging_secret_key` | OCI secret key |
| `DEFAULT_LOCALE` | `en` | Default language |

## API Endpoints

### Base URL
- **Local Development**: `http://localhost:5000/api`
- **Docker Setup**: `http://localhost:5000/api`
- **Staging Environment**: `https://sar-stg-pmo-portal-api.wulooj.com/api`

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile

### Users
- `GET /api/users` - Get all users with pagination
- `POST /api/users` - Create new user
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `DELETE /api/users/bulk-delete` - Bulk delete users
- `PUT /api/users/bulk/toggle-activity` - Bulk status toggle

### Companies
- `GET /api/companies` - Get all companies
- `POST /api/companies` - Create company
- `GET /api/companies/:id` - Get company by ID
- `PUT /api/companies/:id` - Update company
- `DELETE /api/companies/:id` - Delete company


### Documents
- `GET /api/documents` - Get all documents
- `POST /api/documents` - Upload document
- `GET /api/documents/:id` - Get document by ID
- `DELETE /api/documents/:id` - Delete document

## Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | `5000` | ✅ |
| `NODE_ENV` | Environment mode | `development` | ✅ |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/pmo_portal_db` | ✅ |
| `JWT_SECRET` | JWT signing secret | - | ✅ |
| `JWT_EXPIRES_IN` | JWT expiration time | `7d` | ❌ |
| `OCI_BUCKET` | Object storage bucket | - | ❌ |
| `OCI_ENDPOINT` | Object storage endpoint | - | ❌ |
| `OCI_DEFAULT_REGION` | Object storage region | - | ❌ |
| `OCI_ACCESS_KEY_ID` | Object storage access key | - | ❌ |
| `OCI_SECRET_ACCESS_KEY` | Object storage secret key | - | ❌ |

## Development

### Available Scripts
```bash
npm run dev          # Start development server with nodemon
npm start            # Start production server
npm run seed         # Seed database with demo data
npm run lint         # Run ESLint
npm run test         # Run tests
npm run build        # Build for production
```

### Database Seeding
The seeder creates:
- **Default roles** (Super Admin, Admin, User)
- **Demo users** with credentials:
  - Super Admin: `superadmin` / `SuperAdmin123!`
  - Admin: `admin` / `Admin123!`
  - Test User: `user` / `User123!`
- **Sample companies**

### Code Quality
- **ESLint** configuration for code consistency
- **Prettier** for code formatting
- **Git hooks** for pre-commit validation

## Performance Optimizations

### Git Performance
- **Optimized SSH configuration** for faster GitLab operations
- **Git LFS** for large file management
- **Compression settings** for faster transfers

### Database Optimizations
- **Connection pooling** for MongoDB
- **Indexed queries** for faster data retrieval
- **Aggregation pipelines** for complex operations

### API Optimizations
- **Response caching** where appropriate
- **Pagination** for large datasets
- **Selective field projection** to reduce payload size

## Security Features

- **JWT authentication** with secure token management
- **Role-based access control** (RBAC)
- **Input validation** and sanitization
- **File upload security** with type and size validation
- **CORS configuration** for cross-origin requests
- **Rate limiting** to prevent abuse

## Monitoring & Logging

- **Request logging** with timestamps
- **Error tracking** with detailed stack traces
- **Performance monitoring** for API endpoints
- **Health check endpoints** for container orchestration

## Troubleshooting

### Common Issues

**Git operations are slow:**
- Use the optimized SSH configuration in `~/.ssh/config`
- Consider using HTTPS instead of SSH if network issues persist

**Database connection issues:**
- Verify MongoDB is running and accessible
- Check the `MONGODB_URI` environment variable
- Ensure network connectivity to the database

**File upload failures:**
- Verify OCI Object Storage credentials
- Check file size limits and supported formats
- Ensure proper network connectivity to storage endpoint

**Port already in use:**
```bash
# Check what's using port 5000
netstat -ano | findstr :5000

# Kill the process if needed
taskkill /PID <process_id> /F
```

**Environment variables not loading:**
- Ensure `.env` file is in the root directory
- Check for typos in variable names
- Restart the server after changing environment variables

**Docker issues:**
```bash
# Clean up Docker resources
docker system prune -a

# Rebuild containers
docker compose down
docker compose up --build
```

## Contributing

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add amazing feature'`
4. **Push to the branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines
- Follow the existing code style and ESLint rules
- Add tests for new features
- Update documentation for API changes
- Ensure all tests pass before submitting PR

## License

This project is proprietary software developed for SAR PMO Portal. All rights reserved.

## Contact

For support and questions:
- **Development Team**: SAR PMO Portal Development
- **Email**: [Contact your organization]
- **GitLab**: [Project repository](ssh://git@gitlab.wulooj.com:1394/development/sar-pmo-portal-backend.git)

---

**Last Updated**: December 2024
**Version**: 1.0.0
**Node.js Version**: 18+
**MongoDB Version**: 5+
