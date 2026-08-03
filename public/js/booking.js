const bookingForm = document.getElementById("bookingForm");
const bookingResult = document.getElementById("bookingResult");
const bookingList = document.getElementById("bookingList");
const useRoomTypeIdBtn = document.getElementById("useRoomTypeIdBtn");
const bookingStatusPanel = document.getElementById("bookingStatusPanel");
const bookingStatusForm = document.getElementById("bookingStatusForm");
const useLastBookingIdBtn = document.getElementById("useLastBookingIdBtn");
const statusBookingIdSelect = document.getElementById("statusBookingId");

const currentRole = localStorage.getItem("currentRole");
let selectedBookingStatus = null;

if (bookingStatusPanel) {
  bookingStatusPanel.style.display =
    currentRole === "admin" || currentRole === "provider" ? "block" : "none";
}

if (useRoomTypeIdBtn) {
  useRoomTypeIdBtn.addEventListener("click", () => {
    const roomTypeInput = document.getElementById("roomTypeId");
    if (roomTypeInput) {
      roomTypeInput.value = localStorage.getItem("lastRoomTypeId") || "";
    }
  });
}

if (useLastBookingIdBtn) {
  useLastBookingIdBtn.addEventListener("click", () => {
    document.getElementById("statusBookingId").value =
      localStorage.getItem("lastBookingId") || "";
  });
}

const loadBookings = async () => {
  const token = localStorage.getItem("accessToken");
  if (!token) {
    bookingResult.textContent = "Please login first";
    return;
  }

  try {
    const endpoint =
      currentRole === "admin" || currentRole === "provider"
        ? "/api/bookings?page=1&limit=10"
        : "/api/bookings/my-bookings?page=1&limit=10";

    const response = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await window.AuthGuard.parseJson(response);
    bookingResult.textContent = JSON.stringify(result, null, 2);

    const items = result?.data?.items || [];
    const selectableItems = items.filter(
      (item) => !["completed", "cancelled"].includes(item.bookingStatus),
    );

    if (statusBookingIdSelect) {
      statusBookingIdSelect.innerHTML = [
        `<option value="">Select booking</option>`,
        ...selectableItems.map(
          (item) =>
            `<option value="${item._id}" data-status="${item.bookingStatus}">${item.user?.fullName || "Customer"} - ${item.accommodation?.name || "Accommodation"} - ${item.roomType?.name || "Room"} (${item.bookingStatus})</option>`,
        ),
      ].join("");
    }

    if (!items.length) {
      bookingList.innerHTML = "<p>No bookings found.</p>";
      return;
    }

    bookingList.innerHTML = items
      .map(
        (item) => `
          <div class="accommodation-card">
            <h3>Booking</h3>
            <p><strong>ID:</strong> ${item._id}</p>
            <p><strong>Status:</strong> ${item.bookingStatus}</p>
            <p><strong>Customer:</strong> ${item.user?.fullName || "N/A"}</p>
            <p><strong>Accommodation:</strong> ${item.accommodation?.name || "N/A"}</p>
            <p><strong>Room Type:</strong> ${item.roomType?.name || "N/A"}</p>
            <p><strong>Check In:</strong> ${new Date(item.checkIn).toLocaleDateString()}</p>
            <p><strong>Check Out:</strong> ${new Date(item.checkOut).toLocaleDateString()}</p>
            <div class="actions">
              ${currentRole === "customer" ? `<button class="btn cancel-booking-btn" data-id="${item._id}">Cancel</button>` : ""}
              ${
                currentRole === "admin" || currentRole === "provider"
                  ? item.bookingStatus === "completed" || item.bookingStatus === "cancelled"
                    ? `<button class="btn secondary" disabled>${item.bookingStatus === "completed" ? "Completed" : "Cancelled"}</button>`
                    : `<button class="btn secondary pref-fill-booking-status-btn" data-id="${item._id}" data-status="${item.bookingStatus}">Set Status</button>`
                  : ""
              }
            </div>
          </div>
        `,
      )
      .join("");

    document.querySelectorAll(".cancel-booking-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.id;
        const cancelResponse = await fetch(`/api/bookings/${id}/cancel`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const cancelResult = await window.AuthGuard.parseJson(cancelResponse);
        bookingResult.textContent = JSON.stringify(cancelResult, null, 2);
        loadBookings();
      });
    });

    document
      .querySelectorAll(".pref-fill-booking-status-btn")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          document.getElementById("statusBookingId").value = btn.dataset.id;
          selectedBookingStatus = btn.dataset.status;

          const bookingStatusSelect = document.getElementById("bookingStatus");
          if (bookingStatusSelect) {
            Array.from(bookingStatusSelect.options).forEach((option) => {
              option.disabled = false;
            });

            if (selectedBookingStatus === "pending") {
              Array.from(bookingStatusSelect.options).forEach((option) => {
                if (!["confirmed", "cancelled"].includes(option.value)) {
                  option.disabled = true;
                }
              });
              bookingStatusSelect.value = "confirmed";
            }

            if (selectedBookingStatus === "confirmed") {
              Array.from(bookingStatusSelect.options).forEach((option) => {
                if (!["completed", "cancelled"].includes(option.value)) {
                  option.disabled = true;
                }
              });
              bookingStatusSelect.value = "completed";
            }
          }

          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
  } catch (error) {
    bookingResult.textContent = error.message;
  }
};

if (bookingForm) {
  bookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();

  const token = localStorage.getItem("accessToken");
  if (!token) {
    bookingResult.textContent = "Please login first";
    return;
  }

  const payload = {
    roomTypeId: document.getElementById("roomTypeId").value,
    checkIn: document.getElementById("checkIn").value,
    checkOut: document.getElementById("checkOut").value,
    guests: Number(document.getElementById("guests").value),
    note: document.getElementById("note").value,
  };

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await window.AuthGuard.parseJson(response);
      bookingResult.textContent = JSON.stringify(result, null, 2);

      const bookingId = result?.data?.booking?._id;
      if (bookingId) {
        localStorage.setItem("lastBookingId", bookingId);
      }

      loadBookings();
    } catch (error) {
      bookingResult.textContent = error.message;
    }
  });
}

if (bookingStatusForm) {
  bookingStatusForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("accessToken");
    if (!token) {
      bookingResult.textContent = "Please login first";
      return;
    }

    const bookingId = document.getElementById("statusBookingId").value;
    const bookingStatus = document.getElementById("bookingStatus").value;

    if (selectedBookingStatus === "completed" || selectedBookingStatus === "cancelled") {
      bookingResult.textContent = "This booking can no longer be updated.";
      return;
    }

    try {
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bookingStatus }),
      });

      const result = await window.AuthGuard.parseJson(response);
      bookingResult.textContent = JSON.stringify(result, null, 2);

      if (result?.data?.booking?._id) {
        localStorage.setItem("lastBookingId", result.data.booking._id);
      }

      loadBookings();
    } catch (error) {
      bookingResult.textContent = error.message;
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadBookings();
});
