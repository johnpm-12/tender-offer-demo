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
