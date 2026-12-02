-- ==============================================================================
-- RIKKEI LAB - SEED DATA (PHẦN 1: CHỨC NĂNG CỐT LÕI)
-- Tối thiểu 12 thiết bị, 15 phiếu mượn đủ 3 tình huống: Đang mượn, Quá hạn, Đã trả
-- ==============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE borrowings;
TRUNCATE TABLE equipments;

-- ------------------------------------------------------------------------------
-- 1. Nạp 14 thiết bị mẫu (Đủ 4 nhóm danh mục)
-- ------------------------------------------------------------------------------
INSERT INTO equipments (id, code, name, category, total_quantity, created_at) VALUES
(1,  'LAB-LAP-001', 'Laptop Dell Latitude 5530 (i7/16GB/512GB)', 'laptop',       10, '2026-11-01 08:00:00'),
(2,  'LAB-LAP-002', 'MacBook Pro 14 M2 (16GB/512GB)',            'laptop',        6, '2026-11-01 08:30:00'),
(3,  'LAB-LAP-003', 'ThinkPad T14 Gen 4 (AMD Ryzen 7/16GB)',     'laptop',        8, '2026-11-01 09:00:00'),
(4,  'LAB-LAP-004', 'ASUS TUF Gaming A15 (R7/16GB/RTX4050)',     'laptop',        5, '2026-11-02 10:00:00'),

(5,  'LAB-MON-001', 'Màn hình Dell UltraSharp U2723QE 4K IPS',   'man_hinh',      8, '2026-11-01 09:15:00'),
(6,  'LAB-MON-002', 'Màn hình LG 27QN600 2K 75Hz IPS',           'man_hinh',     12, '2026-11-01 09:30:00'),
(7,  'LAB-MON-003', 'Màn hình Asus ProArt PA248QV 24 inch',      'man_hinh',      6, '2026-11-02 11:00:00'),

(8,  'LAB-MDT-001', 'Kit vi điều khiển STM32F4 Discovery',       'mach_dien_tu', 15, '2026-11-01 10:00:00'),
(9,  'LAB-MDT-002', 'Kit Raspberry Pi 4 Model B (8GB RAM)',      'mach_dien_tu', 10, '2026-11-01 10:30:00'),
(10, 'LAB-MDT-003', 'Mạch Arduino Mega 2560 R3 chính hãng',     'mach_dien_tu', 20, '2026-11-02 14:00:00'),
(11, 'LAB-MDT-004', 'Bộ thu phát ESP32-WROOM-32D IoT',          'mach_dien_tu', 25, '2026-11-03 08:00:00'),

(12, 'LAB-PK-001',  'Cổng chuyển HyperDrive USB-C Hub 8-in-1',   'phu_kien',     15, '2026-11-01 11:00:00'),
(13, 'LAB-PK-002',  'Bút trình chiếu Logitech Spotlight',        'phu_kien',      6, '2026-11-01 11:30:00'),
(14, 'LAB-PK-003',  'Dây cáp Baseus HDMI 2.1 8K dài 2m',         'phu_kien',     30, '2026-11-02 15:00:00');

-- ------------------------------------------------------------------------------
-- 2. Nạp 16 phiếu mượn mẫu (Đủ 3 trạng thái: Đang mượn, Quá hạn, Đã trả)
-- Lưu ý mốc ngày hiện tại giả định: 2026-11-30
-- - Đã trả: returned_at IS NOT NULL
-- - Đang mượn: returned_at IS NULL AND due_date >= '2026-11-30'
-- - Quá hạn: returned_at IS NULL AND due_date < '2026-11-30'
-- ------------------------------------------------------------------------------
INSERT INTO borrowings (id, equipment_id, borrower_name, quantity, borrowed_at, due_date, returned_at, note) VALUES
-- Tình huống 1: Đã trả (6 phiếu)
(1,  1,  'Nguyễn Văn An',       1, '2026-11-05', '2026-11-15', '2026-11-14', 'Đã trả máy nguyên vẹn kèm sạc'),
(2,  5,  'Trần Thị Bích',       2, '2026-11-08', '2026-11-18', '2026-11-17', 'Phục vụ đồ án môn học'),
(3,  8,  'Lê Hoàng Nam',        3, '2026-11-10', '2026-11-20', '2026-11-19', 'Thí nghiệm hệ thống nhúng'),
(4,  2,  'Phạm Minh Tuấn',      1, '2026-11-12', '2026-11-22', '2026-11-21', 'Mượn test ứng dụng Swift'),
(5,  12, 'Đặng Thị Thu',        2, '2026-11-15', '2026-11-25', '2026-11-24', 'Dùng phòng hội thảo tầng 3'),
(6,  6,  'Hoàng Gia Bảo',       1, '2026-11-16', '2026-11-26', '2026-11-26', 'Trả đúng hạn'),

-- Tình huống 2: Đang mượn - Còn trong hạn (6 phiếu)
(7,  1,  'Vũ Đình Trọng',       2, '2026-11-25', '2026-12-05', NULL,         'Mượn làm bài tập lớn phân tán'),
(8,  2,  'Bùi Thu Trang',       1, '2026-11-26', '2026-12-06', NULL,         'Phát triển đồ án tốt nghiệp'),
(9,  6,  'Ngô Minh Tuấn',       2, '2026-11-28', '2026-12-08', NULL,         'Cần màn hình kép lập trình web'),
(10, 8,  'Đinh Phương Thảo',    4, '2026-11-27', '2026-12-07', NULL,         'Thực hành lớp vi điều khiển'),
(11, 9,  'Trịnh Thế Vinh',      2, '2026-11-29', '2026-12-09', NULL,         'Nghiên cứu máy chủ mini Linux'),
(12, 13, 'Chu Đức Thắng',       1, '2026-11-30', '2026-12-10', NULL,         'Thuyết trình báo cáo tiến độ'),

-- Tình huống 3: Quá hạn - Chưa trả (4 phiếu)
(13, 1,  'Đoàn Mỹ Dung',        1, '2026-11-10', '2026-11-20', NULL,         'Chưa liên lạc được với người mượn'),
(14, 5,  'Lương Thùy Linh',     1, '2026-11-12', '2026-11-22', NULL,         'Quá hạn 8 ngày, đã gửi mail nhắc'),
(15, 3,  'Tạ Quang Huy',        2, '2026-11-14', '2026-11-24', NULL,         'Đang chờ mang máy đến phòng Lab'),
(16, 14, 'Mai Khánh Huyền',     3, '2026-11-15', '2026-11-25', NULL,         'Mượn dây cáp thi công mạng');

SET FOREIGN_KEY_CHECKS = 1;
