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
  notifications: "dashboardNotifications",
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
  getNotifications() {
    try {
      return JSON.parse(
        localStorage.getItem(storageKeys.notifications) || "[]",
      );
    } catch {
      return [];
    }
  },
  setNotifications(items) {
    localStorage.setItem(storageKeys.notifications, JSON.stringify(items));
  },
  logout() {
    Object.values(storageKeys).forEach((key) => localStorage.removeItem(key));
  },
};

const getNotificationMeta = (eventName, payload) => {
  const map = {
    "realtime:booking:new": {
      title: "New room booking",
      message: `Booking ${payload.bookingId} was created with status ${payload.status}.`,
      type: "success",
    },
    "realtime:booking:cancelled": {
      title: "Room booking cancelled",
      message: `Booking ${payload.bookingId} is now ${payload.status}.`,
      type: "warning",
    },
    "realtime:attraction-booking:new": {
      title: "New attraction booking",
      message: `Attraction booking ${payload.bookingId} was created.`,
      type: "info",
    },
    "realtime:attraction-booking:cancelled": {
      title: "Attraction booking cancelled",
      message: `Attraction booking ${payload.bookingId} is now ${payload.status}.`,
      type: "warning",
    },
  };

  return (
    map[eventName] || {
      title: "Realtime event",
      message: "A new realtime event was received.",
      type: "info",
    }
  );
};

const renderNotifications = () => {
  const notificationList = document.getElementById("notificationList");
  const notificationCount = document.getElementById("notificationCount");
  const notifications = window.DashboardStore.getNotifications();

  if (notificationCount) {
    notificationCount.textContent = String(notifications.length);
    notificationCount.style.display = notifications.length
      ? "inline-flex"
      : "none";
  }

  if (!notificationList) return;

  if (!notifications.length) {
    notificationList.innerHTML =
      '<p class="notification-empty">No realtime notifications yet.</p>';
    return;
  }

  notificationList.innerHTML = notifications
    .slice(0, 10)
    .map(
      (item) => `
        <div class="notification-item notification-${item.type}">
          <strong>${item.title}</strong>
          <p>${item.message}</p>
          <small>${new Date(item.createdAt).toLocaleString()}</small>
        </div>
      `,
    )
    .join("");
};

const showToast = (title, message, type = "info") => {
  const toastContainer = document.getElementById("toastContainer");
  if (!toastContainer) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <strong>${title}</strong>
    <p>${message}</p>
  `;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("toast-hide");
    setTimeout(() => toast.remove(), 300);
  }, 3500);
};

const pushNotification = (eventName, payload) => {
  const meta = getNotificationMeta(eventName, payload);
  const notifications = window.DashboardStore.getNotifications();

  notifications.unshift({
    id: Date.now(),
    eventName,
    payload,
    title: meta.title,
    message: meta.message,
    type: meta.type,
    createdAt: new Date().toISOString(),
  });

  window.DashboardStore.setNotifications(notifications.slice(0, 30));
  renderNotifications();
  showToast(meta.title, meta.message, meta.type);
};

const applyRoleVisibility = () => {
  const currentRole = localStorage.getItem(storageKeys.currentRole);
  const roleLinks = document.querySelectorAll("[data-role-link]");
  const authLinks = document.querySelectorAll("[data-auth-link]");

  roleLinks.forEach((link) => {
    const roles = (link.dataset.roleLink || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (!currentRole || !roles.length) {
      link.style.display = "";
      return;
    }

    link.style.display = roles.includes(currentRole) ? "" : "none";
  });

  authLinks.forEach((link) => {
    const mode = link.dataset.authLink;
    const hasToken = Boolean(localStorage.getItem(storageKeys.token));

    if (mode === "guest") {
      link.style.display = hasToken ? "none" : "";
    }
  });
};

document.addEventListener("DOMContentLoaded", () => {
  const logoutBtn = document.getElementById("logoutBtn");
  const notificationBell = document.getElementById("notificationBell");
  const notificationPanel = document.getElementById("notificationPanel");
  const clearNotificationsBtn = document.getElementById(
    "clearNotificationsBtn",
  );

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      window.DashboardStore.logout();
      window.location.href = "/login-demo";
    });
  }

  if (notificationBell && notificationPanel) {
    notificationBell.addEventListener("click", () => {
      notificationPanel.classList.toggle("open");
    });
  }

  if (clearNotificationsBtn) {
    clearNotificationsBtn.addEventListener("click", () => {
      window.DashboardStore.setNotifications([]);
      renderNotifications();
    });
  }

  renderNotifications();
  applyRoleVisibility();

  [
    "realtime:booking:new",
    "realtime:booking:cancelled",
    "realtime:attraction-booking:new",
    "realtime:attraction-booking:cancelled",
  ].forEach((eventName) => {
    window.addEventListener(eventName, (event) => {
      pushNotification(eventName, event.detail);
    });
  });
});
