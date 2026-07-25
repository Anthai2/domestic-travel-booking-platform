const bookingForm = document.getElementById("bookingForm");
const bookingResult = document.getElementById("bookingResult");
const bookingList = document.getElementById("bookingList");
const loadBookingsBtn = document.getElementById("loadBookingsBtn");
const useRoomTypeIdBtn = document.getElementById("useRoomTypeIdBtn");

useRoomTypeIdBtn.addEventListener("click", () => {
  document.getElementById("roomTypeId").value =
    localStorage.getItem("lastRoomTypeId") || "";
});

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

    const result = await response.json();
    bookingResult.textContent = JSON.stringify(result, null, 2);

    const bookingId = result?.data?.booking?._id;
    if (bookingId) {
      localStorage.setItem("lastBookingId", bookingId);
    }
  } catch (error) {
    bookingResult.textContent = error.message;
  }
});

loadBookingsBtn.addEventListener("click", async () => {
  const token = localStorage.getItem("accessToken");
  if (!token) {
    bookingResult.textContent = "Please login first";
    return;
  }

  try {
    const response = await fetch("/api/bookings/my-bookings?page=1&limit=10", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();
    bookingResult.textContent = JSON.stringify(result, null, 2);

    const items = result?.data?.items || [];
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
            <p><strong>Check In:</strong> ${new Date(item.checkIn).toLocaleDateString()}</p>
            <p><strong>Check Out:</strong> ${new Date(item.checkOut).toLocaleDateString()}</p>
            <button class="btn cancel-booking-btn" data-id="${item._id}">Cancel</button>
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

        const cancelResult = await cancelResponse.json();
        bookingResult.textContent = JSON.stringify(cancelResult, null, 2);
      });
    });
  } catch (error) {
    bookingResult.textContent = error.message;
  }
});
