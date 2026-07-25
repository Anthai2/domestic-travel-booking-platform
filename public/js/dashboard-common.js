const storageKeys = {
  token: "accessToken",
  currentUser: "currentUser",
  currentRole: "currentRole",
  latestImagePath: "latestImagePath",
  lastAccommodationId: "lastAccommodationId",
  lastRoomTypeId: "lastRoomTypeId",
  lastBookingId: "lastBookingId",
  lastAttractionId: "lastAttractionId",
  lastAttractionBookingId: "lastAttractionBookingId",
  lastReviewId: "lastReviewId",
};

window.DashboardStore = {
  keys: storageKeys,
  get(key) {
    return localStorage.getItem(key);
  },
  set(key, value) {
    if (value === undefined || value === null) return;
    localStorage.setItem(key, value);
  },
  remove(key) {
    localStorage.removeItem(key);
  },
  logout() {
    Object.values(storageKeys).forEach((key) => localStorage.removeItem(key));
  },
};

document.addEventListener("DOMContentLoaded", () => {
  const logoutBtn = document.getElementById("logoutBtn");

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      window.DashboardStore.logout();
      window.location.href = "/login-demo";
    });
  }
});