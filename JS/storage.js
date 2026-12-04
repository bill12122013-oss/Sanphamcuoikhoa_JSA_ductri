"use strict";
// JSON bị hỏng hoặc trình duyệt chặn storage thì trả về giá trị mặc định.
const Store = {
  read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch { throw new Error("Không lưu được dữ liệu. Hãy cho phép lưu trữ trên trình duyệt."); }
  }
};
