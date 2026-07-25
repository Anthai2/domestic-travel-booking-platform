const attractionBookingForm = document.getElementById("attractionBookingForm");
const attractionBookingResult = document.getElementById(
  "attractionBookingResult",
);
const attractionBookingList = document.getElementById("attractionBookingList");
const loadAttractionBookingsBtn = document.getElementById(
  "loadAttractionBookingsBtn",
);
const useAttractionIdBtn = document.getElementById("useAttractionIdBtn");

useAttractionIdBtn.addEventListener("click", () => {
  document.getElementById("attractionId").value =
    localStorage.getItem("lastAttractionId") || "";
});

attractionBookingForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("accessToken");
  if (!token) {
    attractionBookingResult.textContent = "Please login first";
    return;
  }

  const payload = {
    attractionId: document.getElementById("attractionId").value,
    useDate: document.getElementById("useDate").value,
    quantity: Number(document.getElementById("quantity").value),
    note: document.getElementById("note").value,
  };

  try {
    const response = await fetch("/api/attraction-bookings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    attractionBookingResult.textContent = JSON.stringify(result, null, 2);

    const attractionBookingId = result?.data?.booking?._id;
    if (attractionBookingId) {
      localStorage.setItem("lastAttractionBookingId", attractionBookingId);
    }
  } catch (error) {
    attractionBookingResult.textContent = error.message;
  }
});

loadAttractionBookingsBtn.addEventListener("click", async () => {
  const token = localStorage.getItem("accessToken");
  if (!token) {
    attractionBookingResult.textContent = "Please login first";
    return;
  }

  try {
    const response = await fetch(
      "/api/attraction-bookings/my-bookings?page=1&limit=10",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const result = await response.json();
    attractionBookingResult.textContent = JSON.stringify(result, null, 2);

    const items = result?.data?.items || [];
    if (!items.length) {
      attractionBookingList.innerHTML = "<p>No attraction bookings found.</p>";
      return;
    }

    attractionBookingList.innerHTML = items
      .map(
        (item) => `
          <div class="accommodation-card">
            <h3>Attraction Booking</h3>
            <p><strong>ID:</strong> ${item._id}</p>
            <p><strong>Status:</strong> ${item.bookingStatus}</p>
            <p><strong>Use Date:</strong> ${new Date(item.useDate).toLocaleDateString()}</p>
            <button class="btn cancel-attraction-booking-btn" data-id="${item._id}">Cancel</button>
          </div>
        `,
      )
      .join("");

    document
      .querySelectorAll(".cancel-attraction-booking-btn")
      .forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.dataset.id;
          const cancelResponse = await fetch(
            `/api/attraction-bookings/${id}/cancel`,
            {
              method: "PATCH",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          const cancelResult = await cancelResponse.json();
          attractionBookingResult.textContent = JSON.stringify(
            cancelResult,
            null,
            2,
          );
        });
      });
  } catch (error) {
    attractionBookingResult.textContent = error.message;
  }
});
