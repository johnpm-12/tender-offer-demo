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
