# UMKM Business Intelligence Platform

AI-Powered Business Analytics Platform for UMKM (Micro, Small, and Medium Enterprises)

## Features

### For UMKM Owners
- **Dashboard Analytics** - Revenue trends, top products, stock alerts
- **AI Business Consultation** - Side panel AI assistant for business advice
- **Stock Forecasting** - Prophet-based demand prediction
- **File Upload** - CSV/Excel sales data processing
- **Product Management** - Inventory tracking and management

### For Admins
- **User Management** - Monitor and manage users
- **AI Usage Monitoring** - Track token usage and costs
- **Business Analytics** - Platform-wide insights
- **File Monitoring** - Track uploaded files

## Tech Stack

### Frontend
- Next.js 15 (App Router)
- TypeScript
- TailwindCSS + shadcn/ui
- Framer Motion
- Recharts
- React Context (State Management)

### Backend
- NestJS
- PostgreSQL + Prisma ORM
- JWT Authentication
- bcrypt

### Forecasting Service
- Python FastAPI
- Prophet
- pandas
- scikit-learn

### AI Integration
- n8n Workflow Automation (Primary Webhook)
- OpenRouter API (Fallback)
- Fallback model architecture (Owl Alpha → Nemotron → GLM 4.5-Air)

## Project Structure

```
Optimizing-UMKM/
├── backend/              # NestJS API server
│   ├── src/
│   │   ├── auth/        # Authentication module
│   │   ├── users/       # User management
│   │   ├── businesses/  # Business module
│   │   ├── products/    # Product management
│   │   ├── sales/       # Sales tracking
│   │   ├── forecasts/   # Forecasting integration
│   │   ├── ai/          # AI consultation
│   │   ├── uploads/     # File upload handling
│   │   ├── admin/       # Admin features
│   │   └── prisma/      # Database schema
│   └── package.json
├── frontend/            # Next.js client
│   ├── src/
│   │   ├── app/         # App router pages
│   │   ├── components/  # React components
│   │   ├── services/    # API services
│   │   └── store/       # State management
│   └── package.json
└── forecasting-service/ # Python FastAPI
    ├── main.py          # Forecasting API
    └── requirements.txt
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- Python 3.9+
- PostgreSQL
- OpenRouter API key

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database URL and OpenRouter API key
npx prisma migrate dev
npm run start:dev
```

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Forecasting Service Setup
```bash
cd forecasting-service
pip install -r requirements.txt
python main.py
```

## Environment Variables

### Backend (.env)
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for JWT tokens
- `OPENROUTER_API_KEY` - OpenRouter API key
- `FORECAST_SERVICE_URL` - FastAPI service URL
- `FRONTEND_URL` - Frontend URL for CORS
- `PORT` - Backend port (default: 3001)

### Frontend (.env)
- `NEXT_PUBLIC_API_URL` - Backend API URL

## API Endpoints

### Auth
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

### Business
- `GET /businesses/me` - Get user's businesses
- `GET /businesses/:id/analytics` - Get business analytics

### Products
- `GET /products/business/:id` - Get business products
- `POST /products` - Create product
- `GET /products/business/:id/top` - Get top selling products

### Sales
- `GET /sales/business/:id` - Get sales history
- `POST /sales` - Record sale
- `POST /sales/bulk` - Bulk upload sales

### Forecasts
- `GET /forecasts/business/:id` - Get forecasts
- `POST /forecasts/generate` - Generate new forecast

### AI
- `POST /ai/consult` - AI consultation
- `GET /ai/usage` - Get AI usage logs

### Admin
- `GET /admin/dashboard` - Admin dashboard data
- `GET /admin/users` - User management
- `GET /admin/ai-logs` - AI usage monitoring

## License

MIT
