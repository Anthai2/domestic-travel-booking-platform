const customerBookingList = document.getElementById("customerBookingList");
const reviewBookingModalBackdrop = document.getElementById(
  "reviewBookingModalBackdrop",
);
const closeReviewBookingModalBtn = document.getElementById(
  "closeReviewBookingModalBtn",
);
const reviewBookingForm = document.getElementById("reviewBookingForm");

const reviewedBookingIds = new Set();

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

const openReviewBookingModal = () => {
  if (!reviewBookingModalBackdrop) return;
  reviewBookingModalBackdrop.classList.add("open");
};

const closeReviewBookingModal = () => {
  if (!reviewBookingModalBackdrop) return;
  reviewBookingModalBackdrop.classList.remove("open");
};

if (closeReviewBookingModalBtn) {
  closeReviewBookingModalBtn.addEventListener("click", () => {
    closeReviewBookingModal();
  });
}

const buildRoomBookingCard = (item) => `
  <div class="accommodation-card">
    <h3>Room Booking</h3>
    <p><strong>Status:</strong> ${item.bookingStatus}</p>
    <p><strong>Accommodation:</strong> ${item.accommodation?.name || "N/A"}</p>
    <p><strong>Room Type:</strong> ${item.roomType?.name || "N/A"}</p>
    <p><strong>Check In:</strong> ${new Date(item.checkIn).toLocaleDateString()}</p>
    <p><strong>Check Out:</strong> ${new Date(item.checkOut).toLocaleDateString()}</p>
    ${
      item.bookingStatus === "completed"
        ? reviewedBookingIds.has(item._id)
          ? `<div class="actions"><button class="btn secondary" disabled>Reviewed</button></div>`
          : `<div class="actions"><button class="btn secondary review-room-booking-btn" data-booking-id="${item._id}" data-target-id="${item.accommodation?._id || ""}">Review Now</button></div>`
        : ""
    }
  </div>
`;

const buildAttractionBookingCard = (item) => `
  <div class="accommodation-card">
    <h3>Attraction Booking</h3>
    <p><strong>Status:</strong> ${item.bookingStatus}</p>
    <p><strong>Attraction:</strong> ${item.attraction?.name || "N/A"}</p>
    <p><strong>Use Date:</strong> ${new Date(item.useDate).toLocaleDateString()}</p>
    <p><strong>Quantity:</strong> ${item.quantity}</p>
    ${
      item.bookingStatus === "completed"
        ? reviewedBookingIds.has(item._id)
          ? `<div class="actions"><button class="btn secondary" disabled>Reviewed</button></div>`
          : `<div class="actions"><button class="btn secondary review-attraction-booking-btn" data-booking-id="${item._id}" data-target-id="${item.attraction?._id || ""}">Review Now</button></div>`
        : ""
    }
  </div>
`;

const loadReviewedBookingIds = async (token) => {
  const response = await fetch("/api/reviews?page=1&limit=200", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await parseResponse(response);
  reviewedBookingIds.clear();

  const items = result?.data?.items || [];
  items.forEach((item) => {
    if (item?.bookingId) {
      reviewedBookingIds.add(item.bookingId.toString());
    }
  });
};

const bindReviewButtons = () => {
  document.querySelectorAll(".review-room-booking-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("reviewTargetType").value = "accommodation";
      document.getElementById("reviewTargetId").value = btn.dataset.targetId;
      document.getElementById("reviewBookingType").value = "room";
      document.getElementById("reviewBookingId").value = btn.dataset.bookingId;
      openReviewBookingModal();
    });
  });

  document.querySelectorAll(".review-attraction-booking-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("reviewTargetType").value = "attraction";
      document.getElementById("reviewTargetId").value = btn.dataset.targetId;
      document.getElementById("reviewBookingType").value = "attraction";
      document.getElementById("reviewBookingId").value = btn.dataset.bookingId;
      openReviewBookingModal();
    });
  });
};

const loadCustomerBookings = async () => {
  const token = localStorage.getItem("accessToken");
  if (!token) {
    return;
  }

  try {
    await loadReviewedBookingIds(token);

    const [roomResponse, attractionResponse] = await Promise.all([
      fetch("/api/bookings/my-bookings?page=1&limit=20", {
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch("/api/attraction-bookings/my-bookings?page=1&limit=20", {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ]);

    const roomResult = await parseResponse(roomResponse);
    const attractionResult = await parseResponse(attractionResponse);

    const roomItems = roomResult?.data?.items || [];
    const attractionItems = attractionResult?.data?.items || [];

    const html = [
      ...roomItems.map(buildRoomBookingCard),
      ...attractionItems.map(buildAttractionBookingCard),
    ].join("");

    customerBookingList.innerHTML = html || "<p>No bookings found.</p>";
    bindReviewButtons();
  } catch (error) {
    customerBookingList.innerHTML = "<p>Failed to load bookings.</p>";
  }
};

if (reviewBookingForm) {
  reviewBookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("accessToken");
    if (!token) {
      return;
    }
    const payload = {
      targetType: document.getElementById("reviewTargetType").value,
      targetId: document.getElementById("reviewTargetId").value,
      bookingType: document.getElementById("reviewBookingType").value,
      bookingId: document.getElementById("reviewBookingId").value,
      rating: Number(document.getElementById("reviewRating").value),
      comment: document.getElementById("reviewComment").value,
    };

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await parseResponse(response);
      reviewBookingForm.reset();
      closeReviewBookingModal();
      await loadCustomerBookings();
    } catch (error) {}
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadCustomerBookings();
});
