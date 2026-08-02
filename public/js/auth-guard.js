window.AuthGuard = {
  clearSession() {
    if (window.DashboardStore?.logout) {
      window.DashboardStore.logout();
      return;
    }

    [
      "accessToken",
      "currentUser",
      "currentRole",
      "latestImagePath",
      "lastAccommodationId",
      "lastRoomTypeId",
      "lastBookingId",
      "lastAttractionId",
      "lastAttractionBookingId",
      "lastReviewId",
      "dashboardNotifications",
    ].forEach((key) => localStorage.removeItem(key));
  },

  redirectToLogin(message = "Your session expired. Please login again.") {
    this.clearSession();
    localStorage.setItem("authRedirectMessage", message);
    window.location.href = "/login-demo";
  },

  async parseJson(response) {
    const result = await response.json();

    if (!response.ok) {
      const message = result?.message || result?.error || "Request failed";
      const normalizedMessage = String(message).toLowerCase();

      if (
        response.status === 401 ||
        normalizedMessage.includes("access token expired") ||
        normalizedMessage.includes("invalid access token") ||
        normalizedMessage.includes("unauthorized")
      ) {
        this.redirectToLogin("Session expired. Please login again to continue.");
        throw new Error("Session expired. Redirecting to login...");
      }

      throw new Error(message);
    }

    return result;
  },
};