"use strict";
const loginForm = document.getElementById("loginForm");
loginForm.addEventListener("submit", event => {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 100 || !password.trim()) {
    return showAccountMessage("Nhập email và mật khẩu hợp lệ.");
  }
  const user = readUsers().find(user => user.email.trim().toLowerCase() === email && user.password === password);
  if (!user) return showAccountMessage("Email hoặc mật khẩu chưa đúng.");
  try {
    Store.write("shoesZoneUser", { name: user.name, email, isLoggedIn: true });
    showAccountMessage("Đăng nhập thành công.", "success");
    location.href = "index.html";
  } catch (error) { showAccountMessage(error.message); }
});
