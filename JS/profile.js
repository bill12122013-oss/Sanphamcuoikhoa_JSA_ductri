"use strict";
const info = document.getElementById("profile-info");
const user = Store.read("shoesZoneUser", null);
if (!user?.isLoggedIn || typeof user.name !== "string" || typeof user.email !== "string") {
  info.textContent = "Em chưa đăng nhập. Hãy đăng nhập để xem thông tin.";
  const link = document.createElement("a"); link.href = "login.html"; link.textContent = "Đăng nhập"; info.append(link);
} else {
  ["Họ tên: " + user.name, "Email: " + user.email, "Tài khoản demo trên trình duyệt"].forEach(text => {
    const p = document.createElement("p"); p.textContent = text; info.append(p);
  });
}
function logoutUser() {
  try { localStorage.removeItem("shoesZoneUser"); location.href = "index.html"; }
  catch { info.textContent = "Không đăng xuất được. Kiểm tra quyền lưu trữ của trình duyệt."; }
}
