const attractionBookingForm = document.getElementById("attractionBookingForm");
const attractionBookingResult = document.getElementById(
  "attractionBookingResult",
);
const attractionBookingList = document.getElementById("attractionBookingList");
const loadAttractionBookingsBtn = document.getElementById(
  "loadAttractionBookingsBtn",
);
const useAttractionIdBtn = document.getElementById("useAttractionIdBtn");
const attractionBookingStatusPanel = document.getElementById(
  "attractionBookingStatusPanel",
);
const attractionBookingStatusForm = document.getElementById(
  "attractionBookingStatusForm",
);
const useLastAttractionBookingIdBtn = document.getElementById(
  "useLastAttractionBookingIdBtn",
);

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

const currentRole = localStorage.getItem("currentRole");
let selectedAttractionBookingStatus = null;

if (attractionBookingStatusPanel) {
  attractionBookingStatusPanel.style.display =
    currentRole === "admin" || currentRole === "provider" ? "block" : "none";
}

useAttractionIdBtn.addEventListener("click", () => {
  document.getElementById("attractionId").value =
    localStorage.getItem("lastAttractionId") || "";
});

if (useLastAttractionBookingIdBtn) {
  useLastAttractionBookingIdBtn.addEventListener("click", () => {
    document.getElementById("statusAttractionBookingId").value =
      localStorage.getItem("lastAttractionBookingId") || "";
  });
}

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

    const result = await parseResponse(response);
    attractionBookingResult.textContent = JSON.stringify(result, null, 2);

    const attractionBookingId = result?.data?.booking?._id;
    if (attractionBookingId) {
      localStorage.setItem("lastAttractionBookingId", attractionBookingId);
    }

    loadAttractionBookingsBtn.click();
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
    const endpoint =
      currentRole === "admin" || currentRole === "provider"
        ? "/api/attraction-bookings?page=1&limit=10"
        : "/api/attraction-bookings/my-bookings?page=1&limit=10";

    const response = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await parseResponse(response);
    attractionBookingResult.textContent = JSON.stringify(result, null, 2);

    const items = result?.data?.items || [];
    const selectableItems = items.filter(
      (item) => !["completed", "cancelled"].includes(item.bookingStatus),
    );

    if (statusAttractionBookingIdSelect) {
      statusAttractionBookingIdSelect.innerHTML = [
        `<option value="">Select attraction booking</option>`,
        ...selectableItems.map(
          (item) =>
            `<option value="${item._id}" data-status="${item.bookingStatus}">${item.user?.fullName || "Customer"} - ${item.attraction?.name || "Attraction"} (${item.bookingStatus})</option>`,
        ),
      ].join("");
    }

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
            <p><strong>Customer:</strong> ${item.user?.fullName || "N/A"}</p>
            <p><strong>Attraction:</strong> ${item.attraction?.name || "N/A"}</p>
            <p><strong>Use Date:</strong> ${new Date(item.useDate).toLocaleDateString()}</p>
            <div class="actions">
              ${currentRole === "customer" ? `<button class="btn cancel-attraction-booking-btn" data-id="${item._id}">Cancel</button>` : ""}
              ${
                currentRole === "admin" || currentRole === "provider"
                  ? item.bookingStatus === "completed" ||
                    item.bookingStatus === "cancelled"
                    ? `<button class="btn secondary" disabled>${item.bookingStatus === "completed" ? "Completed" : "Cancelled"}</button>`
                    : `<button class="btn secondary pref-fill-attraction-booking-status-btn" data-id="${item._id}" data-status="${item.bookingStatus}">Set Status</button>`
                  : ""
              }
            </div>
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

          const cancelResult = await parseResponse(cancelResponse);
          attractionBookingResult.textContent = JSON.stringify(
            cancelResult,
            null,
            2,
          );
          loadAttractionBookingsBtn.click();
        });
      });

    document
      .querySelectorAll(".pref-fill-attraction-booking-status-btn")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          document.getElementById("statusAttractionBookingId").value =
            btn.dataset.id;
          selectedAttractionBookingStatus = btn.dataset.status;

          const statusSelect = document.getElementById(
            "attractionBookingStatus",
          );
          if (statusSelect) {
            Array.from(statusSelect.options).forEach((option) => {
              option.disabled = false;
            });

            if (selectedAttractionBookingStatus === "pending") {
              Array.from(statusSelect.options).forEach((option) => {
                if (!["confirmed", "cancelled"].includes(option.value)) {
                  option.disabled = true;
                }
              });
              statusSelect.value = "confirmed";
            }

            if (selectedAttractionBookingStatus === "confirmed") {
              Array.from(statusSelect.options).forEach((option) => {
                if (!["completed", "cancelled"].includes(option.value)) {
                  option.disabled = true;
                }
              });
              statusSelect.value = "completed";
            }
          }

          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
  } catch (error) {
    attractionBookingResult.textContent = error.message;
  }
});

if (attractionBookingStatusForm) {
  attractionBookingStatusForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("accessToken");
    if (!token) {
      attractionBookingResult.textContent = "Please login first";
      return;
    }

    const bookingId = document.getElementById(
      "statusAttractionBookingId",
    ).value;
    const bookingStatus = document.getElementById(
      "attractionBookingStatus",
    ).value;

    if (
      selectedAttractionBookingStatus === "completed" ||
      selectedAttractionBookingStatus === "cancelled"
    ) {
      attractionBookingResult.textContent =
        "This attraction booking can no longer be updated.";
      return;
    }

    try {
      const response = await fetch(
        `/api/attraction-bookings/${bookingId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ bookingStatus }),
        },
      );

      const result = await parseResponse(response);
      attractionBookingResult.textContent = JSON.stringify(result, null, 2);

      if (result?.data?.booking?._id) {
        localStorage.setItem(
          "lastAttractionBookingId",
          result.data.booking._id,
        );
      }

      loadAttractionBookingsBtn.click();
    } catch (error) {
      attractionBookingResult.textContent = error.message;
    }
  });
}
