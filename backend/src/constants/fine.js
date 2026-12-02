const FINE_RATE_PER_DAY = 10000; // 10.000 VNĐ / ngày trễ / thiết bị

const FINE_STATUS = {
  UNPAID: 'UNPAID',
  PAID: 'PAID',
};

const PAYMENT_METHODS = {
  CASH: 'CASH',
  TRANSFER: 'TRANSFER',
};

module.exports = {
  FINE_RATE_PER_DAY,
  FINE_STATUS,
  PAYMENT_METHODS,
};
