"use strict";

const detailStatus = document.querySelector("#detail-status");
const retryDetail = document.querySelector("#retry-detail");
const detailContent = document.querySelector("#detail-content");
const detailCartMessage = document.querySelector("#detail-cart-message");
const productId = new URLSearchParams(window.location.search).get("id");
let currentProduct = null;
let isLoadingDetail = false;

function formatDetailPrice(value) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);
}

function readDetailCart() { return readShoeCart(); }

function updateDetailCartCount() {
  const count = readDetailCart().reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0);
  const badge = document.querySelector("#cart-count");
  if (badge) badge.textContent = count;
}

function renderProduct(product) {
  const image = document.querySelector("#detail-image");
  setShoeImage(image, product.images[0] || product.image, product.name);

  document.querySelector("#detail-name").textContent = product.name;
  document.querySelector("#detail-price").textContent = formatDetailPrice(product.price);
  document.querySelector("#detail-description").textContent = product.desc;
  document.querySelector("#detail-stock").textContent = `Tồn kho mẫu: ${product.stock}`;
  document.querySelector("#detail-add-to-cart").disabled = product.stock < 1;
  document.title = product.name + " | Shoes Zone";
  document.querySelector("#detail-info").textContent = "Thương hiệu: " + product.brand + " · SKU: " + product.sku;
  document.querySelector("#detail-rating").textContent = product.rating === null ? "Chưa có điểm đánh giá" : product.rating + "/5 · Dữ liệu mẫu";
  document.querySelector("#detail-quantity").max = product.stock;
  const gallery = document.querySelector("#detail-gallery");
  gallery.replaceChildren();
  product.images.forEach((url, index) => {
    const button = document.createElement("button");
    button.className = "shoe-thumb"; button.type = "button";
    button.setAttribute("aria-label", "Xem ảnh " + (index + 1));
    const thumb = document.createElement("img");
    setShoeImage(thumb, url, product.name);
    button.append(thumb);
    button.addEventListener("click", () => setShoeImage(image, url, product.name));
    gallery.append(button);
  });
  detailContent.hidden = false;
  detailStatus.textContent = "";
}

async function loadProductDetail() {
  if (isLoadingDetail) return;
  isLoadingDetail = true;
  retryDetail.hidden = true;
  detailContent.hidden = true;
  currentProduct = null;
  detailContent.setAttribute("aria-busy", "true");
  detailStatus.className = "text-secondary mb-3";
  detailStatus.textContent = "Đang tải sản phẩm...";

  try {
    currentProduct = await fetchProductById(productId);
    renderProduct(currentProduct);
  } catch (error) {
    detailStatus.className = "alert alert-danger";
    detailStatus.textContent = `${error.message} Hãy kiểm tra kết nối và thử lại.`;
    retryDetail.hidden = !Number.isSafeInteger(Number(productId)) || Number(productId) < 1;
  } finally {
    isLoadingDetail = false;
    detailContent.setAttribute("aria-busy", "false");
  }
}

function addDetailProductToCart() {
  if (!currentProduct) return;
  detailCartMessage.className = "text-danger mt-3 mb-0";
  try {
    const size = document.querySelector("#detail-size").value;
    const quantity = Number(document.querySelector("#detail-quantity").value);
    saveShoeToCart(currentProduct, size, quantity);
    updateDetailCartCount();
    detailCartMessage.className = "text-success mt-3 mb-0";
    detailCartMessage.textContent = "Đã thêm " + quantity + " đôi " + currentProduct.name + ", size " + size + ", vào giỏ.";
  } catch (error) { detailCartMessage.textContent = error.message || "Không lưu được giỏ hàng."; }
}

retryDetail.addEventListener("click", loadProductDetail);
document.querySelector("#detail-add-to-cart").addEventListener("click", addDetailProductToCart);
window.addEventListener("storage", updateDetailCartCount);
updateDetailCartCount();

if (!productId || !Number.isSafeInteger(Number(productId)) || Number(productId) < 1) {
  detailStatus.className = "alert alert-warning";
  detailStatus.textContent = "Thiếu hoặc sai mã sản phẩm. Hãy mở chi tiết từ một sản phẩm trong danh sách.";
} else {
  loadProductDetail();
}

// Số lượng dùng Number thay vì parseInt để không biến 1.5 thành 1.
function stepDetailQuantity(delta) {
  if (!currentProduct || currentProduct.stock < 1) return;
  const input = document.querySelector("#detail-quantity");
  const value = Number(input.value);
  input.value = Math.min(currentProduct.stock, Math.max(1, (Number.isInteger(value) ? value : 1) + delta));
}
document.querySelector("#detail-plus").addEventListener("click", () => stepDetailQuantity(1));
document.querySelector("#detail-minus").addEventListener("click", () => stepDetailQuantity(-1));
function setShoeImage(image, url, name) {
  let safe = "Cuoikhoaweb/assets/giay_trangchu.png";
  try { const value = new URL(url); if (["http:", "https:"].includes(value.protocol)) safe = value.href; } catch {}
  image.src = safe; image.alt = name;
  image.onerror = () => { image.onerror = null; image.src = "Cuoikhoaweb/assets/giay_trangchu.png"; };
}
