"use strict";
const shoeSession = Store.read("shoesZoneUser", null);
if (shoeSession?.isLoggedIn && typeof shoeSession.name === "string") {
  const link = document.querySelector('.navbar a[href="login.html"]');
  if (link) { link.textContent = shoeSession.name; link.href = "profile.html"; }
}
