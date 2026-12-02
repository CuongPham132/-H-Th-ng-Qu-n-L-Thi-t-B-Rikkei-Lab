# NHẬT KÝ PROMPT VÀ XỬ LÝ LỖI (PROMPTS.MD)

> **Dự án:** Rikkei Lab - Quản Lý Mượn Trả Thiết Bị Phòng Thực Hành  
> **Phần thực hiện:** Phần 1 - Chức năng cốt lõi (50 điểm)  
> **Công nghệ:** ReactJS + ExpressJS + MySQL (AI-Driven)

---

## 1. Danh sách Prompt gửi cho AI theo thứ tự

### Prompt 1: Rà soát đề bài và thiết kế lại Database chuẩn 2 bảng
```text
Hãy đọc kỹ đề bài Rikkei Lab Phần 1. Nghiệp vụ trước đây bị mở rộng quá mức (có bảng users, jwt, borrowing_items, trạng thái pending/approved...).
Mục tiêu: Đưa dự án về đúng chuẩn Phần 1 với đúng 2 bảng:
1. equipments (id, code, name, category, total_quantity, created_at)
2. borrowings (id, equipment_id, borrower_name, quantity, borrowed_at, due_date, returned_at, note)
Không có bảng users, không có borrowing_items. Số lượng có thể cho mượn phải do máy chủ tính động (total_quantity trừ tổng số lượng các phiếu chưa trả). Hãy viết lại file db/schema.sql và db/seed.sql với dữ liệu mẫu phong phú bằng tiếng Việt có dấu.
```

### Prompt 2: Cấu hình kết nối MySQL và chuẩn hóa phản hồi lỗi Backend
```text
Cấu hình kết nối MySQL bằng mysql2/promise dạng Connection Pool kết nối tới MySQL local port 3306.
Chuẩn hóa toàn bộ cấu trúc phản hồi lỗi của Backend theo đúng định dạng:
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Thông báo lỗi bằng tiếng Việt có dấu"
  }
}
Cập nhật middleware validate.middleware.js và errorHandler.middleware.js để tự động format mọi lỗi Zod và lỗi hệ thống về định dạng trên.
```

### Prompt 3: Triển khai CRUD Quản lý thiết bị bằng Zod và thuần SQL
```text
Hãy viết module quản lý thiết bị trong backend/src/ (equipment.repository.js, equipment.service.js, equipment.controller.js, equipment.routes.js, equipment.validator.js):
- Sử dụng Zod để validate dữ liệu đầu vào.
- GET /api/equipments: Hỗ trợ tìm kiếm theo tên hoặc mã, lọc theo category enum, phân trang. Mỗi thiết bị trả về availableQuantity được tính động từ total_quantity - tổng số lượng các phiếu chưa trả.
- GET /api/equipments/:id: Trả về chi tiết thiết bị kèm danh sách lịch sử các phiếu mượn của thiết bị đó.
- POST /api/equipments: Thêm mới thiết bị. Kiểm tra mã thiết bị duy nhất (báo lỗi nếu trùng).
- PUT /api/equipments/:id: Cập nhật tên, loại và tổng số lượng. Không cho sửa mã code. Nếu giảm tổng số lượng, không được để nhỏ hơn số lượng đang được mượn.
- DELETE /api/equipments/:id: Xóa thiết bị. Chặn xóa nếu thiết bị đang có phiếu mượn chưa trả.
- Không dùng ORM, viết câu lệnh SQL thuần an toàn với tham số bind (prepared statements).
```

### Prompt 4: Triển khai CRUD Quản lý mượn trả thiết bị
```text
Hãy viết module quản lý mượn trả trong backend/src/ (borrowing.repository.js, borrowing.service.js, borrowing.controller.js, borrowing.routes.js, borrowing.validator.js):
- GET /api/borrowings: Danh sách phiếu mượn có phân trang, tìm kiếm, lọc theo trạng thái:
  + borrowing (Đang mượn): returned_at IS NULL và CURRENT_DATE <= due_date
  + overdue (Quá hạn): returned_at IS NULL và CURRENT_DATE > due_date
  + returned (Đã trả): returned_at IS NOT NULL
- POST /api/borrowings: Tạo phiếu mượn. Ngày mượn tự động lấy ngày hiện tại. Hạn trả tối đa 14 ngày kể từ ngày mượn. Kiểm tra số lượng mượn không vượt quá số lượng còn khả dụng của thiết bị. Chạy trong MySQL transaction để đảm bảo toàn vẹn.
- PATCH /api/borrowings/:id/return (và hỗ trợ POST /return): Xác nhận trả thiết bị. Cập nhật returned_at = ngày hiện tại.
```

### Prompt 5: Tái cấu trúc Frontend React bám sát 2 màn hình đề bài
```text
Tái cấu trúc lại thư mục frontend/src/ theo đúng Phần 1:
- Loại bỏ hoàn toàn cơ chế đăng nhập, đăng ký, JWT token, AuthContext, ProtectedRoute, RoleRoute.
- AppRoutes chỉ gồm 2 màn hình chính:
  + /equipments: Màn hình Quản lý thiết bị
  + /borrowings: Màn hình Quản lý phiếu mượn
  + /: Redirect về /equipments
- Header: Hiển thị tiêu đề ứng dụng phòng lab, bỏ nút đăng xuất và avatar người dùng.
- Sidebar: Chỉ gồm 2 mục điều hướng: "Thiết bị" và "Phiếu mượn".
- Toàn bộ ngày tháng trên giao diện hiển thị theo định dạng dd/mm/yyyy thân thiện với người dùng Việt Nam.
```

### Prompt 6: Xây dựng giao diện tương tác và Modals cho 2 màn hình
```text
Hãy tạo các component modal phục vụ người dùng:
1. EquipmentFormModal: Form Thêm/Sửa thiết bị với validation tức thời (bắt buộc tên, mã, loại, số lượng >= 0).
2. EquipmentDetailModal: Modal xem chi tiết thông tin và bảng lịch sử các lần mượn của thiết bị đó.
3. BorrowingFormModal: Form tạo phiếu mượn mới. Dropdown chỉ chọn những thiết bị có số lượng còn > 0; ngày mượn disabled lấy hôm nay; hạn trả chặn tối đa 14 ngày; số lượng mượn chặn tối đa bằng số lượng còn.
4. ConfirmDialog: Hộp thoại xác nhận khi thực hiện thao tác xóa thiết bị và khi bấm "Trả" thiết bị.
5. StatusBadge: Huy hiệu màu sắc phân biệt rõ 3 trạng thái: Đang mượn (vàng), Quá hạn (đỏ), Đã trả (xanh lá).
```

### Prompt 7: Rà soát, dọn dẹp mã nguồn thừa và kiểm thử E2E
```text
Kiểm tra toàn bộ thư mục backend và frontend:
1. Xóa các file thừa của phiên bản cũ (auth.controller, user.service, các trang admin/borrower/staff cũ).
2. Chạy npm run build ở frontend để đảm bảo không còn import lỗi hay biến không xác định.
3. Khởi chạy thử cả Backend và Frontend, thực hiện kịch bản mượn và trả để xác minh tính đúng đắn của toàn bộ luồng nghiệp vụ.
```

### Prompt 8: Phần 2 - Lựa chọn Hướng A: Quá hạn và Tiền phạt (Đề tài mở)
```text
Tôi chọn Hướng A: Quá hạn và Tiền phạt cho Phần 2 (50 điểm).
Yêu cầu:
1. Thiết kế file db/mo_rong.sql tạo bảng fines (id, borrowing_id, days_overdue, fine_rate, fine_amount, paid_amount, status, paid_at, payment_method, note). Nạp dữ liệu mẫu ban đầu cho các phiếu quá hạn.
2. Xây dựng module backend cho fines:
   - GET /api/fines/summary: Tổng tiền đã thu, tiền đang nợ, số ca vi phạm.
   - GET /api/fines: Danh sách phiếu phạt kèm phân trang, tìm kiếm, lọc trạng thái UNPAID/PAID.
   - POST /api/fines/:id/pay: Thu tiền phạt (chặn thu lần 2).
   - Tự động đồng bộ số ngày trễ theo thời gian thực (DATEDIFF).
3. Xây dựng giao diện React cho Quản lý tiền phạt (/fines):
   - 3 Stat Cards thống kê tổng tiền đã thu, tiền đang nợ và tổng phiếu vi phạm.
   - Bảng danh sách phiếu phạt, định dạng tiền tệ VNĐ và ngày tháng dd/mm/yyyy.
   - Modal PayFineModal xác nhận thu tiền (tiền mặt / chuyển khoản).
   - Thêm menu điều hướng "Tiền phạt" vào Sidebar.
4. Cập nhật README.md mục Phân tích Phần 2 và kiểm tra các ca biên.
```

---

## 2. Các lỗi tự phát hiện ở code do AI sinh ra và cách xử lý

Trong quá trình phát triển với sự hỗ trợ của AI, tôi đã chủ động kiểm tra từng file code, phát hiện các điểm sai lệch so với đề bài và tiến hành xử lý như sau:

### Lỗi 1: AI tự động sinh thêm bảng USERS, JWT Authentication và quy trình duyệt phức tạp
- **Mô tả lỗi:** Khi được yêu cầu làm hệ thống mượn trả, AI thường tự động sinh ra chức năng đăng nhập, đăng ký, bảng `users`, phân quyền Admin/Staff/Borrower, giỏ mượn `borrowing_items`, và quy trình duyệt `PENDING -> APPROVED -> BORROWED`. Điều này làm sai lệch hoàn toàn so với đề bài Phần 1 (vốn chỉ yêu cầu 2 bảng `equipments` và `borrowings`, một phiếu mượn 1 thiết bị, và không yêu cầu đăng nhập).
- **Hậu quả:** Ứng dụng trở nên cồng kềnh, cấu trúc DB sai so với barem chấm điểm Phần 1.
- **Cách xử lý:** 
  - Viết lại toàn bộ `db/schema.sql` chỉ gồm đúng 2 bảng `equipments` và `borrowings`.
  - Loại bỏ các middleware `auth.middleware.js`, `rbac.middleware.js` và các bảng/router liên quan đến user.
  - Đơn giản hóa giao diện React thành 2 màn hình chính: Thiết bị và Phiếu mượn.

---

### Lỗi 2: AI duy trì các cột `available_quantity`, `reserved_quantity`, `borrowed_quantity` trong bảng `equipments`
- **Mô tả lỗi:** AI sinh ra các cột lưu trữ số lượng tồn trực tiếp trong bảng `equipments` và cố gắng cộng/trừ các cột này khi mượn trả.
- **Hậu quả:** Dễ dẫn đến bất đồng bộ dữ liệu (race conditions hoặc dữ liệu bị lệch khi có lỗi xảy ra). Đề bài quy định rõ: *Số lượng có thể cho mượn được tính từ total_quantity trừ tổng số lượng của các phiếu chưa trả. Không duy trì các cột reserved_quantity, borrowed_quantity hoặc available_quantity theo mô hình cũ.*
- **Cách xử lý:**
  - Xóa bỏ hoàn toàn các cột `available_quantity`, `reserved_quantity`, `borrowed_quantity` trong bảng `equipments`.
  - Viết câu truy vấn SQL với `LEFT JOIN borrowings` và `COALESCE(SUM(...), 0)` để máy chủ tính toán động `available_quantity` mỗi khi truy vấn danh sách hoặc chi tiết thiết bị.

---

### Lỗi 3: Lỗi cú pháp khi nạp file `schema.sql` do dấu chấm phẩy `;` nằm trong `COMMENT`
- **Mô tả lỗi:** Khi AI viết câu lệnh SQL tạo bảng:
  ```sql
  code VARCHAR(20) NOT NULL UNIQUE COMMENT 'Mã thiết bị, ví dụ LAB-001; không trùng',
  ```
  Script nạp DB tự động chia tách các câu lệnh SQL dựa vào ký tự `;` (`split(';')`), dẫn tới câu lệnh bị cắt đôi tại vị trí dấu `;` trong chuỗi comment, gây ra lỗi `ER_PARSE_ERROR`.
- **Cách xử lý:**
  - Rà soát toàn bộ file `schema.sql` và `seed.sql`, thay thế các dấu chấm phẩy `;` bên trong comment bằng dấu gạch ngang `-` hoặc dấu phẩy `,`.

---

### Lỗi 4: Xử lý múi giờ và giới hạn hạn trả 14 ngày
- **Mô tả lỗi:** Khi kiểm tra điều kiện mượn không quá 14 ngày, AI sử dụng `new Date(due_date) - new Date(borrowed_at)`. Do múi giờ địa phương Việt Nam (UTC+7), việc parse chuỗi ngày `YYYY-MM-DD` trực tiếp bằng `new Date()` có thể hiểu là 00:00:00 UTC, gây ra sự chênh lệch vài giờ dẫn đến việc từ chối các ngày hợp lệ hoặc cho phép mượn sang ngày thứ 15.
- **Cách xử lý:**
  - Chuẩn hóa việc tính số ngày mượn:
    ```javascript
    const borrowedTime = new Date(borrowed_at + 'T00:00:00Z').getTime();
    const dueTime = new Date(due_date + 'T00:00:00Z').getTime();
    const diffDays = Math.round((dueTime - borrowedTime) / (1000 * 60 * 60 * 24));
    if (diffDays < 0 || diffDays > 14) {
      throw new AppError(400, 'Hạn trả không được vượt quá 14 ngày kể từ ngày mượn', 'INVALID_DUE_DATE');
    }
    ```
  - Cả phía Frontend cũng thiết lập thuộc tính `min` và `max` trên thẻ `<input type="date">` để chặn người dùng chọn ngày ngoài khoảng `[hôm nay, hôm nay + 14 ngày]`.

---

### Lỗi 5: Trả thiết bị sử dụng nhầm phương thức HTTP và thiếu hỗ trợ tương thích
- **Mô tả lỗi:** AI ban đầu chỉ định nghĩa route `POST /api/borrowings/:id/return`, trong khi một số tài liệu chuẩn RESTful khuyến nghị dùng `PATCH /api/borrowings/:id/return`.
- **Cách xử lý:**
  - Cấu hình Backend hỗ trợ cả hai phương thức:
    ```javascript
    router.patch('/:id/return', borrowingController.returnBorrowing);
    router.post('/:id/return', borrowingController.returnBorrowing);
    ```
  - Giúp API hoạt động linh hoạt, tương thích với cả Postman lẫn thư viện Axios phía Frontend.

---

### Lỗi 6: Định dạng ngày tháng không đồng nhất giữa Backend và Frontend
- **Mô tả lỗi:** AI trả về ngày tháng dưới dạng timestamp ISO `2026-11-20T00:00:00.000Z` và hiển thị nguyên bản lên giao diện, gây khó đọc cho người dùng Việt Nam.
- **Cách xử lý:**
  - Viết hàm tiện ích `formatDate(dateString)` tại `frontend/src/utils/format.js` để chuyển đổi mọi định dạng ngày về chuẩn `dd/mm/yyyy` (ví dụ: `20/11/2026`).
  - Áp dụng trên toàn bộ các cột bảng danh sách thiết bị, lịch sử mượn và danh sách phiếu mượn.

---

### Lỗi 7: AI tính tiền phạt cố định theo phiếu mà không nhân với số lượng thiết bị mượn
- **Mô tả lỗi:** Khi viết câu query tính tiền phạt cho phiếu quá hạn, AI chỉ tính `days_overdue * fine_rate`. Nếu một sinh viên mượn 3 chiếc laptop hoặc 5 bo mạch điện tử giữ quá hạn thì mức phạt lại bằng với người chỉ mượn 1 chiếc.
- **Cách xử lý:**
  - Điều chỉnh công thức tính tiền phạt chính xác theo số lượng thiết bị:
    $$\text{fine\_amount} = \text{days\_overdue} \times \text{fine\_rate} \times \text{b.quantity}$$
  - Đảm bảo tính răn đe và công bằng trong quản lý tài sản phòng lab.

---

### Lỗi 8: Không chặn hành vi thu tiền phạt 2 lần (Double Payment)
- **Mô tả lỗi:** AI viết hàm thanh toán tiền phạt mà không kiểm tra trạng thái hiện tại của phiếu phạt, dẫn đến việc nhân viên có thể vô tình bấm thu tiền nhiều lần cho cùng một phiếu phạt đã thanh toán.
- **Cách xử lý:**
  - Kiểm tra ở tầng Service: nếu `fine.status === 'PAID'`, ngay lập tức ném lỗi nghiệp vụ `400 ALREADY_PAID` với thông báo: *"Phiếu phạt này đã được thanh toán trước đó, không thể thu tiền lần 2."*
  - Trên giao diện React, ẩn nút "Thu tiền" đối với các phiếu đã có trạng thái `PAID`, chỉ hiển thị huy hiệu "Đã thu" kèm ngày giờ và hình thức thanh toán.
