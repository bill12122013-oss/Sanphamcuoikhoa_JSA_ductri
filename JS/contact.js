"use strict";
const contactForm = document.getElementById("contactForm");
contactForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("name");
  const email = document.getElementById("email");
  const message = document.getElementById("message");
  const feedback = document.getElementById("contact-feedback");
  name.value = name.value.trim(); email.value = email.value.trim(); message.value = message.value.trim();
  name.setCustomValidity(name.value.length < 2 ? "Nhập họ tên từ 2 ký tự." : "");
  message.setCustomValidity(message.value.length < 10 ? "Tin nhắn cần ít nhất 10 ký tự." : "");
  if (!contactForm.checkValidity()) {
    contactForm.classList.add("was-validated");
    contactForm.reportValidity();
    feedback.textContent = "Kiểm tra các ô chưa hợp lệ.";
    return;
  }
  try {
    const old = Store.read("shoesZoneContacts", []);
    const messages = Array.isArray(old) ? old.slice(-19) : [];
    messages.push({ name: name.value, email: email.value.toLowerCase(), message: message.value, subject: document.getElementById("subject").value.trim() });
    Store.write("shoesZoneContacts", messages);
    feedback.textContent = "Đã lưu liên hệ trên trình duyệt để thực hành. Tin nhắn chưa được gửi tới cửa hàng.";
    contactForm.reset(); contactForm.classList.remove("was-validated");
  } catch (error) { feedback.textContent = error.message; }
});
contactForm.addEventListener("input", event => event.target.setCustomValidity?.(""));
