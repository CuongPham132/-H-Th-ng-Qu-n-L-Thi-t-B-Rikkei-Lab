import React from 'react';
import Icon from '../common/Icon.jsx';

export function Header() {
  return (
    <header className="app-header">
      <div className="header-brand">
        <span className="brand-dot"></span>
        <h1 className="header-title">Hệ Thống Quản Lý Mượn Trả Thiết Bị Rikkei Lab</h1>
      </div>
      <div className="header-actions">
        <span className="text-muted" style={{ fontSize: '0.875rem' }}>
          Phòng thực hành Rikkei Lab
        </span>
      </div>
    </header>
  );
}

export default Header;
