"use strict";
const body = document.getElementById("cart-items-body");
const cartStatus = document.getElementById("cart-status");
const retry = document.getElementById("cart-retry");
let loadingCart = false;
async function loadShoeCart() {
  if (loadingCart) return;
  loadingCart = true; retry.hidden = true;
  document.getElementById("btn-checkout").hidden = true;
  cartStatus.textContent = "Đang tải giỏ từ API..."; body.replaceChildren();
  document.getElementById("sub-total").textContent = document.getElementById("grand-total").textContent = "—";
  try {
    const rows = readShoeCart();
    const ids = [...new Set(rows.map(row => row.id))];
    // Mỗi ID chỉ fetch một lần dù người dùng chọn nhiều size.
    const results = await Promise.allSettled(ids.map(id => fetchProductById(id)));
    const products = new Map(); results.forEach((result, i) => { if (result.status === "fulfilled") products.set(ids[i], result.value); });
    let subtotal = 0; let issue = false;
    rows.forEach(row => {
      const product = products.get(row.id);
      const tr = document.createElement("tr");
      tr.innerHTML = '<td><a class="cart-name"></a><p class="small text-danger mb-0"></p></td><td class="size"></td><td class="price"></td><td><input class="form-control shoe-quantity" type="number" min="1" step="1" aria-label="Số lượng"><button class="btn btn-sm btn-outline-danger mt-2 update" type="button">Cập nhật</button></td><td class="line-total"></td><td><button class="btn btn-sm btn-outline-secondary remove" type="button">Xóa</button></td>';
      const link = tr.querySelector("a"); link.textContent = product?.name || "Sản phẩm #" + row.id; link.href = "product-detail.html?id=" + row.id;
      if (product) {
        const image = document.createElement("img"); image.src = product.image || "Cuoikhoaweb/assets/giay_trangchu.png"; image.alt = product.name; image.className = "shoe-cart-photo me-2";
        image.onerror = () => { image.onerror = null; image.src = "Cuoikhoaweb/assets/giay_trangchu.png"; }; link.prepend(image);
      }
      tr.querySelector(".size").textContent = row.size;
      const input = tr.querySelector("input"); input.value = row.quantity;
      const message = tr.querySelector("p");
      let valid = false;
      if (product) {
        input.max = product.stock; tr.querySelector(".price").textContent = shoeMoney(product.price);
        try { validateShoeStock(rows, product); valid = true; } catch(error) { message.textContent = error.message; }
      } else { message.textContent = "Chưa tải được sản phẩm. Thử lại hoặc xóa khỏi giỏ."; input.disabled = true; tr.querySelector(".update").disabled = true; }
      if (valid) { subtotal += product.price * row.quantity; tr.querySelector(".line-total").textContent = shoeMoney(product.price * row.quantity); }
      else { issue = true; tr.querySelector(".line-total").textContent = "—"; }
      tr.querySelector(".update").addEventListener("click", () => {
        try {
          const latest = readShoeCart(); const item = latest.find(item => item.id === row.id && item.size === row.size);
          if (!item) throw Error("Giỏ đã thay đổi ở trang khác. Hãy tải lại.");
          item.quantity = Number(input.value); validateShoeStock(latest, product);
          writeShoeCart(latest); loadShoeCart();
        } catch(error) { message.textContent = error.message; }
      });
      tr.querySelector(".remove").addEventListener("click", () => {
        try { writeShoeCart(readShoeCart().filter(item => item.id !== row.id || item.size !== row.size)); loadShoeCart(); }
        catch(error) { message.textContent = error.message; }
      });
      body.append(tr);
    });
    document.getElementById("empty-cart-msg").classList.toggle("d-none", rows.length > 0);
    document.getElementById("sub-total").textContent = document.getElementById("grand-total").textContent = shoeMoney(subtotal);
    cartStatus.textContent = issue ? "Có sản phẩm chưa hợp lệ, chưa cộng vào tổng. Sửa giỏ trước khi đặt đơn." : rows.length ? "Giá lấy lại từ API, quy đổi theo hệ số demo 25.000 VND/USD." : "Giỏ hàng đang trống.";
    retry.hidden = !issue;
    document.getElementById("btn-checkout").hidden = issue || !rows.length;
  } catch(error) { cartStatus.textContent = error.message; retry.hidden = false; }
  finally { loadingCart = false; }
}
retry.addEventListener("click", loadShoeCart);
window.addEventListener("storage", loadShoeCart);
loadShoeCart();
