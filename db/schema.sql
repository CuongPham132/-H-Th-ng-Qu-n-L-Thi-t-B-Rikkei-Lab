-- ==============================================================================
-- RIKKEI LAB - DATABASE SCHEMA (PHẦN 1: CHỨC NĂNG CỐT LÕI)
-- Target DBMS: MySQL 8.4 (InnoDB)
-- Charset: utf8mb4 | Collation: utf8mb4_0900_ai_ci
-- ==============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS borrowings;
DROP TABLE IF EXISTS equipments;

-- ------------------------------------------------------------------------------
-- 1. Bảng equipments (Quản lý thiết bị)
-- ------------------------------------------------------------------------------
CREATE TABLE equipments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE COMMENT 'Mã thiết bị, ví dụ LAB-001 - không trùng',
    name VARCHAR(150) NOT NULL COMMENT 'Tên thiết bị, bắt buộc',
    category ENUM('laptop', 'man_hinh', 'mach_dien_tu', 'phu_kien') NOT NULL COMMENT 'Phân loại thiết bị',
    total_quantity INT NOT NULL DEFAULT 0 COMMENT 'Tổng số thiết bị trung tâm có, không âm',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Thời điểm thêm vào hệ thống',
    CONSTRAINT chk_equipments_total_quantity CHECK (total_quantity >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Danh mục thiết bị phòng thực hành';

-- ------------------------------------------------------------------------------
-- 2. Bảng borrowings (Phiếu mượn thiết bị)
-- ------------------------------------------------------------------------------
CREATE TABLE borrowings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    equipment_id INT NOT NULL COMMENT 'Khóa ngoại tới equipments.id',
    borrower_name VARCHAR(120) NOT NULL COMMENT 'Tên người mượn, bắt buộc',
    quantity INT NOT NULL DEFAULT 1 COMMENT 'Số lượng mượn, lớn hơn 0',
    borrowed_at DATE NOT NULL COMMENT 'Ngày mượn',
    due_date DATE NOT NULL COMMENT 'Hạn trả',
    returned_at DATE NULL DEFAULT NULL COMMENT 'Ngày trả, để trống khi chưa trả',
    note VARCHAR(255) NULL DEFAULT NULL COMMENT 'Ghi chú, có thể để trống',
    CONSTRAINT fk_borrowings_equipment FOREIGN KEY (equipment_id) 
        REFERENCES equipments (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_borrowings_quantity CHECK (quantity > 0),
    CONSTRAINT chk_borrowings_dates CHECK (due_date >= borrowed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Quản lý phiếu mượn trả thiết bị';

SET FOREIGN_KEY_CHECKS = 1;
