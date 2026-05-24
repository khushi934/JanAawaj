import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mic, LayoutDashboard } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();

  return (
    <nav className="navbar glass-panel">
      <div className="navbar-container">
        <div className="logo-section">
          <div className="logo-icon">
            <Mic size={24} color="#fff" />
          </div>
          <span className="logo-text">JanAwaaz</span>
        </div>
        
        <div className="nav-links">
          <Link 
            to="/" 
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            <Mic size={18} />
            Citizen Portal
          </Link>
          <Link 
            to="/admin" 
            className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}
          >
            <LayoutDashboard size={18} />
            Admin Dashboard
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
