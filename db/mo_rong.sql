-- ============================================================================
-- PHẦN 2: ĐỀ TÀI MỞ RỘNG - HƯỚNG A: QUÁ HẠN VÀ TIỀN PHẠT (OVERDUE & FINES)
-- ============================================================================
-- Mô tả bài toán:
-- 1. Khi người mượn trả muộn hơn hạn trả (due_date), hệ thống phát sinh tiền phạt.
-- 2. Đơn giá phạt tiêu chuẩn phòng lab: 10.000 VNĐ / ngày quá hạn / 1 thiết bị.
-- 3. Số ngày quá hạn (days_overdue):
--    - Nếu chưa trả (returned_at IS NULL): days_overdue = DATEDIFF(CURRENT_DATE, due_date)
--    - Nếu đã trả (returned_at IS NOT NULL): days_overdue = DATEDIFF(returned_at, due_date)
-- 4. Tổng tiền phạt (fine_amount) = days_overdue * fine_rate * quantity.
-- 5. Cán bộ quản lý có thể xem chi tiết tiền phạt từng phiếu, tổng tiền phạt đã thu
--    và tổng tiền phạt đang nợ, đồng thời ghi nhận thanh toán (tiền mặt / chuyển khoản).
-- ============================================================================

USE rikkei_lab;

-- Bảng FINES (Quản lý tiền phạt)
CREATE TABLE IF NOT EXISTS fines (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  borrowing_id INT NOT NULL UNIQUE,
  days_overdue INT NOT NULL DEFAULT 0,
  fine_rate INT NOT NULL DEFAULT 10000,
  fine_amount INT NOT NULL DEFAULT 0,
  paid_amount INT NOT NULL DEFAULT 0,
  status ENUM('UNPAID', 'PAID') NOT NULL DEFAULT 'UNPAID',
  paid_at TIMESTAMP NULL DEFAULT NULL,
  payment_method ENUM('CASH', 'TRANSFER') NULL DEFAULT 'CASH',
  note VARCHAR(255) NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_fines_borrowing FOREIGN KEY (borrowing_id) 
    REFERENCES borrowings(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_fines_days_overdue CHECK (days_overdue >= 0),
  CONSTRAINT chk_fines_amount CHECK (fine_amount >= 0),
  CONSTRAINT chk_fines_paid CHECK (paid_amount >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Nạp dữ liệu mẫu ban đầu cho các phiếu mượn quá hạn đã có trong hệ thống
-- Phiếu #13: due_date 2026-11-20, returned_at 2026-11-25 (trễ 5 ngày, qty 1, 50.000 đ) -> ĐÃ THU
INSERT INTO fines (borrowing_id, days_overdue, fine_rate, fine_amount, paid_amount, status, paid_at, payment_method, note)
VALUES 
  (13, 5, 10000, 50000, 50000, 'PAID', '2026-11-25 15:30:00', 'CASH', 'Đã nộp phạt đủ khi trả máy trễ 5 ngày')
ON DUPLICATE KEY UPDATE days_overdue = VALUES(days_overdue), fine_amount = VALUES(fine_amount);

-- Phiếu #14: due_date 2026-11-22, returned_at NULL (trễ 8 ngày tính đến 2026-11-30, qty 1, 80.000 đ) -> CHƯA THU
INSERT INTO fines (borrowing_id, days_overdue, fine_rate, fine_amount, paid_amount, status, paid_at, payment_method, note)
VALUES 
  (14, 8, 10000, 80000, 0, 'UNPAID', NULL, 'CASH', 'Quá hạn 8 ngày chưa hoàn trả thiết bị')
ON DUPLICATE KEY UPDATE days_overdue = VALUES(days_overdue), fine_amount = VALUES(fine_amount);

-- Phiếu #15: due_date 2026-11-24, returned_at NULL (trễ 6 ngày tính đến 2026-11-30, qty 2, 120.000 đ) -> CHƯA THU
INSERT INTO fines (borrowing_id, days_overdue, fine_rate, fine_amount, paid_amount, status, paid_at, payment_method, note)
VALUES 
  (15, 6, 10000, 120000, 0, 'UNPAID', NULL, 'TRANSFER', 'Quá hạn 6 ngày (mượn 2 máy tính)')
ON DUPLICATE KEY UPDATE days_overdue = VALUES(days_overdue), fine_amount = VALUES(fine_amount);

-- Phiếu #16: due_date 2026-11-25, returned_at NULL (trễ 5 ngày tính đến 2026-11-30, qty 3, 150.000 đ) -> CHƯA THU
INSERT INTO fines (borrowing_id, days_overdue, fine_rate, fine_amount, paid_amount, status, paid_at, payment_method, note)
VALUES 
  (16, 5, 10000, 150000, 0, 'UNPAID', NULL, 'CASH', 'Quá hạn 5 ngày (mượn 3 dây cáp Baseus)')
ON DUPLICATE KEY UPDATE days_overdue = VALUES(days_overdue), fine_amount = VALUES(fine_amount);
