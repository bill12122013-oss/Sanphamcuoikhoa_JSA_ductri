"use strict";
// Dùng chung cho danh sách và chi tiết, giữ key/cấu trúc giỏ cũ của em.
function readShoeCart() {
  try {
    const value = JSON.parse(localStorage.getItem("shoesZoneCart") || "[]");
    if (!Array.isArray(value)) return [];
    const clean = value.filter(item => item && Number.isSafeInteger(item.id) && item.id > 0 &&
      API_CONFIG.SIZES.includes(item.size) && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 9999);
    const rows = [];
    clean.forEach(item => {
      const existing = rows.find(row => row.id === item.id && row.size === item.size);
      if (existing) existing.quantity += item.quantity;
      else rows.push({ id: item.id, size: item.size, quantity: item.quantity });
    });
    return rows;
  } catch { return []; }
}

function saveShoeToCart(product, size, quantity) {
  if (!API_CONFIG.SIZES.includes(size)) throw new Error("Vui lòng chọn size hợp lệ.");
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Số lượng phải là số nguyên lớn hơn 0.");
  const cart = readShoeCart();
  // Stock API là cho cả mẫu giày: cộng TẤT CẢ size trước khi kiểm tra.
  const total = cart.filter(item => item.id === product.id).reduce((sum, item) => sum + item.quantity, 0);
  if (total + quantity > product.stock) throw new Error("Tổng số lượng của các size vượt tồn kho mẫu.");
  const existing = cart.find(item => item.id === product.id && item.size === size);
  if (existing) existing.quantity += quantity;
  else cart.push({ id: product.id, size, quantity });
  // Ghi lỗi thì throw để UI không báo đã thêm thành công.
  writeShoeCart(cart);
}

// Chỉ lưu ID, size và số lượng; tên/ảnh/giá đọc lại từ API.
function writeShoeCart(rows) {
  Store.write("shoesZoneCart", rows.map(row => ({ id: row.id, size: row.size, quantity: row.quantity })));
  refreshShoeBadge();
}
function refreshShoeBadge() {
  const total = readShoeCart().reduce((sum, row) => sum + row.quantity, 0);
  document.querySelectorAll("#cart-count").forEach(el => { el.textContent = total; });
}
function validateShoeStock(rows, product) {
  const quantity = rows.filter(row => row.id === product.id).reduce((sum, row) => sum + row.quantity, 0);
  if (rows.some(row => row.id === product.id && (!Number.isInteger(row.quantity) || row.quantity < 1)) || quantity > product.stock) {
    throw new Error("Số lượng phải là số nguyên dương; tổng các size của " + product.name + " không vượt " + product.stock + " đôi.");
  }
}
function shoeMoney(value) { return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value); }
window.addEventListener("storage", refreshShoeBadge);
refreshShoeBadge();
