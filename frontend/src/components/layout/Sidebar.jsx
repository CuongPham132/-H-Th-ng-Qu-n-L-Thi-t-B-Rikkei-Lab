import React from 'react';
import { NavLink } from 'react-router-dom';
import Icon from '../common/Icon.jsx';

export function Sidebar() {
  return (
    <aside className="app-sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">RL</div>
        <div className="logo-text">
          <span className="logo-title">RIKKEI LAB</span>
          <span className="logo-subtitle">Quản lý mượn trả</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-group">
          <span className="nav-group-title">Menu chức năng</span>
          <NavLink
            to="/equipments"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon"><Icon name="equipment" size={18} /></span>
            <span className="nav-label">Thiết bị</span>
          </NavLink>
          <NavLink
            to="/borrowings"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon"><Icon name="clipboard" size={18} /></span>
            <span className="nav-label">Phiếu mượn</span>
          </NavLink>
          <NavLink
            to="/fines"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon"><Icon name="fine" size={18} /></span>
            <span className="nav-label">Tiền phạt</span>
          </NavLink>
        </div>
      </nav>
    </aside>
  );
}

export default Sidebar;
