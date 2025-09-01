import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import connectDB from './data-db/connection.js';
import { runSeeder } from './startup/seeder.js';
import authRoutes from './routes/v1/auth.js';
import userRoutes from './routes/v1/user.js';
import roleRoutes from './routes/v1/role.js';
import permissionRoutes from './routes/v1/permissions.js';
import companyRoutes from './routes/v1/company.js';
import locationRoutes from './routes/v1/location.js';
import revisionModelRoutes from './routes/v1/revisionModel.js';
import settingRoutes from './routes/v1/setting.js';
import departmentsRoutes from './routes/v1/department.js';
import departmentSequencesRoutes from './routes/v1/departmentSequence.js';
import jobTitleRoutes from './routes/v1/jobTitle.js';
import permitRoutes from './routes/v1/permit.js';
import i18n from 'i18n';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import swaggerJSDoc from 'swagger-jsdoc';

dotenv.config();
//
const app = express();

app.set('trust proxy', 1); // Trust first proxy (needed for express-rate-limit behind Docker/proxy)

// Security middleware
app.use(helmet());
app.use(cors());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

i18n.configure({
    locales: ['en', 'ar'],
    directory: path.join(path.dirname(__dirname), 'app/locales'),
    defaultLocale: 'en',
    queryParameter: 'lang',
    cookie: 'lang',
    autoReload: true,
    syncFiles: true,
    objectNotation: true
});

app.use(cookieParser());
app.use(i18n.init);

// // Rate limiting
// const limiter = rateLimit({
//     windowMs: 15 * 60 * 1000, // 15 minutes
//     max: 100, // limit each IP to 100 requests per windowMs
//     message: 'Too many requests from this IP, please try again later.'
// });
// app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Connect to database
connectDB();

// Run seeder on startup
runSeeder();

const swaggerDefinition = {
    openapi: '3.0.0',
    info: {
        title: 'PMO User Management API',
        version: '1.0.0',
        description: 'API documentation for PMO User Management',
    },
    servers: [
        {
            url: 'https://sar-stg-pmo-portal-api.wulooj.com/api',
            description: 'Development API server'
        }
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
            },
        },
        schemas: {
            User: {
                type: 'object',
                required: ['nameAr', 'nameEn', 'email', 'phone', 'username', 'password', 'roleId'],
                properties: {
                    nameAr: { type: 'string' },
                    nameEn: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    phone: { type: 'string' },
                    username: { type: 'string' },
                    password: { type: 'string' },
                    roleId: { type: 'string' },
                    jobTitleId: { type: 'string' },
                    companyId: { type: 'string' }
                }
            },
            Role: {
                type: 'object',
                required: ['nameEn'],
                properties: {
                    nameEn: { type: 'string' },
                    nameAr: { type: 'string' },
                    description: { type: 'string' },
                    permissions: { type: 'object' },
                    has_full_permission: { type: 'boolean' },
                    add: { type: 'boolean' },
                    edit: { type: 'boolean' },
                    delete: { type: 'boolean' },
                    import: { type: 'boolean' },
                    export: { type: 'boolean' },
                    isSuperAdmin: { type: 'boolean' },
                    view_type: { type: 'string' },
                    isActive: { type: 'boolean' }
                }
            },
            Company: {
                type: 'object',
                properties: {
                    nameAr: { type: 'string' },
                    nameEn: { type: 'string' },
                    phone: { type: 'string' },
                    address: { type: 'string' },
                    address_ar: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    isActive: { type: 'boolean' },
                    createdBy: { type: 'string' },
                    modifiedBy: { type: 'string' },
                    isDeleted: { type: 'boolean' }
                }
            },
            Location: {
                type: 'object',
                properties: {
                    nameAr: { type: 'string' },
                    nameEn: { type: 'string' },
                    isActive: { type: 'boolean' },
                    createdBy: { type: 'string' },
                    modifiedBy: { type: 'string' },
                    isDeleted: { type: 'boolean' }
                }
            }
        }
    },
};

const options = {
    swaggerDefinition,
    apis: [
        path.join(__dirname, 'routes/v1/*.js'),
        path.join(__dirname, 'models/*.js')
    ],
};

const swaggerSpec = swaggerJSDoc(options);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/revision-models', revisionModelRoutes);
app.use('/api/departments', departmentsRoutes);
app.use('/api/department-sequences', departmentSequencesRoutes);
app.use('/api/job-titles', jobTitleRoutes);
app.use('/api/permits', permitRoutes);

// Default route
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'PMO User Management API',
        version: '1.0.0'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);

    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message
    });
});

// Handle 404
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

export default app;