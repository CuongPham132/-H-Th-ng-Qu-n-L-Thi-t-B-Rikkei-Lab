/**
 * Application Constants for Rikkei Lab - Part 1
 */

export const EQUIPMENT_CATEGORIES = [
  { value: 'laptop', label: 'Laptop' },
  { value: 'man_hinh', label: 'Màn hình' },
  { value: 'mach_dien_tu', label: 'Mạch điện tử' },
  { value: 'phu_kien', label: 'Phụ kiện' },
];

export const CATEGORY_LABELS = {
  laptop: 'Laptop',
  man_hinh: 'Màn hình',
  mach_dien_tu: 'Mạch điện tử',
  phu_kien: 'Phụ kiện',
};

export const BORROWING_STATUSES = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'borrowing', label: 'Đang mượn' },
  { value: 'overdue', label: 'Quá hạn' },
  { value: 'returned', label: 'Đã trả' },
];

export const STATUS_LABELS = {
  borrowing: 'Đang mượn',
  overdue: 'Quá hạn',
  returned: 'Đã trả',
};

export const MAX_BORROW_DAYS = 14;
