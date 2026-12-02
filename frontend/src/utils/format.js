/**
 * Format date string to dd/mm/yyyy
 * @param {string|Date} dateString 
 * @returns {string} Formatted date or '-'
 */
export function formatDate(dateString) {
  if (!dateString) return '-';
  
  if (typeof dateString === 'string') {
    // Strip time portion if present (either 'T' or whitespace)
    const cleanDate = dateString.split(/[\sT]/)[0];
    const parts = cleanDate.split('-');
    if (parts.length === 3) {
      const [year, month, day] = parts;
      return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
    }
  }

  const d = new Date(dateString);
  if (isNaN(d.getTime())) return String(dateString);

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Format a Date to YYYY-MM-DD for HTML input[type=date]
 * @param {Date} date
 * @returns {string}
 */
export function toInputDate(date = new Date()) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Format currency amount to Vietnamese Dong (VNĐ)
 * @param {number|string} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  if (amount === undefined || amount === null || isNaN(Number(amount))) return '0 ₫';
  return Number(amount).toLocaleString('vi-VN') + ' ₫';
}
