import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import styles from '../styles/Navbar.module.css';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.logo}><Link to="/">Tradient AI</Link></div>
      <ul className={styles.menu}>
        {user ? (
          <>
            <li><Link to="/dashboard">Dashboard</Link></li>
            <li><Link to="/portfolio">Portfolio</Link></li>
            <li><Link to="/stocks">Stocks</Link></li>
            <li><Link to="/predictions">Predictions</Link></li>
            <li><Link to="/rules">Rules</Link></li>
            <li><Link to="/settings">Settings</Link></li>
            <li><button className={styles.logout} onClick={handleLogout}>Logout</button></li>
          </>
        ) : (
          <>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Get Started</Link></li>
          </>
        )}
      </ul>
    </nav>
  );
}

export default Navbar; 