"use strict";
// Giữ key cũ để tài khoản học sinh đã đăng ký vẫn dùng được.
function readUsers() {
  const users = Store.read("shoesZoneUsers", []);
  return Array.isArray(users) ? users.filter(user => user && typeof user.name === "string" &&
    typeof user.email === "string" && typeof user.password === "string") : [];
}
function showAccountMessage(text, type = "error") {
  const box = document.getElementById("message-box");
  box.textContent = text;
  box.className = type === "success" ? "text-success mt-3" : "text-danger mt-3";
}
