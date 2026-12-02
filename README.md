# Rikkei Lab - Quản Lý Mượn Trả Thiết Bị Phòng Thực Hành

> Dự án luyện tập tổng hợp: ReactJS + Express + MySQL (Chuẩn Phần 1 - 50 điểm)

---

## 1. Giới thiệu dự án

**Rikkei Lab** là ứng dụng web quản lý mượn trả thiết bị phòng thực hành (laptop, màn hình, bo mạch điện tử, phụ kiện), giúp cán bộ quản lý phòng lab theo dõi chính xác:
- Danh mục và số lượng tồn kho khả dụng của từng thiết bị theo thời gian thực.
- Thông tin mượn trả: người mượn, số lượng mượn, hạn trả và tình trạng quá hạn.
- Xử lý mượn mới và thu hồi hoàn trả thiết bị nhanh chóng, minh bạch.

---

## 2. Công nghệ sử dụng

- **Frontend:**
  - React 18
  - Vite (Build Tool & Dev Server)
  - React Router DOM v6 (Điều hướng SPA)
  - Axios (HTTP Client)
  - Pure CSS / Modern CSS Variables (Navy/Blue design system, responsive mobile & desktop)
- **Backend:**
  - Node.js (>= 18)
  - Express.js (v4)
  - CommonJS modules
  - `mysql2/promise` (kết nối MySQL Pool, không sử dụng ORM)
  - `zod` (Validation schema nghiêm ngặt cho query, params và body)
  - `cors`, `helmet`, `morgan` (Bảo mật và logging HTTP request)
- **Cơ sở dữ liệu:**
  - MySQL 8.0
  - 2 bảng chuẩn hóa theo đúng đề bài: `equipments` và `borrowings`

---

## 3. Cấu trúc thư mục

```text
RIKKEILAB/
├── backend/
│   ├── src/
│   │   ├── config/             # Cấu hình Database pool và biến môi trường (env.js)
│   │   ├── constants/          # Hằng số hệ thống (danh mục thiết bị, trạng thái mượn)
│   │   ├── controllers/        # Điều hướng request/response (equipment, borrowing)
│   │   ├── middleware/         # Middleware validate Zod, errorHandler tập trung
│   │   ├── repositories/       # Tầng truy vấn cơ sở dữ liệu thuần qua SQL
│   │   ├── routes/             # Định tuyến API (/api/equipments, /api/borrowings)
│   │   ├── services/           # Nghiệp vụ tính số lượng tồn, kiểm tra hạn 14 ngày
│   │   ├── utils/              # Chuẩn hóa apiResponse, appError, transactionRunner
│   │   ├── validators/         # Zod schemas (create/update equipment, create borrowing)
│   │   ├── app.js              # Cấu hình Express app
│   │   └── server.js           # Khởi động server
│   ├── .env                    # Biến môi trường Backend
│   ├── .env.example
│   └── package.json
├── db/
│   ├── schema.sql              # Khởi tạo 2 bảng equipments và borrowings
│   └── seed.sql                # Dữ liệu mẫu (14 thiết bị, 16 phiếu mượn đủ 3 trạng thái)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── borrowing/      # BorrowingFormModal
│   │   │   ├── common/         # ConfirmDialog, Pagination, StatusBadge, Loading, EmptyState
│   │   │   ├── equipment/      # EquipmentFormModal, EquipmentDetailModal
│   │   │   └── layout/         # Header, Sidebar, MainLayout
│   │   ├── contexts/           # ToastContext (thông báo popup)
│   │   ├── pages/              # 2 màn hình chính: EquipmentListPage, BorrowingListPage
│   │   ├── routes/             # AppRoutes (điều hướng /equipments, /borrowings)
│   │   ├── services/           # Axios service: equipment.service.js, borrowing.service.js
│   │   ├── styles/             # CSS modules (layout.css, components.css, variables.css)
│   │   ├── utils/              # constants.js, format.js (formatDate dd/mm/yyyy)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env                    # Biến môi trường Frontend (VITE_API_URL)
│   └── package.json
├── README.md                   # Tài liệu hướng dẫn, Giả định, Phân tích
└── prompts.md                  # Nhật ký prompt AI và xử lý lỗi
```

---

## 4. Hướng dẫn cài đặt và khởi chạy

### 4.1. Chuẩn bị Cơ sở dữ liệu (MySQL)

1. Mở MySQL client (MySQL Workbench, DBeaver hoặc terminal `mysql -u root -p`).
2. Tạo cơ sở dữ liệu và phân quyền người dùng (khuyến nghị):
   ```sql
   CREATE DATABASE IF NOT EXISTS rikkei_lab CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER IF NOT EXISTS 'rikkei_user'@'%' IDENTIFIED BY 'RikkeiSecurePassword2026!';
   GRANT ALL PRIVILEGES ON rikkei_lab.* TO 'rikkei_user'@'%';
   FLUSH PRIVILEGES;
   ```
3. Chạy lần lượt 2 file SQL trong thư mục `db/`:
   - `db/schema.sql`: Khởi tạo bảng `equipments` và `borrowings`.
   - `db/seed.sql`: Nạp sẵn 14 thiết bị thuộc 4 danh mục và 16 phiếu mượn mẫu.

### 4.2. Cấu hình & Chạy Backend

1. Di chuyển vào thư mục backend:
   ```bash
   cd backend
   npm install
   ```
2. Kiểm tra file `.env` tại `backend/.env` (điều chỉnh tài khoản/mật khẩu MySQL nếu khác):
   ```env
   PORT=5000
   NODE_ENV=development
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=rikkei_user
   DB_PASSWORD=RikkeiSecurePassword2026!
   DB_NAME=rikkei_lab
   DB_CONNECTION_LIMIT=10
   ```
3. Khởi động Backend server:
   ```bash
   npm run dev
   # Hoặc: npm start
   ```
   > Backend sẽ chạy tại: `http://localhost:5000` (Health check: `http://localhost:5000/health`).

### 4.3. Cấu hình & Chạy Frontend

1. Mở cửa sổ terminal mới, di chuyển vào thư mục frontend:
   ```bash
   cd frontend
   npm install
   ```
2. Kiểm tra file `.env` tại `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
3. Khởi động ứng dụng React với Vite:
   ```bash
   npm run dev
   ```
4. Truy cập trình duyệt tại địa chỉ: `http://localhost:5173`.

---

## 5. Mục Giả định (Assumptions)

Theo yêu cầu của đề bài, các quyết định thiết kế và quy tắc nghiệp vụ hợp lý nhất được giả định và hiện thực như sau:

1. **Phạm vi chuẩn Phần 1 (50 điểm):**
   - Hệ thống không có bảng `USERS`, không sử dụng xác thực JWT/Token hay phân quyền tài khoản (Admin/Staff/Borrower). Bất kỳ ai truy cập giao diện quản trị phòng lab đều có thể xem danh sách, thực hiện mượn và trả thiết bị.
   - Giao diện tập trung vào 2 màn hình chính trực quan: **Thiết bị** (`/equipments`) và **Phiếu mượn** (`/borrowings`).
2. **Quy tắc tính số lượng khả dụng (`available_quantity`):**
   - Cơ sở dữ liệu không duy trì các cột dư thừa như `available_quantity`, `reserved_quantity` hay `borrowed_quantity` trong bảng `equipments`.
   - Số lượng còn của thiết bị được tính toán động (dynamically computed) trên máy chủ:
     $$\text{available\_quantity} = \text{total\_quantity} - \sum_{\text{phiếu chưa trả}} \text{quantity}$$
     (với các phiếu mượn có `returned_at IS NULL`).
3. **Quy tắc xác định 3 trạng thái phiếu mượn:**
   - Trạng thái phiếu mượn không lưu cứng dạng cột enum trong DB mà được suy luận trực tiếp từ dữ liệu:
     - **Đang mượn (`borrowing`):** `returned_at IS NULL` và `CURRENT_DATE <= due_date`.
     - **Quá hạn (`overdue`):** `returned_at IS NULL` và `CURRENT_DATE > due_date`.
     - **Đã trả (`returned`):** `returned_at IS NOT NULL`.
4. **Quy tắc mượn thiết bị:**
   - Ngày mượn (`borrowed_at`) tự động lấy ngày hiện tại của hệ thống.
   - Hạn trả (`due_date`) do người dùng chọn nhưng bắt buộc không quá **14 ngày** kể từ ngày mượn (`due_date <= borrowed_at + 14 ngày`) và không được trước ngày mượn.
   - Số lượng mượn (`quantity`) phải là số nguyên $> 0$ và $\le \text{available\_quantity}$ của thiết bị tại thời điểm tạo phiếu. Nếu vượt quá, hệ thống chặn lại và báo lỗi bằng tiếng Việt rõ ràng.
5. **Quy tắc trả thiết bị:**
   - Chỉ có các phiếu có trạng thái **Đang mượn** hoặc **Quá hạn** mới hiển thị thao tác "Trả".
   - Khi bấm "Trả", hệ thống hiển thị hộp thoại xác nhận. Sau khi xác nhận, `returned_at` được gán bằng ngày hiện tại (`CURRENT_DATE`). Ngay lập tức, số lượng còn khả dụng của thiết bị tăng lên tương ứng.
6. **Quy tắc sửa và xóa thiết bị:**
   - **Sửa thiết bị:** Cho phép sửa tên, loại và tổng số lượng (`total_quantity`). Mã thiết bị (`code`) là định danh duy nhất và không cho phép sửa. Nếu giảm `total_quantity`, tổng số lượng mới không được nhỏ hơn số lượng thiết bị đang được mượn ở các phiếu chưa trả.
   - **Xóa thiết bị:** Chỉ cho phép xóa khi thiết bị không có phiếu mượn nào còn đang mượn (chưa trả). Ràng buộc khóa ngoại `FOREIGN KEY (equipment_id) REFERENCES equipments(id) ON DELETE RESTRICT` được thiết lập ở tầng DB để đảm bảo toàn vẹn dữ liệu.
7. **Định dạng hiển thị ngày tháng:**
   - Dữ liệu lưu trong MySQL dạng chuẩn `DATE` (`YYYY-MM-DD`).
   - Trên toàn bộ giao diện người dùng React, ngày tháng được định dạng chuẩn Việt Nam: `dd/mm/yyyy` (ví dụ: `25/11/2026`).

---

## 6. Mục Phân tích (Analysis)

### 6.1. Thiết kế Cơ sở dữ liệu (MySQL)

Hệ thống sử dụng đúng 2 bảng chuẩn hóa:

```sql
-- Bảng 1: equipments (Thiết bị)
CREATE TABLE equipments (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  category ENUM('laptop', 'man_hinh', 'mach_dien_tu', 'phu_kien') NOT NULL,
  total_quantity INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_equipments_total_qty CHECK (total_quantity >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng 2: borrowings (Phiếu mượn)
CREATE TABLE borrowings (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  equipment_id INT NOT NULL,
  borrower_name VARCHAR(120) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  borrowed_at DATE NOT NULL,
  due_date DATE NOT NULL,
  returned_at DATE NULL DEFAULT NULL,
  note VARCHAR(255) NULL DEFAULT NULL,
  CONSTRAINT fk_borrowings_equipment FOREIGN KEY (equipment_id) 
    REFERENCES equipments(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_borrowings_quantity CHECK (quantity > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 6.2. Danh sách API Endpoints

Mọi phản hồi lỗi đều tuân thủ chặt chẽ định dạng chuẩn:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Thông báo lỗi bằng tiếng Việt có dấu thân thiện"
  }
}
```

#### Quản lý Thiết bị (`/api/equipments`)

| Phương thức | Endpoint | Chức năng | Tham số / Body |
|---|---|---|---|
| `GET` | `/api/equipments` | Lấy danh sách thiết bị (có tính `availableQuantity`) | `page`, `limit`, `search`, `category` |
| `GET` | `/api/equipments/:id` | Xem chi tiết thiết bị & lịch sử mượn trả | URL param `:id` |
| `POST` | `/api/equipments` | Thêm thiết bị mới | `{ code, name, category, total_quantity }` |
| `PUT` | `/api/equipments/:id` | Cập nhật tên, loại, tổng số lượng | `{ name, category, total_quantity }` |
| `DELETE` | `/api/equipments/:id` | Xóa thiết bị (chặn nếu đang có phiếu mượn) | URL param `:id` |

#### Quản lý Mượn trả (`/api/borrowings`)

| Phương thức | Endpoint | Chức năng | Tham số / Body |
|---|---|---|---|
| `GET` | `/api/borrowings` | Lấy danh sách phiếu mượn (kèm trạng thái) | `page`, `limit`, `search`, `status` (`borrowing`, `overdue`, `returned`) |
| `GET` | `/api/borrowings/:id` | Xem chi tiết phiếu mượn | URL param `:id` |
| `POST` | `/api/borrowings` | Tạo phiếu mượn thiết bị | `{ equipment_id, borrower_name, quantity, due_date, note }` |
| `PATCH` | `/api/borrowings/:id/return` | Xác nhận trả thiết bị (gán ngày trả = hôm nay) | URL param `:id` |
| `POST` | `/api/borrowings/:id/return` | Hỗ trợ endpoint trả dạng POST tương thích | URL param `:id` |

---

## 7. Kiểm thử và Xác minh

Dự án đã được kiểm thử toàn diện:
1. **Kiểm tra nghiệp vụ mượn:**
   - Mượn số lượng vượt quá số lượng còn $\rightarrow$ Báo lỗi `Số lượng yêu cầu mượn vượt quá số lượng còn khả dụng`.
   - Hạn trả vượt quá 14 ngày $\rightarrow$ Báo lỗi `Hạn trả không được vượt quá 14 ngày kể từ ngày mượn`.
   - Mượn thành công $\rightarrow$ Số lượng còn tự động giảm tức thời.
2. **Kiểm tra nghiệp vụ trả:**
   - Bấm nút "Trả" và xác nhận $\rightarrow$ `returned_at` được cập nhật, trạng thái chuyển sang `Đã trả`, số lượng còn của thiết bị tự động tăng lại.
3. **Kiểm tra nghiệp vụ thiết bị:**
   - Thêm mã trùng $\rightarrow$ Báo lỗi `Mã thiết bị đã tồn tại`.
   - Xóa thiết bị đang có người mượn $\rightarrow$ Báo lỗi `Không thể xóa thiết bị đang có phiếu mượn chưa trả`.
4. **Kiểm tra giao diện:**
   - Responsive trên cả máy tính (desktop) và thiết bị di động (mobile).
   - Định dạng ngày hiển thị `dd/mm/yyyy` chuẩn xác trên tất cả các bảng và modal.

---

## 8. Phần 2: Đề tài mở rộng - Hướng A: Quá hạn và Tiền phạt (50 điểm)

### 8.1. Phân tích bài toán & Mong muốn của khách hàng

Trong thực tế vận hành phòng thực hành Rikkei Lab, việc người mượn giữ thiết bị quá hạn gây ảnh hưởng trực tiếp đến kế hoạch thực hành của các sinh viên và lớp học khác. Khách hàng mong muốn:
1. **Thiết lập chế tài xử phạt rõ ràng:** Người mượn trả muộn sẽ bị tính phí phạt theo từng ngày quá hạn.
2. **Minh bạch số tiền phạt:** Nhân viên quản lý phòng lab cần thấy rõ từng phiếu mượn đang nợ bao nhiêu tiền phạt, tính theo số lượng thiết bị và số ngày trễ thực tế.
3. **Báo cáo tài chính thu phạt:** Hệ thống cần hiển thị số liệu tổng hợp: tổng tiền phạt đã thu và tổng tiền phạt đang nợ còn tồn đọng.
4. **Quy trình thu tiền nhanh gọn:** Nhân viên có thể ghi nhận đã thu tiền phạt (tiền mặt hoặc chuyển khoản) và lưu vết biên lai/ghi chú.

---

### 8.2. Các giả định nghiệp vụ (Assumptions)

1. **Đơn giá phạt:** Áp dụng mức phạt cố định **10.000 VNĐ / ngày quá hạn / 1 thiết bị**.
2. **Công thức tính số ngày trễ (`days_overdue`):**
   - **Phiếu quá hạn chưa trả:** $\text{days\_overdue} = \text{DATEDIFF}(\text{CURRENT\_DATE}, \text{due\_date})$. Số ngày trễ và tiền phạt sẽ tự động tăng theo từng ngày trôi qua cho đến khi người mượn mang trả thiết bị.
   - **Phiếu quá hạn đã trả:** $\text{days\_overdue} = \text{DATEDIFF}(\text{returned\_at}, \text{due\_date})$. Số ngày trễ và tiền phạt được chốt cố định theo ngày trả thực tế ghi nhận trên phiếu.
   - **Phiếu trả đúng hạn hoặc trước hạn:** $\text{days\_overdue} = 0$, không phát sinh tiền phạt.
3. **Công thức tính tổng tiền phạt:**
   $$\text{fine\_amount} = \text{days\_overdue} \times 10.000 \times \text{quantity}$$
   *(Ví dụ: Mượn 2 chiếc laptop, quá hạn 3 ngày $\rightarrow$ Tiền phạt $= 3 \times 10.000 \times 2 = 60.000\text{ VNĐ}$)*.
4. **Quy trình thu tiền phạt:**
   - Khi nhân viên bấm "Thu tiền", hệ thống yêu cầu xác nhận phương thức (`CASH` - Tiền mặt hoặc `TRANSFER` - Chuyển khoản) và ghi chú.
   - Sau khi xác nhận, phiếu phạt chuyển trạng thái `status = 'PAID'`, `paid_amount = fine_amount`, và `paid_at = NOW()`.
   - Một phiếu phạt đã thu tiền sẽ bị khóa, không được phép thu lần thứ hai.

---

### 8.3. Thiết kế Cơ sở dữ liệu bổ sung (`db/mo_rong.sql`)

Hệ thống bổ sung bảng `fines` liên kết chặt chẽ với bảng `borrowings`:

```sql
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
```

---

### 8.4. Danh sách API bổ sung cho Quản lý Tiền phạt

| Phương thức | Endpoint | Chức năng | Body / Query |
|---|---|---|---|
| `GET` | `/api/fines/summary` | Lấy thống kê KPI: tổng tiền đã thu, tiền đang nợ, số phiếu vi phạm | Không có |
| `GET` | `/api/fines` | Danh sách phiếu phạt (hỗ trợ phân trang, tìm kiếm) | `status` (`UNPAID`, `PAID`), `search`, `page`, `limit` |
| `POST` | `/api/fines/:id/pay` | Ghi nhận thu tiền phạt cho một phiếu | `{ payment_method: "CASH" \| "TRANSFER", note?: string }` |

---

### 8.5. Phân tích các ca biên (Edge Cases) đã lường trước và xử lý

1. **Ca biên 1: Trả đúng hạn hoặc trước hạn:**
   - Xử lý: Không tạo bản ghi trong bảng `fines` (hoặc `fine_amount = 0`), danh sách tiền phạt chỉ quản lý các trường hợp thực sự vi phạm.
2. **Ca biên 2: Quá hạn nhiều ngày nhưng chưa hoàn trả thiết bị:**
   - Xử lý: Cơ chế `syncOverdueFines` tự động cập nhật số ngày trễ `days_overdue` theo ngày thực tế hiện tại (`CURRENT_DATE`), đảm bảo số tiền nợ hiển thị luôn chính xác theo thời gian thực mà không cần cài đặt cronjob phức tạp.
3. **Ca biên 3: Thu tiền phạt 2 lần (Double Payment):**
   - Xử lý: Tầng Service kiểm tra `if (fine.status === 'PAID')`, trả về mã lỗi `400 ALREADY_PAID` với thông báo tiếng Việt: *"Phiếu phạt này đã được thanh toán trước đó, không thể thu tiền lần 2."*
4. **Ca biên 4: Mượn số lượng lớn bị quá hạn (`quantity > 1`):**
   - Xử lý: Công thức phạt luôn nhân với `b.quantity` để tính tiền phạt lũy kế theo từng thiết bị đang bị chiếm giữ trái hạn.
5. **Ca biên 5: Phương thức thanh toán không hợp lệ:**
   - Xử lý: Zod Schema chặn ngay tại middleware với thông báo: *"Phương thức thanh toán phải là CASH (Tiền mặt) hoặc TRANSFER (Chuyển khoản)."*
6. **Ca biên 6: Hiển thị tiền tệ trên giao diện:**
   - Xử lý: Toàn bộ số tiền phạt được định dạng chuẩn tiền tệ Việt Nam `formatCurrency()` (ví dụ: `150.000 ₫`, `80.000 ₫`) giúp người dùng quan sát trực quan.

