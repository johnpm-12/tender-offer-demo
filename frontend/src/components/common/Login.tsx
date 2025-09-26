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
