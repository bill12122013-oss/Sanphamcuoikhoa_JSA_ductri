# Đọc và phát triển tiếp Shoes Zone

Mở thư mục Sanphamcuoikhoa_JSA_ductri trong VS Code, chạy index.html bằng Live Server.
Cần Internet để tải Bootstrap, ảnh và DummyJSON. Không cần npm/backend.

## Thứ tự đọc file

1. products.html: tìm product-list, product-card-template và product-sort.
2. JS/config.js: URL, danh mục giày, size và hệ số quy đổi demo.
3. JS/api.js: fetch -> response.ok -> response.json() -> data.products -> normalizeProduct.
   Chi tiết trả một object sản phẩm; danh sách trả object có mảng products.
4. JS/product.js: clone template, điền textContent, truyền ID sang URL chi tiết,
   tìm tên/sắp giá trên mảng đã tải và thêm giỏ theo size.
5. JS/product-detail.js: URLSearchParams đọc ID -> fetchProductById -> renderProduct.
   Phần gợi ý lấy cùng danh mục và bỏ ID hiện tại.
6. JS/storage.js và JS/cart-store.js: JSON đọc/ghi, chọn size, kiểm tra số nguyên,
   cộng tổng các size, gộp dòng cùng ID/size, cập nhật badge.
7. JS/cart.js: lấy ID không trùng -> fetch API -> kết hợp size/quantity -> render -> tính tiền.
8. checkout.html và JS/checkout.js: render tóm tắt -> readReceiver -> kiểm tra lại API
   -> lưu đơn demo -> xóa giỏ -> hiện xác nhận.
9. JS/account.js, login.js, register.js, profile.js: validate tài khoản và hiện tên/email.
10. JS/contact.js: kiểm tra form và lưu liên hệ demo.

## Theo dõi một sản phẩm

F12 -> Network -> Fetch/XHR -> tải products.html:
https://dummyjson.com/products/category/mens-shoes?limit=24

Bấm một card, xem ID trên URL và request /products/ID. Refresh chi tiết vẫn gọi lại
đúng ID. API trả giá USD; bài quy đổi theo hệ số minh họa 25.000 để dùng VND thống nhất.

Application -> Local Storage -> shoesZoneCart chỉ có id, size, quantity.
Giỏ cũ vẫn đọc được nhưng khi lưu tiếp chỉ giữ ba trường này, bỏ giá/tên/ảnh cũ.
Cùng ID khác size tách dòng; stock là của cả mẫu giày nên phải cộng mọi size.

Đổi số lượng trong giỏ rồi bấm Cập nhật. Dòng lỗi chưa được tính tiền; chưa cho đặt đơn.
Checkout lấy lại API khi xác nhận. Giá thay đổi thì xem tổng mới và xác nhận lại.
Đơn demo gần nhất ở shoesZoneLastOrder, có tên/giá tại lúc đặt và size từng dòng.
Giỏ chỉ xóa sau khi lưu đơn thành công. Refresh URL có ?order=... để xem lại xác nhận.

## Bài tập tiếp theo

Thêm checkbox Còn hàng vào danh sách, kết hợp tìm tên và sắp giá. Lọc mảng đã tải,
không fetch lại mỗi lần gõ, không sửa mảng gốc. Thử form sai, số lượng sai và mất mạng.

Ctrl+Shift+F tìm product-list, fetchProducts, fetchProductById, saveShoeToCart,
readShoeCart, readCheckoutItems để lần từ HTML sang JS.

Đây là dữ liệu và tài khoản thực hành. Mật khẩu demo còn lưu ở shoesZoneUsers,
không dùng mật khẩu thật. Đơn/liên hệ chỉ ở trình duyệt, không thanh toán hoặc gửi server.
Xem NOTE_REVIEW_CUA_THAY.txt để biết các phần thầy đã chỉnh và bài tập buổi sau.
