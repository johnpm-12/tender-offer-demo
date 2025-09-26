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
