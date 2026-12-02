import React from 'react';

/**
 * StatusBadge Component
 * Maps borrowing status and equipment category to styled badges with Vietnamese labels
 * @param {Object} props
 * @param {string} props.status - 'borrowing' | 'overdue' | 'returned'
 * @param {string} [props.type='borrowing'] - 'borrowing' | 'category'
 */
export function StatusBadge({ status, type = 'borrowing' }) {
  if (!status) return null;

  const raw = String(status).toLowerCase();

  if (type === 'category') {
    const categoryConfig = {
      laptop: { label: 'Laptop', className: 'category-pill category-laptop' },
      man_hinh: { label: 'Màn hình', className: 'category-pill category-man-hinh' },
      mach_dien_tu: { label: 'Mạch điện tử', className: 'category-pill category-mach-dien-tu' },
      phu_kien: { label: 'Phụ kiện', className: 'category-pill category-phu-kien' },
    };
    const cat = categoryConfig[raw] || { label: status, className: 'category-pill' };
    return <span className={cat.className}>{cat.label}</span>;
  }

  // Standardized 3 statuses for Part 1
  const config = {
    borrowing: { label: 'Đang mượn', className: 'badge-status-borrowing' },
    borrowed: { label: 'Đang mượn', className: 'badge-status-borrowing' },
    overdue: { label: 'Quá hạn', className: 'badge-status-overdue' },
    returned: { label: 'Đã trả', className: 'badge-status-returned' },
    // Fallbacks
    pending: { label: 'Chờ duyệt', className: 'badge-status-pending' },
    approved: { label: 'Đã duyệt', className: 'badge-status-approved' },
  };

  const item = config[raw] || { label: status, className: 'badge-status-borrowing' };

  return (
    <span className={`status-badge ${item.className}`}>
      <span className="status-badge-dot"></span>
      {item.label}
    </span>
  );
}

export default StatusBadge;
