const dashboardStatsGrid = document.getElementById("dashboardStatsGrid");
const recentAccommodationsList = document.getElementById(
  "recentAccommodationsList",
);
const recentAttractionsList = document.getElementById("recentAttractionsList");
const recentRoomBookingsList = document.getElementById(
  "recentRoomBookingsList",
);
const recentAttractionBookingsList = document.getElementById(
  "recentAttractionBookingsList",
);
const dashboardResult = document.getElementById("dashboardResult");

const parseResponse = async (response) => {
  if (window.AuthGuard?.parseJson) {
    return window.AuthGuard.parseJson(response);
  }

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result?.message || result?.error || "Request failed");
  }
  return result;
};

const statCard = (label, value) => `
  <div class="accommodation-card">
    <h3>${label}</h3>
    <p style="font-size: 28px; font-weight: 700;">${value}</p>
  </div>
`;

const simpleCard = (title, lines = []) => `
  <div class="accommodation-card">
    <h3>${title}</h3>
    ${lines.map((line) => `<p>${line}</p>`).join("")}
  </div>
`;

const loadDashboard = async () => {
  const token = localStorage.getItem("accessToken");
  if (!token) {
    dashboardResult.textContent = "Please login first";
    return;
  }

  try {
    const response = await fetch("/api/dashboard/summary", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await parseResponse(response);
    // dashboardResult.textContent = JSON.stringify(result, null, 2);

    const stats = result?.data?.stats || {};
    const recent = result?.data?.recent || {};

    dashboardStatsGrid.innerHTML = [
      statCard("Accommodations", stats.totalAccommodations || 0),
      statCard("Room Types", stats.totalRoomTypes || 0),
      statCard("Attractions", stats.totalAttractions || 0),
      statCard("Room Bookings", stats.roomBookingCount || 0),
      statCard("Attraction Bookings", stats.attractionBookingCount || 0),
      statCard("Reviews", stats.totalReviews || 0),
      statCard("Pending Room Bookings", stats.pendingRoomBookings || 0),
      statCard(
        "Pending Attraction Bookings",
        stats.pendingAttractionBookings || 0,
      ),
      stats.totalUsers !== undefined
        ? statCard("Users", stats.totalUsers || 0)
        : "",
    ].join("");

    recentAccommodationsList.innerHTML =
      (recent.accommodations || [])
        .map((item) =>
          simpleCard(item.name, [
            `<strong>City:</strong> ${item.city || "N/A"}`,
            `<strong>Province:</strong> ${item.province || "N/A"}`,
          ]),
        )
        .join("") || "<p>No data.</p>";

    recentAttractionsList.innerHTML =
      (recent.attractions || [])
        .map((item) =>
          simpleCard(item.name, [
            `<strong>City:</strong> ${item.city || "N/A"}`,
            `<strong>Province:</strong> ${item.province || "N/A"}`,
          ]),
        )
        .join("") || "<p>No data.</p>";

    recentRoomBookingsList.innerHTML =
      (recent.roomBookings || [])
        .map((item) =>
          simpleCard("Room Booking", [
            `<strong>Accommodation:</strong> ${item.accommodation?.name || "N/A"}`,
            `<strong>Room Type:</strong> ${item.roomType?.name || "N/A"}`,
            `<strong>Status:</strong> ${item.bookingStatus}`,
          ]),
        )
        .join("") || "<p>No data.</p>";

    recentAttractionBookingsList.innerHTML =
      (recent.attractionBookings || [])
        .map((item) =>
          simpleCard("Attraction Booking", [
            `<strong>Attraction:</strong> ${item.attraction?.name || "N/A"}`,
            `<strong>Status:</strong> ${item.bookingStatus}`,
          ]),
        )
        .join("") || "<p>No data.</p>";
  } catch (error) {
    dashboardResult.textContent = error.message;
  }
};

document.addEventListener("DOMContentLoaded", () => {
  loadDashboard();
});
