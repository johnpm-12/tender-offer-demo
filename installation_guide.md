# SmartFunds Tender Offer Platform - Installation Guide

## 📥 Download Instructions

### Option 1: Manual File Creation (Recommended)
1. **Create the project structure** as shown below
2. **Copy each file** from the complete code artifact into the corresponding location
3. **Follow the setup instructions** in this guide

### Option 2: Request Complete ZIP Package
Ask your developer to:
1. Create the folder structure shown below
2. Copy all code from the comprehensive artifact provided
3. Set up the dependencies and database

## 📁 Project Structure

Create this exact folder structure:

```
tender-offer-platform/
├── README.md
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── app.ts
│       ├── config/
│       │   └── database.ts
│       ├── models/
│       │   └── index.ts
│       ├── routes/
│       │   ├── auth.ts
│       │   ├── deals.ts
│       │   └── participants.ts
│       ├── middleware/
│       │   └── auth.ts
│       └── services/
│           └── mockKYC.ts
├── frontend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── index.tsx
│       ├── types/
│       │   └── index.ts
│       ├── services/
│       │   └── api.ts
│       └── components/
│           ├── App.tsx
│           ├── common/
│           │   ├── Layout.tsx
│           │   ├── Login.tsx
│           │   └── Navigation.tsx
│           ├── admin/
│           │   ├── AdminDashboard.tsx
│           │   ├── DealConfiguration.tsx
│           │   └── DealOverview.tsx
│           ├── seller/
│           │   ├── SellerPortal.tsx
│           │   └── SharesToSell.tsx
│           └── buyer/
│               ├── BuyerPortal.tsx
│               └── SharesToBuy.tsx
```

## 🛠 Installation Steps for CTO

### Prerequisites
- Node.js 18+ 
- PostgreSQL 12+
- Git

### 1. Database Setup
```bash
# Install PostgreSQL if not already installed
# Create database
createdb tender_offer_demo

# Or using SQL:
# psql -c "CREATE DATABASE tender_offer_demo;"
```

### 2. Backend Setup
```bash
cd backend
npm install
```

**Environment Variables** (create `.env` file in backend folder):
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=tender_offer_demo
DB_USER=postgres
DB_PASSWORD=your_password
PORT=3001
```

**Start Backend**:
```bash
npm run dev
```
Backend will run on `http://localhost:3001`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```
Frontend will run on `http://localhost:3000`

## 🧪 Testing the Application

### Demo Users
The application includes built-in demo users:
- **Admin**: admin@demo.com / demo123
- **Seller**: seller@demo.com / demo123  
- **Buyer**: buyer@demo.com / demo123

### Test Workflow
1. **Login as Admin** → Create a new tender offer
2. **Login as Seller** → Join the deal by offering shares
3. **Login as Buyer** → Join the deal by requesting shares
4. **Switch back to Admin** → Monitor participants and update deal status

## 🔧 Development Notes

### Mock Services
- **KYC Service**: 90% approval rate with 2-second delay
- **Document Service**: 80% signing success rate
- **Payment Service**: 95% confirmation rate with 2-second delay

### API Endpoints
- `POST /api/auth/login` - User authentication
- `GET /api/deals` - List all deals
- `POST /api/deals` - Create new deal (admin only)
- `POST /api/participants/:dealId/join` - Join deal as seller/buyer

### Database Schema
The application automatically creates required tables on first startup:
- `users` - User accounts and roles
- `deals` - Tender offer configurations
- `participants` - Seller/buyer participations

## 🚀 Production Considerations

### Security
- Replace session secret in production
- Add HTTPS/TLS encryption
- Implement proper password hashing
- Add rate limiting

### Integration Points
- **KYC/AML**: Replace mock service with Parallel Markets API
- **Documents**: Integrate real DocuSign API
- **Custody**: Connect to Fireblocks/Fortress APIs
- **Smart Contracts**: Deploy actual ERC-1404 token contracts

### Scaling
- Add Redis for session storage
- Implement connection pooling
- Add proper logging (Winston)
- Set up monitoring/alerting

## 📞 Support

If you encounter issues:
1. Check that PostgreSQL is running
2. Verify all dependencies are installed
3. Ensure ports 3000 and 3001 are available
4. Check browser console for frontend errors
5. Check terminal output for backend errors

## 🎯 Next Steps

This demo provides the complete workflow foundation. To make it production-ready:
1. Integrate real compliance services
2. Deploy smart contracts
3. Connect legal document generation
4. Add proper audit logging
5. Implement real payment processing

The codebase is modular and designed for easy integration with your existing infrastructure.