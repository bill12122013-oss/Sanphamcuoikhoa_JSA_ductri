"use strict";
const checkoutForm = document.getElementById("checkout-form");
const placeOrder = document.getElementById("place-order");
const checkoutStatus = document.getElementById("checkout-status");
const checkoutRetry = document.getElementById("checkout-retry");
let loadedCart = "";
let checkoutLoading = false;
let submitting = false;
let completed = false;

// Lấy lại giá/tồn kho từ API. Chặn cả đơn nếu một sản phẩm không hợp lệ.
async function readCheckoutItems(rows) {
  if (!rows.length) throw new Error("Giỏ đang trống. Hãy chọn giày trước.");
  const ids = [...new Set(rows.map(row => row.id))];
  const values = await Promise.all(ids.map(id => fetchProductById(id)));
  const products = new Map(values.map(product => [product.id, product]));
  values.forEach(product => validateShoeStock(rows, product));
  return rows.map(row => { const product = products.get(row.id); return { id: row.id, size: row.size, title: product.name, price: product.price, quantity: row.quantity }; });
}
function orderTotal(items) {
  return Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
}
function renderCheckout(items) {
  const list = document.getElementById("checkout-items");
  list.replaceChildren();
  items.forEach(item => {
    const li = document.createElement("li");
    li.className = "border-bottom py-3";
    li.textContent = item.title + " · Size " + item.size + " × " + item.quantity + " · " + shoeMoney(item.price * item.quantity);
    list.append(li);
  });
  document.getElementById("checkout-total").textContent = shoeMoney(orderTotal(items));
}
async function loadCheckout() {
  if (checkoutLoading || submitting || completed) return;
  checkoutLoading = true; placeOrder.disabled = true; checkoutRetry.hidden = true;
  checkoutStatus.textContent = "Đang kiểm tra giỏ hàng...";
  loadedCart = "";
  try {
    const rows = readShoeCart();
    const items = await readCheckoutItems(rows);
    if (JSON.stringify(readShoeCart()) !== JSON.stringify(rows)) throw new Error("Giỏ vừa thay đổi. Hãy thử lại.");
    loadedCart = JSON.stringify(rows);
    renderCheckout(items);
    checkoutStatus.textContent = "Kiểm tra sản phẩm và nhập thông tin người nhận.";
    placeOrder.disabled = false;
  } catch (error) {
    document.getElementById("checkout-items").replaceChildren();
    document.getElementById("checkout-total").textContent = "—";
    checkoutStatus.textContent = error.message;
    checkoutRetry.hidden = !readShoeCart().length;
  } finally { checkoutLoading = false; }
}
function readReceiver() {
  const name = document.getElementById("receiver-name");
  const phone = document.getElementById("receiver-phone");
  const email = document.getElementById("receiver-email");
  const address = document.getElementById("receiver-address");
  [name, phone, email, address].forEach(input => { input.value = input.value.trim(); input.setCustomValidity(""); });
  const normalizedPhone = phone.value.replace(/[\s.-]/g, "");
  name.setCustomValidity(name.value.length < 2 ? "Họ tên cần ít nhất 2 ký tự." : "");
  phone.setCustomValidity(!/^0[0-9]{9}$/.test(normalizedPhone) ? "Nhập số điện thoại 10 chữ số, bắt đầu bằng 0." : "");
  email.setCustomValidity(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? "Nhập email hợp lệ." : "");
  address.setCustomValidity(address.value.length < 10 ? "Địa chỉ cần ít nhất 10 ký tự." : "");
  checkoutForm.classList.add("was-validated");
  if (!checkoutForm.reportValidity()) return null;
  return { name: name.value, phone: normalizedPhone, email: email.value.toLowerCase(), address: address.value,
    note: document.getElementById("order-note").value.trim() };
}
function showOrder(order) {
  completed = true;
  document.getElementById("checkout-content").hidden = true;
  checkoutRetry.hidden = true; checkoutStatus.textContent = "";
  const success = document.getElementById("order-success");
  success.hidden = false;
  document.getElementById("order-code").textContent = "Mã đơn: " + order.id;
  document.getElementById("order-summary").textContent = order.receiver.name + " · " + order.items.reduce((sum, item) => sum + item.quantity, 0) + " sản phẩm · " + shoeMoney(order.total);
  success.focus();
}
checkoutForm.addEventListener("input", event => event.target.setCustomValidity?.(""));
checkoutForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (submitting || completed || checkoutLoading || !loadedCart) return;
  const feedback = document.getElementById("form-feedback");
  feedback.textContent = "";
  const receiver = readReceiver();
  if (!receiver) { feedback.textContent = "Kiểm tra các trường chưa hợp lệ."; return; }
  submitting = true; placeOrder.disabled = true;
  try {
    const rows = readShoeCart();
    if (JSON.stringify(rows) !== loadedCart) throw new Error("Giỏ đã thay đổi. Bấm Thử lại để kiểm tra trước khi đặt.");
    // Kiểm tra lại khi bấm xác nhận, không tin giá/tồn kho đã tải từ trước.
    const items = await readCheckoutItems(rows);
    if (JSON.stringify(readShoeCart()) !== loadedCart) throw new Error("Giỏ đã thay đổi. Hãy kiểm tra lại.");
    const displayedTotal = document.getElementById("checkout-total").textContent;
    renderCheckout(items);
    if (displayedTotal !== shoeMoney(orderTotal(items))) throw new Error("Giá đã thay đổi. Kiểm tra tổng mới và xác nhận lại.");
    const order = { id: "SZ-" + crypto.randomUUID(), receiver, items, total: orderTotal(items), currency: "VND", savedLocally: true };
    // Lưu đơn trước. Nếu storage bị chặn thì không xóa giỏ, không báo thành công.
    Store.write("shoesZoneLastOrder", order);
    showOrder(order);
    // Đơn đã lưu: không cho bấm gửi lại kể cả khi bước dọn giỏ gặp lỗi.
    try { writeShoeCart([]); }
    catch { document.getElementById("order-warning").textContent = "Đơn đã lưu nhưng chưa xóa được giỏ. Đừng xác nhận lại đơn này."; }
    history.replaceState(null, "", "checkout.html?order=" + encodeURIComponent(order.id));
  } catch (error) {
    feedback.textContent = error.message || "Chưa lưu được đơn. Hãy thử lại.";
    checkoutRetry.hidden = false;
  } finally { submitting = false; placeOrder.disabled = completed || !loadedCart; }
});
checkoutRetry.addEventListener("click", loadCheckout);
window.addEventListener("storage", loadCheckout);
// Refresh màn hình xác nhận vẫn xem được đơn vừa lưu, không tạo đơn lần nữa.
const requestedOrder = new URLSearchParams(location.search).get("order");
const savedOrder = Store.read("shoesZoneLastOrder", null);
if (requestedOrder && savedOrder?.id === requestedOrder && savedOrder.savedLocally === true &&
    typeof savedOrder.receiver?.name === "string" && Array.isArray(savedOrder.items) &&
    savedOrder.items.every(item => item && Number.isInteger(item.quantity) && item.quantity > 0) &&
    Number.isFinite(savedOrder.total)) showOrder(savedOrder);
else loadCheckout();
