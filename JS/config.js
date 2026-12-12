"use strict";

// BƯỚC 1: Cấu hình tập trung; GET sản phẩm DummyJSON không cần API key.
// Tài liệu: https://dummyjson.com/docs/products
const API_CONFIG = {
  BASE_URL: "https://dummyjson.com",
  CATEGORY: "mens-shoes",
  LIMIT: 24,
  // Các size được cửa hàng hỗ trợ; nguồn dữ liệu không cung cấp tồn kho riêng theo size.
  SIZES: ["38", "39", "40", "41", "42", "43"],
  // Quy đổi thống nhất sang đơn vị VND trên toàn bộ trang.
  USD_TO_VND: 25000,
};

// TODO HS: Thử CATEGORY = "womens-shoes" rồi tải lại để xem dữ liệu thay đổi.
