"use strict";
// Dùng chung cho danh sách và chi tiết, giữ key/cấu trúc giỏ cũ của em.
function readShoeCart() {
  try {
    const value = JSON.parse(localStorage.getItem("shoesZoneCart") || "[]");
    if (!Array.isArray(value)) return [];
    return value.filter(item => item && Number.isSafeInteger(item.id) && item.id > 0 &&
      API_CONFIG.SIZES.includes(item.size) && Number.isInteger(item.quantity) && item.quantity > 0);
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
  else cart.push({ id: product.id, name: product.name, image: product.image, price: product.price, size, quantity });
  // Ghi lỗi thì throw để UI không báo đã thêm thành công.
  localStorage.setItem("shoesZoneCart", JSON.stringify(cart));
}
