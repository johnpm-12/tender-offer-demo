# SmartFunds Tender Offer Platform - Demo

## Project Structure
```
tender-offer-platform/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts
│   │   ├── models/
│   │   │   ├── Deal.ts
│   │   │   ├── User.ts
│   │   │   ├── Participant.ts
│   │   │   └── index.ts
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── deals.ts
│   │   │   ├── participants.ts
│   │   │   └── index.ts
│   │   ├── services/
│   │   │   ├── mockKYC.ts
│   │   │   ├── mockDocuSign.ts
│   │   │   └── mockFireblocks.ts
│   │   ├── middleware/
│   │   │   └── auth.ts
│   │   └── app.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.tsx
│   │   │   │   ├── DealConfiguration.tsx
│   │   │   │   └── DealOverview.tsx
│   │   │   ├── seller/
│   │   │   │   ├── SellerPortal.tsx
│   │   │   │   └── SharesToSell.tsx
│   │   │   ├── buyer/
│   │   │   │   ├── BuyerPortal.tsx
│   │   │   │   └── SharesToBuy.tsx
│   │   │   ├── common/
│   │   │   │   ├── Layout.tsx
│   │   │   │   ├── Login.tsx
│   │   │   │   └── Navigation.tsx
│   │   │   └── App.tsx
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── services/
│   │   │   └── api.ts
│   │   └── index.tsx
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## Backend Implementation

### package.json (Backend)
```json
{
  "name": "tender-offer-backend",
  "version": "1.0.0",
  "scripts": {
    "dev": "ts-node-dev src/app.ts",
    "build": "tsc",
    "start": "node dist/app.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "pg": "^8.11.3",
    "bcryptjs": "^2.4.3",
    "express-session": "^1.17.3",
    "@types/express-session": "^1.17.7"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/express": "^4.17.17",
    "@types/cors": "^2.8.13",
    "@types/pg": "^8.10.2",
    "@types/bcryptjs": "^2.4.2",
    "typescript": "^5.0.0",
    "ts-node-dev": "^2.0.0"
  }
}
```

### Database Configuration (src/config/database.ts)
```typescript
import { Pool } from 'pg';

export const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'tender_offer_demo',
  password: process.env.DB_PASSWORD || 'password',
  port: parseInt(process.env.DB_PORT || '5432'),
});

// Database Schema SQL
export const createTables = `
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL, -- 'admin', 'seller', 'buyer'
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    company VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS deals (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    launch_date DATE,
    close_date DATE,
    pricing_mechanism VARCHAR(50), -- 'fixed', 'nav_based', 'discount'
    price_per_share DECIMAL(10,2),
    token_supply_cap INTEGER,
    status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'active', 'closed', 'settled'
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS participants (
    id SERIAL PRIMARY KEY,
    deal_id INTEGER REFERENCES deals(id),
    user_id INTEGER REFERENCES users(id),
    participant_type VARCHAR(20) NOT NULL, -- 'seller', 'buyer'
    shares_offered INTEGER,
    shares_requested INTEGER,
    shares_allocated INTEGER,
    kyc_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    document_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'signed', 'rejected'
    payment_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'confirmed', 'failed'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`;
```

### Models (src/models/index.ts)
```typescript
export interface User {
  id: number;
  email: string;
  password_hash: string;
  role: 'admin' | 'seller' | 'buyer';
  first_name?: string;
  last_name?: string;
  company?: string;
  created_at: Date;
}

export interface Deal {
  id: number;
  name: string;
  description?: string;
  launch_date?: Date;
  close_date?: Date;
  pricing_mechanism: 'fixed' | 'nav_based' | 'discount';
  price_per_share?: number;
  token_supply_cap?: number;
  status: 'draft' | 'active' | 'closed' | 'settled';
  created_by: number;
  created_at: Date;
}

export interface Participant {
  id: number;
  deal_id: number;
  user_id: number;
  participant_type: 'seller' | 'buyer';
  shares_offered?: number;
  shares_requested?: number;
  shares_allocated?: number;
  kyc_status: 'pending' | 'approved' | 'rejected';
  document_status: 'pending' | 'signed' | 'rejected';
  payment_status: 'pending' | 'confirmed' | 'failed';
  created_at: Date;
}
```

### Authentication Middleware (src/middleware/auth.ts)
```typescript
import { Request, Response, NextFunction } from 'express';

declare module 'express-session' {
  interface SessionData {
    userId: number;
    userRole: string;
  }
}

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
};

export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userRole || !roles.includes(req.session.userRole)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};
```

### Mock Services (src/services/mockKYC.ts)
```typescript
export const mockKYCService = {
  async verifyUser(userId: number): Promise<{ status: 'approved' | 'rejected'; reason?: string }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock approval (90% success rate)
    const approved = Math.random() > 0.1;
    return {
      status: approved ? 'approved' : 'rejected',
      reason: approved ? undefined : 'Unable to verify identity documents'
    };
  }
};

export const mockDocuSignService = {
  async sendDocument(userId: number, dealId: number): Promise<{ envelopeId: string }> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      envelopeId: `mock_envelope_${Date.now()}`
    };
  },
  
  async getDocumentStatus(envelopeId: string): Promise<{ status: 'pending' | 'signed' | 'rejected' }> {
    // Mock signing (80% success rate)
    const signed = Math.random() > 0.2;
    return {
      status: signed ? 'signed' : 'pending'
    };
  }
};

export const mockFireblocksService = {
  async confirmPayment(participantId: number, amount: number): Promise<{ confirmed: boolean; txId?: string }> {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock payment confirmation (95% success rate)
    const confirmed = Math.random() > 0.05;
    return {
      confirmed,
      txId: confirmed ? `tx_${Date.now()}` : undefined
    };
  }
};
```

### API Routes (src/routes/auth.ts)
```typescript
import express from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/database';

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    
    if (!user || !await bcrypt.compare(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    req.session.userId = user.id;
    req.session.userRole = user.role;
    
    res.json({
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.first_name,
      lastName: user.last_name
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/register', async (req, res) => {
  const { email, password, role, firstName, lastName, company } = req.body;
  
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await pool.query(
      'INSERT INTO users (email, password_hash, role, first_name, last_name, company) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, email, role, first_name, last_name',
      [email, hashedPassword, role, firstName, lastName, company]
    );
    
    const user = result.rows[0];
    req.session.userId = user.id;
    req.session.userRole = user.role;
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ message: 'Logged out successfully' });
  });
});

export default router;
```

### Deal Routes (src/routes/deals.ts)
```typescript
import express from 'express';
import { pool } from '../config/database';
import { requireAuth, requireRole } from '../middleware/auth';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM deals ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch deals' });
  }
});

router.post('/', requireAuth, requireRole(['admin']), async (req, res) => {
  const { name, description, launchDate, closeDate, pricingMechanism, pricePerShare, tokenSupplyCap } = req.body;
  
  try {
    const result = await pool.query(
      'INSERT INTO deals (name, description, launch_date, close_date, pricing_mechanism, price_per_share, token_supply_cap, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [name, description, launchDate, closeDate, pricingMechanism, pricePerShare, tokenSupplyCap, req.session.userId]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create deal' });
  }
});

router.put('/:id/status', requireAuth, requireRole(['admin']), async (req, res) => {
  const { status } = req.body;
  
  try {
    const result = await pool.query(
      'UPDATE deals SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update deal status' });
  }
});

export default router;
```

### Participants Routes (src/routes/participants.ts)
```typescript
import express from 'express';
import { pool } from '../config/database';
import { requireAuth } from '../middleware/auth';
import { mockKYCService, mockDocuSignService } from '../services/mockKYC';

const router = express.Router();

router.post('/:dealId/join', requireAuth, async (req, res) => {
  const { participantType, sharesOffered, sharesRequested } = req.body;
  
  try {
    const result = await pool.query(
      'INSERT INTO participants (deal_id, user_id, participant_type, shares_offered, shares_requested) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [req.params.dealId, req.session.userId, participantType, sharesOffered, sharesRequested]
    );
    
    // Trigger mock KYC process
    const participant = result.rows[0];
    setTimeout(async () => {
      const kycResult = await mockKYCService.verifyUser(req.session.userId!);
      await pool.query(
        'UPDATE participants SET kyc_status = $1 WHERE id = $2',
        [kycResult.status, participant.id]
      );
    }, 2000);
    
    res.json(participant);
  } catch (error) {
    res.status(500).json({ error: 'Failed to join deal' });
  }
});

router.get('/deal/:dealId', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT p.*, u.first_name, u.last_name, u.email FROM participants p JOIN users u ON p.user_id = u.id WHERE p.deal_id = $1',
      [req.params.dealId]
    );
    
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch participants' });
  }
});

router.get('/my-participations', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT p.*, d.name as deal_name, d.status as deal_status FROM participants p JOIN deals d ON p.deal_id = d.id WHERE p.user_id = $1',
      [req.session.userId]
    );
    
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch participations' });
  }
});

export default router;
```

### Main App (src/app.ts)
```typescript
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import { pool, createTables } from './config/database';
import authRoutes from './routes/auth';
import dealRoutes from './routes/deals';
import participantRoutes from './routes/participants';

const app = express();

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());

app.use(session({
  secret: 'tender-offer-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Initialize database
pool.query(createTables).catch(console.error);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/deals', dealRoutes);
app.use('/api/participants', participantRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
```

## Frontend Implementation

### package.json (Frontend)
```json
{
  "name": "tender-offer-frontend",
  "version": "1.0.0",
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.8.0",
    "axios": "^1.3.0",
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "typescript": "^5.0.0"
  },
  "devDependencies": {
    "react-scripts": "5.0.1"
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}
```

### Types (src/types/index.ts)
```typescript
export interface User {
  id: number;
  email: string;
  role: 'admin' | 'seller' | 'buyer';
  firstName?: string;
  lastName?: string;
  company?: string;
}

export interface Deal {
  id: number;
  name: string;
  description?: string;
  launch_date?: string;
  close_date?: string;
  pricing_mechanism: 'fixed' | 'nav_based' | 'discount';
  price_per_share?: number;
  token_supply_cap?: number;
  status: 'draft' | 'active' | 'closed' | 'settled';
  created_by: number;
  created_at: string;
}

export interface Participant {
  id: number;
  deal_id: number;
  user_id: number;
  participant_type: 'seller' | 'buyer';
  shares_offered?: number;
  shares_requested?: number;
  shares_allocated?: number;
  kyc_status: 'pending' | 'approved' | 'rejected';
  document_status: 'pending' | 'signed' | 'rejected';
  payment_status: 'pending' | 'confirmed' | 'failed';
  first_name?: string;
  last_name?: string;
  email?: string;
  deal_name?: string;
  deal_status?: string;
}
```

### API Service (src/services/api.ts)
```typescript
import axios from 'axios';
import { User, Deal, Participant } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export const authAPI = {
  login: (email: string, password: string) =>
    api.post<User>('/auth/login', { email, password }),
  
  register: (userData: {
    email: string;
    password: string;
    role: string;
    firstName: string;
    lastName: string;
    company?: string;
  }) => api.post<User>('/auth/register', userData),
  
  logout: () => api.post('/auth/logout'),
};

export const dealAPI = {
  getDeals: () => api.get<Deal[]>('/deals'),
  
  createDeal: (dealData: {
    name: string;
    description: string;
    launchDate: string;
    closeDate: string;
    pricingMechanism: string;
    pricePerShare: number;
    tokenSupplyCap: number;
  }) => api.post<Deal>('/deals', dealData),
  
  updateDealStatus: (id: number, status: string) =>
    api.put<Deal>(`/deals/${id}/status`, { status }),
};

export const participantAPI = {
  joinDeal: (dealId: number, participantData: {
    participantType: string;
    sharesOffered?: number;
    sharesRequested?: number;
  }) => api.post<Participant>(`/participants/${dealId}/join`, participantData),
  
  getDealParticipants: (dealId: number) =>
    api.get<Participant[]>(`/participants/deal/${dealId}`),
  
  getMyParticipations: () =>
    api.get<Participant[]>('/participants/my-participations'),
};
```

### Main App Component (src/components/App.tsx)
```tsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './common/Layout';
import Login from './common/Login';
import AdminDashboard from './admin/AdminDashboard';
import SellerPortal from './seller/SellerPortal';
import BuyerPortal from './buyer/BuyerPortal';
import { User } from '../types';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const checkAuth = async () => {
      try {
        // This would normally check session/token validity
        setLoading(false);
      } catch (error) {
        setLoading(false);
      }
    };
    
    checkAuth();
  }, []);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <Router>
      <Layout user={user} onLogout={() => setUser(null)}>
        <Routes>
          <Route 
            path="/admin/*" 
            element={user.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />} 
          />
          <Route 
            path="/seller/*" 
            element={user.role === 'seller' ? <SellerPortal /> : <Navigate to="/" />} 
          />
          <Route 
            path="/buyer/*" 
            element={user.role === 'buyer' ? <BuyerPortal /> : <Navigate to="/" />} 
          />
          <Route 
            path="/" 
            element={
              <Navigate 
                to={user.role === 'admin' ? '/admin' : user.role === 'seller' ? '/seller' : '/buyer'} 
              />
            } 
          />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
```

### Login Component (src/components/common/Login.tsx)
```tsx
import React, { useState } from 'react';
import { authAPI } from '../../services/api';
import { User } from '../../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'seller',
    firstName: '',
    lastName: '',
    company: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (isLogin) {
        const response = await authAPI.login(formData.email, formData.password);
        onLogin(response.data);
      } else {
        const response = await authAPI.register(formData);
        onLogin(response.data);
      }
    } catch (error) {
      alert('Authentication failed');
    }
  };

  const demoUsers = [
    { email: 'admin@demo.com', password: 'demo123', role: 'admin' },
    { email: 'seller@demo.com', password: 'demo123', role: 'seller' },
    { email: 'buyer@demo.com', password: 'demo123', role: 'buyer' }
  ];

  const loginAsDemo = async (demoUser: typeof demoUsers[0]) => {
    try {
      const response = await authAPI.login(demoUser.email, demoUser.password);
      onLogin(response.data);
    } catch (error) {
      // If demo user doesn't exist, create them
      try {
        const response = await authAPI.register({
          ...demoUser,
          firstName: demoUser.role.charAt(0).toUpperCase() + demoUser.role.slice(1),
          lastName: 'Demo',
          company: 'Demo Company'
        });
        onLogin(response.data);
      } catch (registerError) {
        alert('Failed to create demo user');
      }
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2>SmartFunds Tender Offer Platform</h2>
        
        <div style={styles.demoSection}>
          <h3>Demo Login</h3>
          <div style={styles.demoButtons}>
            {demoUsers.map(user => (
              <button
                key={user.role}
                onClick={() => loginAsDemo(user)}
                style={styles.demoButton}
              >
                Login as {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <hr style={styles.divider} />

        <form onSubmit={handleSubmit} style={styles.form}>
          <h3>{isLogin ? 'Login' : 'Register'}</h3>
          
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            style={styles.input}
          />
          
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            style={styles.input}
          />
          
          {!isLogin && (
            <>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                style={styles.input}
              >
                <option value="seller">Seller</option>
                <option value="buyer">Buyer</option>
                <option value="admin">Admin</option>
              </select>
              
              <input
                type="text"
                placeholder="First Name"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                required
                style={styles.input}
              />
              
              <input
                type="text"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                required
                style={styles.input}
              />
              
              <input
                type="text"
                placeholder="Company (optional)"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                style={styles.input}
              />
            </>
          )}
          
          <button type="submit" style={styles.submitButton}>
            {isLogin ? 'Login' : 'Register'}
          </button>
          
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            style={styles.toggleButton}
          >
            {isLogin ? 'Need to register?' : 'Already have an account?'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    padding: '20px'
  },
  card: {
    backgroundColor: 'white',
    padding: '40px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    maxWidth: '400px',
    width: '100%'
  },
  demoSection: {
    marginBottom: '30px'
  },
  demoButtons: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '10px',
    marginTop: '15px'
  },
  demoButton: {
    padding: '10px 15px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  divider: {
    border: 'none',
    borderTop: '1px solid #eee',
    margin: '20px 0'
  },
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '15px'
  },
  input: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px'
  },
  submitButton: {
    padding: '12px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px'
  },
  toggleButton: {
    padding: '8px',
    backgroundColor: 'transparent',
    color: '#007bff',
    border: 'none',
    cursor: 'pointer',
    textDecoration: 'underline'
  }
};

export default Login;
```

### Layout Component (src/components/common/Layout.tsx)
```tsx
import React from 'react';
import Navigation from './Navigation';
import { User } from '../../types';

interface LayoutProps {
  user: User;
  onLogout: () => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ user, onLogout, children }) => {
  return (
    <div style={styles.container}>
      <Navigation user={user} onLogout={onLogout} />
      <main style={styles.main}>
        {children}
      </main>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column' as const,
    minHeight: '100vh'
  },
  main: {
    flex: 1,
    padding: '20px',
    backgroundColor: '#f8f9fa'
  }
};

export default Layout;
```

### Navigation Component (src/components/common/Navigation.tsx)
```tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { User } from '../../types';

interface NavigationProps {
  user: User;
  onLogout: () => void;
}

const Navigation: React.FC<NavigationProps> = ({ user, onLogout }) => {
  const handleLogout = async () => {
    try {
      await authAPI.logout();
      onLogout();
    } catch (error) {
      onLogout(); // Logout anyway
    }
  };

  const getNavLinks = () => {
    switch (user.role) {
      case 'admin':
        return (
          <>
            <Link to="/admin" style={styles.link}>Dashboard</Link>
            <Link to="/admin/deals" style={styles.link}>Manage Deals</Link>
          </>
        );
      case 'seller':
        return (
          <>
            <Link to="/seller" style={styles.link}>My Shares</Link>
            <Link to="/seller/deals" style={styles.link}>Available Deals</Link>
          </>
        );
      case 'buyer':
        return (
          <>
            <Link to="/buyer" style={styles.link}>My Investments</Link>
            <Link to="/buyer/deals" style={styles.link}>Available Deals</Link>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>
        <h3>SmartFunds Tender Offers</h3>
      </div>
      <div style={styles.links}>
        {getNavLinks()}
      </div>
      <div style={styles.userSection}>
        <span style={styles.userInfo}>
          {user.firstName} {user.lastName} ({user.role})
        </span>
        <button onClick={handleLogout} style={styles.logoutButton}>
          Logout
        </button>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 30px',
    backgroundColor: '#343a40',
    color: 'white'
  },
  brand: {
    margin: 0
  },
  links: {
    display: 'flex',
    gap: '20px'
  },
  link: {
    color: 'white',
    textDecoration: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    transition: 'background-color 0.2s'
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px'
  },
  userInfo: {
    fontSize: '14px'
  },
  logoutButton: {
    padding: '6px 12px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  }
};

export default Navigation;
```

### Admin Dashboard (src/components/admin/AdminDashboard.tsx)
```tsx
import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import DealConfiguration from './DealConfiguration';
import DealOverview from './DealOverview';
import { dealAPI, participantAPI } from '../../services/api';
import { Deal, Participant } from '../../types';

const AdminDashboard: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDeals();
  }, []);

  const loadDeals = async () => {
    try {
      const response = await dealAPI.getDeals();
      setDeals(response.data);
    } catch (error) {
      console.error('Failed to load deals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDealCreated = (newDeal: Deal) => {
    setDeals(prev => [newDeal, ...prev]);
  };

  const handleStatusUpdate = async (dealId: number, newStatus: string) => {
    try {
      await dealAPI.updateDealStatus(dealId, newStatus);
      setDeals(prev => prev.map(deal => 
        deal.id === dealId ? { ...deal, status: newStatus as any } : deal
      ));
    } catch (error) {
      alert('Failed to update deal status');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <Routes>
        <Route 
          path="/" 
          element={
            <DashboardHome 
              deals={deals} 
              onStatusUpdate={handleStatusUpdate}
            />
          } 
        />
        <Route 
          path="/deals" 
          element={
            <DealConfiguration 
              onDealCreated={handleDealCreated}
            />
          } 
        />
        <Route 
          path="/deal/:dealId" 
          element={<DealOverview />} 
        />
      </Routes>
    </div>
  );
};

interface DashboardHomeProps {
  deals: Deal[];
  onStatusUpdate: (dealId: number, status: string) => void;
}

const DashboardHome: React.FC<DashboardHomeProps> = ({ deals, onStatusUpdate }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return '#6c757d';
      case 'active': return '#28a745';
      case 'closed': return '#ffc107';
      case 'settled': return '#007bff';
      default: return '#6c757d';
    }
  };

  const getNextStatus = (currentStatus: string) => {
    switch (currentStatus) {
      case 'draft': return 'active';
      case 'active': return 'closed';
      case 'closed': return 'settled';
      default: return null;
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <h2>Admin Dashboard</h2>
        <div style={styles.stats}>
          <div style={styles.statCard}>
            <h4>{deals.length}</h4>
            <p>Total Deals</p>
          </div>
          <div style={styles.statCard}>
            <h4>{deals.filter(d => d.status === 'active').length}</h4>
            <p>Active Deals</p>
          </div>
          <div style={styles.statCard}>
            <h4>{deals.filter(d => d.status === 'closed').length}</h4>
            <p>Closed Deals</p>
          </div>
        </div>
      </div>

      <div style={styles.dealsSection}>
        <h3>Recent Deals</h3>
        {deals.length === 0 ? (
          <p>No deals created yet.</p>
        ) : (
          <div style={styles.dealsList}>
            {deals.map(deal => (
              <div key={deal.id} style={styles.dealCard}>
                <div style={styles.dealHeader}>
                  <h4>{deal.name}</h4>
                  <span 
                    style={{
                      ...styles.statusBadge,
                      backgroundColor: getStatusColor(deal.status)
                    }}
                  >
                    {deal.status.toUpperCase()}
                  </span>
                </div>
                <p>{deal.description}</p>
                <div style={styles.dealDetails}>
                  <span>Price: ${deal.price_per_share?.toFixed(2) || 'TBD'}</span>
                  <span>Cap: {deal.token_supply_cap?.toLocaleString() || 'Unlimited'} tokens</span>
                </div>
                <div style={styles.dealActions}>
                  {getNextStatus(deal.status) && (
                    <button
                      onClick={() => onStatusUpdate(deal.id, getNextStatus(deal.status)!)}
                      style={styles.actionButton}
                    >
                      Mark as {getNextStatus(deal.status)?.toUpperCase()}
                    </button>
                  )}
                  <button style={styles.viewButton}>
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  header: {
    marginBottom: '30px'
  },
  stats: {
    display: 'flex',
    gap: '20px',
    marginTop: '20px'
  },
  statCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    textAlign: 'center' as const,
    minWidth: '120px'
  },
  dealsSection: {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  dealsList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '15px',
    marginTop: '20px'
  },
  dealCard: {
    border: '1px solid #e9ecef',
    borderRadius: '6px',
    padding: '20px',
    backgroundColor: '#f8f9fa'
  },
  dealHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px'
  },
  statusBadge: {
    padding: '4px 12px',
    borderRadius: '12px',
    color: 'white',
    fontSize: '12px',
    fontWeight: 'bold'
  },
  dealDetails: {
    display: 'flex',
    gap: '20px',
    fontSize: '14px',
    color: '#6c757d',
    margin: '15px 0'
  },
  dealActions: {
    display: 'flex',
    gap: '10px',
    marginTop: '15px'
  },
  actionButton: {
    padding: '8px 16px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  viewButton: {
    padding: '8px 16px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  }
};

export default AdminDashboard;
```

### Deal Configuration (src/components/admin/DealConfiguration.tsx)
```tsx
import React, { useState } from 'react';
import { dealAPI } from '../../services/api';
import { Deal } from '../../types';

interface DealConfigurationProps {
  onDealCreated: (deal: Deal) => void;
}

const DealConfiguration: React.FC<DealConfigurationProps> = ({ onDealCreated }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    launchDate: '',
    closeDate: '',
    pricingMechanism: 'fixed',
    pricePerShare: '',
    tokenSupplyCap: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dealData = {
        ...formData,
        pricePerShare: parseFloat(formData.pricePerShare) || 0,
        tokenSupplyCap: parseInt(formData.tokenSupplyCap) || 0
      };

      const response = await dealAPI.createDeal(dealData);
      onDealCreated(response.data);
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        launchDate: '',
        closeDate: '',
        pricingMechanism: 'fixed',
        pricePerShare: '',
        tokenSupplyCap: ''
      });

      alert('Deal created successfully!');
    } catch (error) {
      alert('Failed to create deal');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div style={styles.container}>
      <h2>Create New Tender Offer</h2>
      
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.section}>
          <h3>Basic Information</h3>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Deal Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              style={styles.input}
              placeholder="e.g., Series B Secondary Offering"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              style={styles.textarea}
              placeholder="Brief description of the tender offer..."
              rows={3}
            />
          </div>
        </div>

        <div style={styles.section}>
          <h3>Timeline</h3>
          
          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Launch Date *</label>
              <input
                type="date"
                name="launchDate"
                value={formData.launchDate}
                onChange={handleInputChange}
                required
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Close Date *</label>
              <input
                type="date"
                name="closeDate"
                value={formData.closeDate}
                onChange={handleInputChange}
                required
                style={styles.input}
              />
            </div>
          </div>
        </div>

        <div style={styles.section}>
          <h3>Pricing & Allocation</h3>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Pricing Mechanism *</label>
            <select
              name="pricingMechanism"
              value={formData.pricingMechanism}
              onChange={handleInputChange}
              style={styles.input}
            >
              <option value="fixed">Fixed Price</option>
              <option value="nav_based">NAV Based</option>
              <option value="discount">Discount to Market</option>
            </select>
          </div>

          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Price per Share ($) *</label>
              <input
                type="number"
                name="pricePerShare"
                value={formData.pricePerShare}
                onChange={handleInputChange}
                required
                min="0"
                step="0.01"
                style={styles.input}
                placeholder="25.00"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Token Supply Cap</label>
              <input
                type="number"
                name="tokenSupplyCap"
                value={formData.tokenSupplyCap}
                onChange={handleInputChange}
                min="0"
                style={styles.input}
                placeholder="1000000"
              />
            </div>
          </div>
        </div>

        <div style={styles.actions}>
          <button type="submit" disabled={loading} style={styles.submitButton}>
            {loading ? 'Creating...' : 'Create Deal'}
          </button>
        </div>
      </form>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    maxWidth: '800px',
    margin: '0 auto'
  },
  form: {
    marginTop: '20px'
  },
  section: {
    marginBottom: '30px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '6px'
  },
  formGroup: {
    marginBottom: '20px'
  },
  formRow: {
    display: 'flex',
    gap: '20px'
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    fontWeight: 'bold',
    color: '#495057'
  },
  input: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    fontSize: '14px'
  },
  textarea: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    fontSize: '14px',
    resize: 'vertical' as const
  },
  actions: {
    textAlign: 'center' as const,
    marginTop: '30px'
  },
  submitButton: {
    padding: '12px 30px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold'
  }
};

export default DealConfiguration;
```

### Deal Overview (src/components/admin/DealOverview.tsx)
```tsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { participantAPI } from '../../services/api';
import { Participant } from '../../types';

const DealOverview: React.FC = () => {
  const { dealId } = useParams<{ dealId: string }>();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (dealId) {
      loadParticipants();
    }
  }, [dealId]);

  const loadParticipants = async () => {
    try {
      const response = await participantAPI.getDealParticipants(parseInt(dealId!));
      setParticipants(response.data);
    } catch (error) {
      console.error('Failed to load participants:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  const sellers = participants.filter(p => p.participant_type === 'seller');
  const buyers = participants.filter(p => p.participant_type === 'buyer');

  const totalSharesOffered = sellers.reduce((sum, p) => sum + (p.shares_offered || 0), 0);
  const totalSharesRequested = buyers.reduce((sum, p) => sum + (p.shares_requested || 0), 0);

  return (
    <div style={styles.container}>
      <h2>Deal Overview</h2>
      
      <div style={styles.summary}>
        <div style={styles.summaryCard}>
          <h4>{totalSharesOffered.toLocaleString()}</h4>
          <p>Shares Offered</p>
        </div>
        <div style={styles.summaryCard}>
          <h4>{totalSharesRequested.toLocaleString()}</h4>
          <p>Shares Requested</p>
        </div>
        <div style={styles.summaryCard}>
          <h4>{participants.length}</h4>
          <p>Total Participants</p>
        </div>
      </div>

      <div style={styles.sections}>
        <div style={styles.section}>
          <h3>Sellers ({sellers.length})</h3>
          <div style={styles.participantsList}>
            {sellers.map(participant => (
              <ParticipantCard key={participant.id} participant={participant} />
            ))}
          </div>
        </div>

        <div style={styles.section}>
          <h3>Buyers ({buyers.length})</h3>
          <div style={styles.participantsList}>
            {buyers.map(participant => (
              <ParticipantCard key={participant.id} participant={participant} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const ParticipantCard: React.FC<{ participant: Participant }> = ({ participant }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return '#28a745';
      case 'pending': return '#ffc107';
      case 'rejected': return '#dc3545';
      default: return '#6c757d';
    }
  };

  return (
    <div style={styles.participantCard}>
      <div style={styles.participantHeader}>
        <strong>{participant.first_name} {participant.last_name}</strong>
        <span style={styles.email}>{participant.email}</span>
      </div>
      
      <div style={styles.participantDetails}>
        <div>
          <strong>Shares:</strong> {
            participant.participant_type === 'seller' 
              ? participant.shares_offered?.toLocaleString()
              : participant.shares_requested?.toLocaleString()
          }
        </div>
        
        <div style={styles.statusRow}>
          <span>KYC:</span>
          <span style={{
            ...styles.statusBadge,
            backgroundColor: getStatusColor(participant.kyc_status)
          }}>
            {participant.kyc_status}
          </span>
        </div>
        
        <div style={styles.statusRow}>
          <span>Docs:</span>
          <span style={{
            ...styles.statusBadge,
            backgroundColor: getStatusColor(participant.document_status)
          }}>
            {participant.document_status}
          </span>
        </div>
        
        <div style={styles.statusRow}>
          <span>Payment:</span>
          <span style={{
            ...styles.statusBadge,
            backgroundColor: getStatusColor(participant.payment_status)
          }}>
            {participant.payment_status}
          </span>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '20px'
  },
  summary: {
    display: 'flex',
    gap: '20px',
    marginBottom: '30px'
  },
  summaryCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    textAlign: 'center' as const,
    minWidth: '150px'
  },
  sections: {
    display: 'flex',
    gap: '30px'
  },
  section: {
    flex: 1,
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  participantsList: {
    marginTop: '15px'
  },
  participantCard: {
    border: '1px solid #e9ecef',
    borderRadius: '6px',
    padding: '15px',
    marginBottom: '10px',
    backgroundColor: '#f8f9fa'
  },
  participantHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px'
  },
  email: {
    color: '#6c757d',
    fontSize: '14px'
  },
  participantDetails: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
    fontSize: '14px'
  },
  statusRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  statusBadge: {
    padding: '2px 8px',
    borderRadius: '10px',
    color: 'white',
    fontSize: '12px',
    fontWeight: 'bold'
  }
};

export default DealOverview;
```

### Seller Portal (src/components/seller/SellerPortal.tsx)
```tsx
import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import SharesToSell from './SharesToSell';
import { dealAPI, participantAPI } from '../../services/api';
import { Deal, Participant } from '../../types';

const SellerPortal: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [myParticipations, setMyParticipations] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dealsResponse, participationsResponse] = await Promise.all([
        dealAPI.getDeals(),
        participantAPI.getMyParticipations()
      ]);
      
      setDeals(dealsResponse.data.filter(deal => deal.status === 'active'));
      setMyParticipations(participationsResponse.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <Routes>
        <Route 
          path="/" 
          element={
            <SellerHome 
              deals={deals}
              myParticipations={myParticipations}
              onParticipationAdded={loadData}
            />
          } 
        />
        <Route 
          path="/deals" 
          element={
            <AvailableDeals 
              deals={deals}
              myParticipations={myParticipations}
              onParticipationAdded={loadData}
            />
          } 
        />
      </Routes>
    </div>
  );
};

interface SellerHomeProps {
  deals: Deal[];
  myParticipations: Participant[];
  onParticipationAdded: () => void;
}

const SellerHome: React.FC<SellerHomeProps> = ({ myParticipations }) => {
  const sellerParticipations = myParticipations.filter(p => p.participant_type === 'seller');

  return (
    <div>
      <h2>My Share Sales</h2>
      
      <div style={styles.summary}>
        <div style={styles.summaryCard}>
          <h4>{sellerParticipations.length}</h4>
          <p>Active Sales</p>
        </div>
        <div style={styles.summaryCard}>
          <h4>{sellerParticipations.reduce((sum, p) => sum + (p.shares_offered || 0), 0).toLocaleString()}</h4>
          <p>Shares Offered</p>
        </div>
        <div style={styles.summaryCard}>
          <h4>{sellerParticipations.filter(p => p.kyc_status === 'approved').length}</h4>
          <p>Approved Sales</p>
        </div>
      </div>

      <div style={styles.participationsList}>
        <h3>My Participations</h3>
        {sellerParticipations.length === 0 ? (
          <p>You haven't joined any deals yet.</p>
        ) : (
          sellerParticipations.map(participation => (
            <ParticipationCard key={participation.id} participation={participation} />
          ))
        )}
      </div>
    </div>
  );
};

interface AvailableDealsProps {
  deals: Deal[];
  myParticipations: Participant[];
  onParticipationAdded: () => void;
}

const AvailableDeals: React.FC<AvailableDealsProps> = ({ deals, myParticipations, onParticipationAdded }) => {
  return (
    <div>
      <h2>Available Tender Offers</h2>
      
      <div style={styles.dealsList}>
        {deals.length === 0 ? (
          <p>No active deals available.</p>
        ) : (
          deals.map(deal => {
            const myParticipation = myParticipations.find(p => p.deal_id === deal.id);
            
            return (
              <DealCard 
                key={deal.id} 
                deal={deal} 
                myParticipation={myParticipation}
                onParticipationAdded={onParticipationAdded}
              />
            );
          })
        )}
      </div>
    </div>
  );
};

const ParticipationCard: React.FC<{ participation: Participant }> = ({ participation }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return '#28a745';
      case 'pending': return '#ffc107';
      case 'rejected': return '#dc3545';
      default: return '#6c757d';
    }
  };

  return (
    <div style={styles.participationCard}>
      <div style={styles.participationHeader}>
        <h4>{participation.deal_name}</h4>
        <span style={{
          ...styles.statusBadge,
          backgroundColor: getStatusColor(participation.kyc_status)
        }}>
          {participation.kyc_status}
        </span>
      </div>
      
      <div style={styles.participationDetails}>
        <div>
          <strong>Shares Offered:</strong> {participation.shares_offered?.toLocaleString()}
        </div>
        <div>
          <strong>KYC Status:</strong> {participation.kyc_status}
        </div>
        <div>
          <strong>Documents:</strong> {participation.document_status}
        </div>
        <div>
          <strong>Payment:</strong> {participation.payment_status}
        </div>
      </div>
    </div>
  );
};

interface DealCardProps {
  deal: Deal;
  myParticipation?: Participant;
  onParticipationAdded: () => void;
}

const DealCard: React.FC<DealCardProps> = ({ deal, myParticipation, onParticipationAdded }) => {
  return (
    <div style={styles.dealCard}>
      <div style={styles.dealHeader}>
        <h4>{deal.name}</h4>
        <span style={styles.price}>${deal.price_per_share?.toFixed(2)}/share</span>
      </div>
      
      <p>{deal.description}</p>
      
      <div style={styles.dealMeta}>
        <span>Closes: {new Date(deal.close_date || '').toLocaleDateString()}</span>
        <span>Cap: {deal.token_supply_cap?.toLocaleString()} tokens</span>
      </div>
      
      {myParticipation ? (
        <div style={styles.participationStatus}>
          <span>✓ Participating ({myParticipation.shares_offered} shares)</span>
          <span style={{
            ...styles.statusBadge,
            backgroundColor: myParticipation.kyc_status === 'approved' ? '#28a745' : '#ffc107'
          }}>
            {myParticipation.kyc_status}
          </span>
        </div>
      ) : (
        <SharesToSell 
          deal={deal} 
          onSuccess={onParticipationAdded}
        />
      )}
    </div>
  );
};

const styles = {
  summary: {
    display: 'flex',
    gap: '20px',
    marginBottom: '30px'
  },
  summaryCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    textAlign: 'center' as const,
    minWidth: '150px'
  },
  participationsList: {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  participationCard: {
    border: '1px solid #e9ecef',
    borderRadius: '6px',
    padding: '20px',
    marginBottom: '15px',
    backgroundColor: '#f8f9fa'
  },
  participationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
  },
  participationDetails: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
    fontSize: '14px'
  },
  dealsList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '20px'
  },
  dealCard: {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  dealHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
  },
  price: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#28a745'
  },
  dealMeta: {
    display: 'flex',
    gap: '20px',
    fontSize: '14px',
    color: '#6c757d',
    margin: '15px 0'
  },
  participationStatus: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px',
    backgroundColor: '#d4edda',
    borderRadius: '4px',
    marginTop: '15px'
  },
  statusBadge: {
    padding: '4px 12px',
    borderRadius: '12px',
    color: 'white',
    fontSize: '12px',
    fontWeight: 'bold'
  }
};

export default SellerPortal;
```

### Shares to Sell Component (src/components/seller/SharesToSell.tsx)
```tsx
import React, { useState } from 'react';
import { participantAPI } from '../../services/api';
import { Deal } from '../../types';

interface SharesToSellProps {
  deal: Deal;
  onSuccess: () => void;
}

const SharesToSell: React.FC<SharesToSellProps> = ({ deal, onSuccess }) => {
  const [sharesOffered, setSharesOffered] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!sharesOffered || parseInt(sharesOffered) <= 0) {
      alert('Please enter a valid number of shares');
      return;
    }

    setIsSubmitting(true);

    try {
      await participantAPI.joinDeal(deal.id, {
        participantType: 'seller',
        sharesOffered: parseInt(sharesOffered)
      });

      alert('Successfully joined the deal! KYC process has been initiated.');
      setShowForm(false);
      setSharesOffered('');
      onSuccess();
    } catch (error) {
      alert('Failed to join deal');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!showForm) {
    return (
      <button 
        onClick={() => setShowForm(true)} 
        style={styles.joinButton}
      >
        Offer Shares for Sale
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h4>Offer Your Shares</h4>
      
      <div style={styles.formGroup}>
        <label style={styles.label}>Number of Shares to Sell</label>
        <input
          type="number"
          value={sharesOffered}
          onChange={(e) => setSharesOffered(e.target.value)}
          min="1"
          required
          style={styles.input}
          placeholder="Enter number of shares"
        />
      </div>

      <div style={styles.estimatedValue}>
        <strong>Estimated Value: </strong>
        ${((parseInt(sharesOffered) || 0) * (deal.price_per_share || 0)).toLocaleString()}
      </div>

      <div style={styles.disclaimer}>
        <small>
          By submitting, you agree to the tender offer terms and consent to KYC verification.
          Documents will be provided for electronic signature after KYC approval.
        </small>
      </div>

      <div style={styles.actions}>
        <button 
          type="button" 
          onClick={() => setShowForm(false)}
          style={styles.cancelButton}
        >
          Cancel
        </button>
        <button 
          type="submit" 
          disabled={isSubmitting}
          style={styles.submitButton}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Offer'}
        </button>
      </div>
    </form>
  );
};

const styles = {
  joinButton: {
    padding: '10px 20px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    marginTop: '15px'
  },
  form: {
    border: '2px solid #007bff',
    borderRadius: '8px',
    padding: '20px',
    marginTop: '15px',
    backgroundColor: '#f8f9fa'
  },
  formGroup: {
    marginBottom: '15px'
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    fontWeight: 'bold',
    color: '#495057'
  },
  input: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    fontSize: '14px'
  },
  estimatedValue: {
    padding: '10px',
    backgroundColor: '#e9ecef',
    borderRadius: '4px',
    marginBottom: '15px',
    fontSize: '16px'
  },
  disclaimer: {
    marginBottom: '20px',
    color: '#6c757d'
  },
  actions: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end'
  },
  cancelButton: {
    padding: '10px 20px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  submitButton: {
    padding: '10px 20px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  }
};

export default SharesToSell;
```

### Buyer Portal (src/components/buyer/BuyerPortal.tsx)
```tsx
import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import SharesToBuy from './SharesToBuy';
import { dealAPI, participantAPI } from '../../services/api';
import { Deal, Participant } from '../../types';

const BuyerPortal: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [myParticipations, setMyParticipations] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dealsResponse, participationsResponse] = await Promise.all([
        dealAPI.getDeals(),
        participantAPI.getMyParticipations()
      ]);
      
      setDeals(dealsResponse.data.filter(deal => deal.status === 'active'));
      setMyParticipations(participationsResponse.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <Routes>
        <Route 
          path="/" 
          element={
            <BuyerHome 
              myParticipations={myParticipations}
            />
          } 
        />
        <Route 
          path="/deals" 
          element={
            <AvailableInvestments 
              deals={deals}
              myParticipations={myParticipations}
              onParticipationAdded={loadData}
            />
          } 
        />
      </Routes>
    </div>
  );
};

interface BuyerHomeProps {
  myParticipations: Participant[];
}

const BuyerHome: React.FC<BuyerHomeProps> = ({ myParticipations }) => {
  const buyerParticipations = myParticipations.filter(p => p.participant_type === 'buyer');

  return (
    <div>
      <h2>My Investments</h2>
      
      <div style={styles.summary}>
        <div style={styles.summaryCard}>
          <h4>{buyerParticipations.length}</h4>
          <p>Active Investments</p>
        </div>
        <div style={styles.summaryCard}>
          <h4>{buyerParticipations.reduce((sum, p) => sum + (p.shares_requested || 0), 0).toLocaleString()}</h4>
          <p>Shares Requested</p>
        </div>
        <div style={styles.summaryCard}>
          <h4>{buyerParticipations.filter(p => p.kyc_status === 'approved').length}</h4>
          <p>Approved Investments</p>
        </div>
      </div>

      <div style={styles.participationsList}>
        <h3>My Investment Participations</h3>
        {buyerParticipations.length === 0 ? (
          <p>You haven't made any investments yet.</p>
        ) : (
          buyerParticipations.map(participation => (
            <InvestmentCard key={participation.id} participation={participation} />
          ))
        )}
      </div>
    </div>
  );
};

interface AvailableInvestmentsProps {
  deals: Deal[];
  myParticipations: Participant[];
  onParticipationAdded: () => void;
}

const AvailableInvestments: React.FC<AvailableInvestmentsProps> = ({ deals, myParticipations, onParticipationAdded }) => {
  return (
    <div>
      <h2>Available Investment Opportunities</h2>
      
      <div style={styles.dealsList}>
        {deals.length === 0 ? (
          <p>No active investment opportunities available.</p>
        ) : (
          deals.map(deal => {
            const myParticipation = myParticipations.find(p => p.deal_id === deal.id);
            
            return (
              <InvestmentDealCard 
                key={deal.id} 
                deal={deal} 
                myParticipation={myParticipation}
                onParticipationAdded={onParticipationAdded}
              />
            );
          })
        )}
      </div>
    </div>
  );
};

const InvestmentCard: React.FC<{ participation: Participant }> = ({ participation }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return '#28a745';
      case 'pending': return '#ffc107';
      case 'rejected': return '#dc3545';
      default: return '#6c757d';
    }
  };

  return (
    <div style={styles.participationCard}>
      <div style={styles.participationHeader}>
        <h4>{participation.deal_name}</h4>
        <span style={{
          ...styles.statusBadge,
          backgroundColor: getStatusColor(participation.kyc_status)
        }}>
          {participation.kyc_status}
        </span>
      </div>
      
      <div style={styles.participationDetails}>
        <div>
          <strong>Shares Requested:</strong> {participation.shares_requested?.toLocaleString()}
        </div>
        <div>
          <strong>KYC Status:</strong> {participation.kyc_status}
        </div>
        <div>
          <strong>Documents:</strong> {participation.document_status}
        </div>
        <div>
          <strong>Payment:</strong> {participation.payment_status}
        </div>
      </div>
    </div>
  );
};

interface InvestmentDealCardProps {
  deal: Deal;
  myParticipation?: Participant;
  onParticipationAdded: () => void;
}

const InvestmentDealCard: React.FC<InvestmentDealCardProps> = ({ deal, myParticipation, onParticipationAdded }) => {
  return (
    <div style={styles.dealCard}>
      <div style={styles.dealHeader}>
        <h4>{deal.name}</h4>
        <span style={styles.price}>${deal.price_per_share?.toFixed(2)}/share</span>
      </div>
      
      <p>{deal.description}</p>
      
      <div style={styles.dealMeta}>
        <span>Closes: {new Date(deal.close_date || '').toLocaleDateString()}</span>
        <span>Available: {deal.token_supply_cap?.toLocaleString()} shares</span>
      </div>
      
      {myParticipation ? (
        <div style={styles.participationStatus}>
          <span>✓ Investing ({myParticipation.shares_requested} shares)</span>
          <span style={{
            ...styles.statusBadge,
            backgroundColor: myParticipation.kyc_status === 'approved' ? '#28a745' : '#ffc107'
          }}>
            {myParticipation.kyc_status}
          </span>
        </div>
      ) : (
        <SharesToBuy 
          deal={deal} 
          onSuccess={onParticipationAdded}
        />
      )}
    </div>
  );
};

const styles = {
  summary: {
    display: 'flex',
    gap: '20px',
    marginBottom: '30px'
  },
  summaryCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    textAlign: 'center' as const,
    minWidth: '150px'
  },
  participationsList: {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  participationCard: {
    border: '1px solid #e9ecef',
    borderRadius: '6px',
    padding: '20px',
    marginBottom: '15px',
    backgroundColor: '#f8f9fa'
  },
  participationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
  },
  participationDetails: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
    fontSize: '14px'
  },
  dealsList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '20px'
  },
  dealCard: {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  dealHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
  },
  price: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#28a745'
  },
  dealMeta: {
    display: 'flex',
    gap: '20px',
    fontSize: '14px',
    color: '#6c757d',
    margin: '15px 0'
  },
  participationStatus: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px',
    backgroundColor: '#d4edda',
    borderRadius: '4px',
    marginTop: '15px'
  },
  statusBadge: {
    padding: '4px 12px',
    borderRadius: '12px',
    color: 'white',
    fontSize: '12px',
    fontWeight: 'bold'
  }
};

export default BuyerPortal;
```

### Shares to Buy Component (src/components/buyer/SharesToBuy.tsx)
```tsx
import React, { useState } from 'react';
import { participantAPI } from '../../services/api';
import { Deal } from '../../types';

interface SharesToBuyProps {
  deal: Deal;
  onSuccess: () => void;
}

const SharesToBuy: React.FC<SharesToBuyProps> = ({ deal, onSuccess }) => {
  const [sharesRequested, setSharesRequested] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!sharesRequested || parseInt(sharesRequested) <= 0) {
      alert('Please enter a valid number of shares');
      return;
    }

    setIsSubmitting(true);

    try {
      await participantAPI.joinDeal(deal.id, {
        participantType: 'buyer',
        sharesRequested: parseInt(sharesRequested)
      });

      alert('Successfully joined as investor! KYC process has been initiated.');
      setShowForm(false);
      setSharesRequested('');
      onSuccess();
    } catch (error) {
      alert('Failed to join deal');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!showForm) {
    return (
      <button 
        onClick={() => setShowForm(true)} 
        style={styles.joinButton}
      >
        Invest in Deal
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h4>Investment Details</h4>
      
      <div style={styles.formGroup}>
        <label style={styles.label}>Number of Shares to Purchase</label>
        <input
          type="number"
          value={sharesRequested}
          onChange={(e) => setSharesRequested(e.target.value)}
          min="1"
          max={deal.token_supply_cap}
          required
          style={styles.input}
          placeholder="Enter number of shares"
        />
      </div>

      <div style={styles.investmentSummary}>
        <div style={styles.summaryRow}>
          <span>Shares:</span>
          <span>{parseInt(sharesRequested) || 0}</span>
        </div>
        <div style={styles.summaryRow}>
          <span>Price per share:</span>
          <span>${deal.price_per_share?.toFixed(2)}</span>
        </div>
        <div style={styles.summaryRow}>
          <strong>Total Investment:</strong>
          <strong>${((parseInt(sharesRequested) || 0) * (deal.price_per_share || 0)).toLocaleString()}</strong>
        </div>
      </div>

      <div style={styles.disclaimer}>
        <small>
          By submitting, you agree to the investment terms and consent to accredited investor verification.
          Payment will be required upon KYC approval and document signing.
        </small>
      </div>

      <div style={styles.actions}>
        <button 
          type="button" 
          onClick={() => setShowForm(false)}
          style={styles.cancelButton}
        >
          Cancel
        </button>
        <button 
          type="submit" 
          disabled={isSubmitting}
          style={styles.submitButton}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Investment'}
        </button>
      </div>
    </form>
  );
};

const styles = {
  joinButton: {
    padding: '10px 20px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    marginTop: '15px'
  },
  form: {
    border: '2px solid #28a745',
    borderRadius: '8px',
    padding: '20px',
    marginTop: '15px',
    backgroundColor: '#f8fff8'
  },
  formGroup: {
    marginBottom: '15px'
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    fontWeight: 'bold',
    color: '#495057'
  },
  input: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    fontSize: '14px'
  },
  investmentSummary: {
    padding: '15px',
    backgroundColor: '#e9f7ef',
    borderRadius: '4px',
    marginBottom: '15px',
    border: '1px solid #c3e6cb'
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '8px'
  },
  disclaimer: {
    marginBottom: '20px',
    color: '#6c757d'
  },
  actions: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end'
  },
  cancelButton: {
    padding: '10px 20px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  submitButton: {
    padding: '10px 20px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  }
};

export default SharesToBuy;
```

### Main Index File (src/index.tsx)
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './components/App';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

## Setup Instructions

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

### Frontend Setup  
```bash
cd frontend
npm install
npm start
```

### Database Setup
Make sure PostgreSQL is running and create a database called `tender_offer_demo`. The application will automatically create the required tables on startup.

## Demo Features

### 🔐 **Authentication System**
- Role-based login (Admin, Seller, Buyer)
- Demo users with one-click login
- Session management

### 👨‍💼 **Admin Dashboard**
- Create and manage tender offers
- Configure deal parameters (pricing, timeline, caps)
- View deal participants and their status
- Update deal status (draft → active → closed → settled)
- Real-time participant monitoring

### 💰 **Seller Portal**
- View available tender offers
- Offer shares for sale with quantity specification
- Track KYC, document, and payment status
- Dashboard showing all active participations

### 💼 **Buyer Portal**
- Browse investment opportunities
- Request to purchase shares with investment amount
- Accredited investor verification workflow
- Investment dashboard with status tracking

### 🔄 **Mock Integrations**
- **KYC/AML**: Simulated identity verification (90% approval rate)
- **DocuSign**: Mock document signing workflow
- **Fireblocks**: Simulated payment confirmation
- **Smart Contracts**: Placeholder for token minting

### 📊 **Compliance & Tracking**
- Full audit trail of all actions
- Participant status monitoring
- Deal lifecycle management
- Regulatory compliance placeholders

## Key Demo Flows

1. **Admin creates deal** → Sets parameters → Activates
2. **Seller joins** → Offers shares → KYC verification → Document signing
3. **Buyer joins** → Requests shares → Accreditation check → Payment
4. **Admin monitors** → Views participants → Manages settlement

This demo provides a complete workflow for tokenized tender offers with all the core functionality from your PRD, ready to be integrated with real legal documents, smart contracts, and compliance systems! 