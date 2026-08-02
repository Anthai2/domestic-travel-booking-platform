const accommodationList = document.getElementById("accommodationList");
const searchInput = document.getElementById("search");
const accommodationForm = document.getElementById("accommodationForm");
const openAccommodationModalBtn = document.getElementById(
  "openAccommodationModalBtn",
);
const closeAccommodationModalBtn = document.getElementById(
  "closeAccommodationModalBtn",
);
const accommodationModalBackdrop = document.getElementById(
  "accommodationModalBackdrop",
);
const accommodationModalTitle = document.getElementById(
  "accommodationModalTitle",
);
const roomTypesByAccommodationModalBackdrop = document.getElementById(
  "roomTypesByAccommodationModalBackdrop",
);
const roomTypesByAccommodationList = document.getElementById(
  "roomTypesByAccommodationList",
);
const selectedAccommodationTitle = document.getElementById(
  "selectedAccommodationTitle",
);
const closeRoomTypesPanelBtn = document.getElementById(
  "closeRoomTypesPanelBtn",
);
const roomTypeBookingModalBackdrop = document.getElementById(
  "roomTypeBookingModalBackdrop",
);
const closeRoomTypeBookingModalBtn = document.getElementById(
  "closeRoomTypeBookingModalBtn",
);
const roomTypeBookingForm = document.getElementById("roomTypeBookingForm");

const parseResponse = async (response) => {
  if (window.AuthGuard?.parseJson) {
    return window.AuthGuard.parseJson(response);
  }

  const result = await response.json();
  if (!response.ok) {
    const validationMessage = Array.isArray(result?.errors) && result.errors.length
      ? result.errors.map((item) => `${item.field}: ${item.message}`).join("\n")
      : null;

    const error = new Error(
      validationMessage || result?.message || result?.error || "Request failed",
    );
    error.details = result?.errors || [];
    throw error;
  }
  return result;
};

const currentRole = localStorage.getItem("currentRole");
const canManageAccommodation = ["admin", "provider"].includes(currentRole);
const isCustomerView = currentRole === "customer";

const getAccommodationCardHtml = (item) => {
  const imageSrc =
    item.images?.[0] || "https://via.placeholder.com/300x160?text=No+Image";
  return `
    <div class="accommodation-card ${isCustomerView ? "clickable-accommodation-card" : ""}" data-id="${item._id}" data-name="${item.name}">
      <img src="${imageSrc}" alt="${item.name}" />
      <h3>${item.name}</h3>
      <p><strong>ID:</strong> ${item._id}</p>
      <p><strong>City:</strong> ${item.city}</p>
      <p><strong>Province:</strong> ${item.province}</p>
      <p><strong>Price:</strong> ${item.pricePerNight}</p>
      <p><strong>Status:</strong> ${item.status}</p>
      ${
        canManageAccommodation
          ? `
        <div class="actions">
          <button class="btn secondary edit-accommodation-btn" data-id="${item._id}">Edit</button>
          <button class="btn secondary delete-accommodation-btn" data-id="${item._id}">Delete</button>
        </div>
      `
          : isCustomerView
            ? `
        <div class="actions">
          <button class="btn secondary view-room-types-btn" data-id="${item._id}" data-name="${item.name}">View Rooms</button>
        </div>
      `
            : ""
      }
    </div>
  `;
};

const openAccommodationModal = (mode = "create") => {
  if (!accommodationModalBackdrop) return;
  accommodationModalBackdrop.classList.add("open");
  if (accommodationModalTitle) {
    accommodationModalTitle.textContent =
      mode === "edit" ? "Update Accommodation" : "Create Accommodation";
  }
};

const closeAccommodationModal = () => {
  if (!accommodationModalBackdrop) return;
  accommodationModalBackdrop.classList.remove("open");
};

const openRoomTypeBookingModal = () => {
  if (!roomTypeBookingModalBackdrop) return;
  roomTypeBookingModalBackdrop.classList.add("open");
};

const closeRoomTypeBookingModal = () => {
  if (!roomTypeBookingModalBackdrop) return;
  roomTypeBookingModalBackdrop.classList.remove("open");
};

if (openAccommodationModalBtn) {
  openAccommodationModalBtn.style.display = canManageAccommodation
    ? "inline-block"
    : "none";
  openAccommodationModalBtn.addEventListener("click", () => {
    delete accommodationForm.dataset.editId;
    accommodationForm.reset();
    accommodationForm.querySelector('button[type="submit"]').textContent =
      "Create Accommodation";
    openAccommodationModal("create");
  });
}

if (closeAccommodationModalBtn) {
  closeAccommodationModalBtn.addEventListener("click", () =>
    closeAccommodationModal(),
  );
}

if (closeRoomTypesPanelBtn) {
  closeRoomTypesPanelBtn.addEventListener("click", () => {
    if (roomTypesByAccommodationModalBackdrop) {
      roomTypesByAccommodationModalBackdrop.classList.remove("open");
    }
    roomTypesByAccommodationList.innerHTML = "";
  });
}

if (closeRoomTypeBookingModalBtn) {
  closeRoomTypeBookingModalBtn.addEventListener("click", () => {
    closeRoomTypeBookingModal();
  });
}

const renderRoomTypesByAccommodation = (accommodationName, items) => {
  if (!roomTypesByAccommodationModalBackdrop || !roomTypesByAccommodationList) {
    return;
  }

  selectedAccommodationTitle.textContent = `Room Types - ${accommodationName}`;
  if (roomTypesByAccommodationModalBackdrop) {
    roomTypesByAccommodationModalBackdrop.classList.add("open");
  }

  if (!items.length) {
    roomTypesByAccommodationList.innerHTML = "<p>No room types found for this accommodation.</p>";
    return;
  }

  roomTypesByAccommodationList.innerHTML = items
    .map(
      (item) => `
        <div class="accommodation-card">
          <h3>${item.name}</h3>
          <p><strong>Price:</strong> ${item.pricePerNight}</p>
          <p><strong>Capacity:</strong> ${item.capacity}</p>
          <p><strong>Quantity:</strong> ${item.quantity}</p>
          <div class="actions">
            <button class="btn secondary book-room-type-btn" data-id="${item._id}">Book Now</button>
          </div>
        </div>
      `,
    )
    .join("");

  document.querySelectorAll(".book-room-type-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("bookingRoomTypeId").value = btn.dataset.id;
      openRoomTypeBookingModal();
    });
  });
};

const loadRoomTypesByAccommodation = async (accommodationId, accommodationName) => {
  try {
    const response = await fetch(
      `/api/room-types?accommodationId=${accommodationId}&page=1&limit=20`,
      { cache: "no-store" },
    );
    const result = await parseResponse(response);
    const items = result?.data?.items || [];
    renderRoomTypesByAccommodation(accommodationName, items);
  } catch (error) {
    if (roomTypesByAccommodationModalBackdrop) {
      roomTypesByAccommodationModalBackdrop.classList.add("open");
      roomTypesByAccommodationList.innerHTML = `<p>${error.message}</p>`;
    }
  }
};

const bindAccommodationActions = () => {
  document.querySelectorAll(".edit-accommodation-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const response = await fetch(`/api/accommodations/${id}`);
      const result = await parseResponse(response);
      const item = result?.data?.accommodation;
      if (!item) return;

      document.getElementById("accommodationName").value = item.name || "";
      document.getElementById("accommodationDescription").value =
        item.description || "";
      document.getElementById("accommodationAddress").value =
        item.address || "";
      document.getElementById("accommodationCity").value = item.city || "";
      document.getElementById("accommodationProvince").value =
        item.province || "";
      document.getElementById("accommodationPricePerNight").value =
        item.pricePerNight || "";
      document.getElementById("accommodationImages").value = (
        item.images || []
      ).join(", ");
      document.getElementById("accommodationStatus").value =
        item.status || "available";

      accommodationForm.dataset.editId = id;
      accommodationForm.querySelector('button[type="submit"]').textContent =
        "Update Accommodation";
      openAccommodationModal("edit");
    });
  });

  document.querySelectorAll(".delete-accommodation-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const token = localStorage.getItem("accessToken");
      if (!token) return;

      const confirmed = window.confirm(
        "Are you sure you want to delete this accommodation?",
      );
      if (!confirmed) return;

      const response = await fetch(`/api/accommodations/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      await parseResponse(response);

      loadAccommodations();
    });
  });

  document.querySelectorAll(".view-room-types-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      loadRoomTypesByAccommodation(btn.dataset.id, btn.dataset.name);
    });
  });

  document.querySelectorAll(".clickable-accommodation-card").forEach((card) => {
    card.addEventListener("click", (event) => {
      const target = event.target.closest("button");
      if (target) return;

      loadRoomTypesByAccommodation(card.dataset.id, card.dataset.name);
    });
  });
};

const loadAccommodations = async () => {
  const search = searchInput.value.trim();
  let url = canManageAccommodation
    ? "/api/accommodations/my-accommodations?page=1&limit=10"
    : "/api/accommodations?page=1&limit=10";

  if (search) {
    url += `&search=${encodeURIComponent(search)}`;
  }

  try {
    const token = localStorage.getItem("accessToken");
    const headers = canManageAccommodation && token
      ? { Authorization: `Bearer ${token}` }
      : undefined;

    const response = await fetch(url, { cache: "no-store", headers });
    const result = await parseResponse(response);
    const items = result?.data?.items || [];

    if (!items.length) {
      accommodationList.innerHTML = "<p>No accommodations found.</p>";
      return;
    }

    accommodationList.innerHTML = items.map(getAccommodationCardHtml).join("");
    bindAccommodationActions();
  } catch (error) {
    accommodationList.innerHTML = `<p>${error.message}</p>`;
  }
};

document.addEventListener("DOMContentLoaded", () => {
  loadAccommodations();
});

searchInput.addEventListener("input", () => {
  loadAccommodations();
});

accommodationForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("accessToken");
  if (!token) {
    alert("Please login first");
    return;
  }

  const payload = {
    name: document.getElementById("accommodationName").value,
    description: document.getElementById("accommodationDescription").value,
    address: document.getElementById("accommodationAddress").value,
    city: document.getElementById("accommodationCity").value,
    province: document.getElementById("accommodationProvince").value,
    pricePerNight: Number(
      document.getElementById("accommodationPricePerNight").value,
    ),
    images: document.getElementById("accommodationImages").value
      ? document
          .getElementById("accommodationImages")
          .value.split(",")
          .map((i) => i.trim())
      : [],
    status: document.getElementById("accommodationStatus").value,
  };

  const editId = accommodationForm.dataset.editId;
  try {
    const response = await fetch(
      editId ? `/api/accommodations/${editId}` : "/api/accommodations",
      {
        method: editId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
    );

    await parseResponse(response);

    delete accommodationForm.dataset.editId;
    accommodationForm.reset();
    accommodationForm.querySelector('button[type="submit"]').textContent = "Create Accommodation";
    closeAccommodationModal();
    loadAccommodations();
  } catch (error) {
    const message = Array.isArray(error.details) && error.details.length
      ? error.details.map((item) => `- ${item.message}`).join("\n")
      : error.message;

    alert(message);
  }
});

if (roomTypeBookingForm) {
  roomTypeBookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("accessToken");
    if (!token) {
      alert("Please login first");
      return;
    }

    const payload = {
      roomTypeId: document.getElementById("bookingRoomTypeId").value,
      checkIn: document.getElementById("bookingCheckIn").value,
      checkOut: document.getElementById("bookingCheckOut").value,
      guests: Number(document.getElementById("bookingGuests").value),
      note: document.getElementById("bookingNote").value,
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

      await parseResponse(response);
      roomTypeBookingForm.reset();
      closeRoomTypeBookingModal();
      alert("Booking created successfully");
    } catch (error) {
      alert(error.message);
    }
  });
}
