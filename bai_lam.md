# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 01
- **Họ tên:**
- **Lớp:**
- **Link repository:**
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 4f45495
- **Phiên bản Node.js (gõ `node -v`):** v22.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Khởi động API ở chế độ mạng chậm: npm run api:cham (cổng 3001) và ứng dụng: npm run dev.
2. Mở trình duyệt truy cập trang http://localhost:5173/products.
3. Tại ô tìm kiếm (search-input), gõ từ khoá "ban" (server sẽ áp dụng độ trễ 2500ms cho từ khoá bắt đầu bằng "ban").
4. Ngay lập tức khi request đầu tiên đang chờ phản hồi (trong khoảng 0.5s - 1s), nhanh chóng xoá "ban" và gõ từ khoá "chuot" (request này chỉ trễ 100ms).
```

Kết quả hiển thị:

```text
Trên giao diện, ô tìm kiếm hiện tại hiển thị từ khoá "chuot", nhưng danh sách sản phẩm trong bảng lại hiển thị kết quả của từ khoá "ban" (các loại bàn phím, bàn làm việc,...).
```

Kết quả đúng:

```text
Danh sách sản phẩm trong bảng phải hiển thị đúng các sản phẩm chứa từ khoá "chuot" hiện tại trên ô tìm kiếm (ví dụ: Chuột không dây M220, Chuột công thái học Vertical,...).
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` bị lỗi **Race Condition** (cạnh tranh bất đồng bộ):
1. Trong chế độ `api:cham`, request tìm kiếm "ban" bị server làm trễ 2,5 giây, trong khi request tìm kiếm "chuot" được gửi sau nhưng chỉ mất 0,1 giây để hoàn thành và cập nhật state trước.
2. Hook của AI không sử dụng `AbortController` (hoặc cờ kiểm tra request hợp lệ) trong hàm dọn dẹp (cleanup function) của `useEffect`. Khi tham số thay đổi, request cũ không bị huỷ mà vẫn chạy ngầm; khi phản hồi của request cũ quay về sau cùng, hàm `setData` của request cũ được gọi và ghi đè dữ liệu lên kết quả của request mới nhất.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | "Viết custom hook useProductSearch tải danh sách sản phẩm theo từ khoá q, danh mục category, trạng thái status và trang page có debounce và huỷ request bằng AbortController." | File `src/hooks/useProductSearch.js`: AI đưa ra hook dùng `AbortController` và `signal`, nhưng trong khối `catch` bắt tất cả lỗi và đặt `setError(err.message)` kể cả khi `axios.isCancel(err)`. | Sửa | Khi đổi tham số, `controller.abort()` làm axios ném lỗi huỷ (`CanceledError`). Nếu không bỏ qua lỗi này, giao diện sẽ chớp nháy thông báo lỗi không mong muốn và loading bị tắt sai thời điểm. | Đã chạy thử gõ từ khoá liên tục: trước khi sửa, bảng nhấp nháy báo lỗi đỏ "canceled"; sau khi thêm điều kiện lọc `axios.isCancel(err)` và kiểm tra `!controller.signal.aborted` ở `finally`, danh sách chuyển mượt mà không lỗi. |
| 2 | "Đồng bộ URL searchParams với ô tìm kiếm có debounce 400ms và bộ lọc category/status trong React Router v6." | File `src/pages/ProductListPage.jsx`: AI gợi ý đặt debounce cập nhật URL ngay trong hàm `onChange` của input bằng `setTimeout` mà không lưu id timer trong effect cleanup. | Sửa | Nếu đặt `setTimeout` trong `onChange` mà không cleanup, mỗi ký tự gõ sẽ sinh ra một timer riêng gây cập nhật URL nhiều lần. Ngoài ra cần đồng bộ hai chiều khi người dùng bấm nút Back/Forward của trình duyệt. | Kiểm tra Network tab trong DevTools: gõ liên tục từ "ban" chỉ có 1 request duy nhất được gửi sau 400ms kể từ lúc ngừng gõ; bấm Back/Forward trình duyệt thì input và filter tự động đổi giá trị tương ứng. |

## Ghi chú (không tính điểm)

Đã xử lý đầy đủ các trường hợp biên:
1. **Từ khoá chỉ có khoảng trắng:** Sử dụng `trimmed = searchInput.trim()`. Nếu từ khoá sau khi trim là rỗng, URL sẽ xoá tham số `q` thay vì gửi chuỗi khoảng trắng lên server, tránh việc hiển thị sai lệch kết quả.
2. **Số trang trên URL không hợp lệ (ví dụ `page=-3`, `page=0`, `page=abc`):** Ép kiểu bằng `parseInt(searchParams.get('page'), 10)`, nếu `isNaN` hoặc `< 1` thì tự động điều chỉnh về trang 1.
3. **Số trang vượt quá tổng số trang (ví dụ `page=999`):** Tính toán `totalPages = Math.max(1, Math.ceil(total / 10))` và khoá nút chuyển trang, đồng thời nếu trang hiện tại lớn hơn `totalPages` thì hiển thị danh sách rỗng kèm số trang hợp lệ.
