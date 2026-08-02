const attractionForm = document.getElementById("attractionForm");
const attractionResult = document.getElementById("attractionResult");
const attractionList = document.getElementById("attractionList");
const openAttractionModalBtn = document.getElementById(
  "openAttractionModalBtn",
);
const closeAttractionModalBtn = document.getElementById(
  "closeAttractionModalBtn",
);
const attractionModalBackdrop = document.getElementById(
  "attractionModalBackdrop",
);
const attractionModalTitle = document.getElementById("attractionModalTitle");
const attractionBookingModalBackdrop = document.getElementById(
  "attractionBookingModalBackdrop",
);
const closeAttractionBookingModalBtn = document.getElementById(
  "closeAttractionBookingModalBtn",
);
const attractionBookingFormInline = document.getElementById(
  "attractionBookingFormInline",
);

const parseResponse = async (response) => {
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result?.message || result?.error || "Request failed");
  }
  return result;
};

const currentRole = localStorage.getItem("currentRole");
const canManageAttraction = ["admin", "provider"].includes(currentRole);
const isCustomerView = currentRole === "customer";

const setAttractionResult = (value) => {
  if (attractionResult) {
    attractionResult.textContent = value;
  }
};

const getAttractionCardHtml = (item) => {
  const imageSrc =
    item.images?.[0] || "https://via.placeholder.com/300x160?text=No+Image";
  return `
    <div class="accommodation-card ${isCustomerView ? "clickable-attraction-card" : ""}" data-id="${item._id}" data-name="${item.name}">
      <img src="${imageSrc}" alt="${item.name}" />
      <h3>${item.name}</h3>
      <p><strong>ID:</strong> ${item._id}</p>
      <p><strong>Price:</strong> ${item.price}</p>
      <p><strong>Quantity:</strong> ${item.quantity}</p>
      <p><strong>City:</strong> ${item.city}</p>
      <p><strong>Province:</strong> ${item.province}</p>
      ${
        canManageAttraction
          ? `
        <div class="actions">
          <button class="btn secondary edit-attraction-btn" data-id="${item._id}">Edit</button>
          <button class="btn secondary delete-attraction-btn" data-id="${item._id}">Delete</button>
        </div>
      `
          : `
        <div class="actions">
          <button class="btn secondary book-attraction-btn" data-id="${item._id}" data-name="${item.name}">Book Attraction</button>
        </div>
      `
      }
    </div>
  `;
};

const openAttractionModal = (mode = "create") => {
  if (!attractionModalBackdrop) return;
  attractionModalBackdrop.classList.add("open");
  if (attractionModalTitle) {
    attractionModalTitle.textContent =
      mode === "edit" ? "Update Attraction" : "Create Attraction";
  }
};

const closeAttractionModal = () => {
  if (!attractionModalBackdrop) return;
  attractionModalBackdrop.classList.remove("open");
};

const openAttractionBookingModal = () => {
  if (!attractionBookingModalBackdrop) return;
  attractionBookingModalBackdrop.classList.add("open");
};

const closeAttractionBookingModal = () => {
  if (!attractionBookingModalBackdrop) return;
  attractionBookingModalBackdrop.classList.remove("open");
};

if (openAttractionModalBtn) {
  openAttractionModalBtn.style.display = canManageAttraction
    ? "inline-block"
    : "none";
  openAttractionModalBtn.addEventListener("click", () => {
    delete attractionForm.dataset.editId;
    attractionForm.reset();
    attractionForm.querySelector('button[type="submit"]').textContent =
      "Create Attraction";
    openAttractionModal("create");
  });
}

if (closeAttractionModalBtn) {
  closeAttractionModalBtn.addEventListener("click", () =>
    closeAttractionModal(),
  );
}

if (closeAttractionBookingModalBtn) {
  closeAttractionBookingModalBtn.addEventListener("click", () => {
    closeAttractionBookingModal();
  });
}

const bindAttractionActions = () => {
  document.querySelectorAll(".edit-attraction-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const response = await fetch(`/api/attractions/${id}`);
      const result = await parseResponse(response);
      const item = result?.data?.attraction;
      if (!item) return;

      document.getElementById("name").value = item.name || "";
      document.getElementById("description").value = item.description || "";
      document.getElementById("address").value = item.address || "";
      document.getElementById("city").value = item.city || "";
      document.getElementById("province").value = item.province || "";
      document.getElementById("price").value = item.price || "";
      document.getElementById("quantity").value = item.quantity || "";
      document.getElementById("images").value = (item.images || []).join(", ");
      document.getElementById("category").value = item.category || "";
      document.getElementById("openingHours").value = item.openingHours || "";

      attractionForm.dataset.editId = id;
      attractionForm.querySelector('button[type="submit"]').textContent =
        "Update Attraction";
      openAttractionModal("edit");
    });
  });

  document.querySelectorAll(".delete-attraction-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const token = localStorage.getItem("accessToken");
      if (!token) return;

      const confirmed = window.confirm(
        "Are you sure you want to delete this attraction?",
      );
      if (!confirmed) return;

      const response = await fetch(`/api/attractions/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      await parseResponse(response);

      loadAttractions();
    });
  });

  document.querySelectorAll(".book-attraction-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("bookingAttractionId").value = btn.dataset.id;
      openAttractionBookingModal();
    });
  });

  document.querySelectorAll(".clickable-attraction-card").forEach((card) => {
    card.addEventListener("click", (event) => {
      const target = event.target.closest("button");
      if (target) return;

      document.getElementById("bookingAttractionId").value = card.dataset.id;
      openAttractionBookingModal();
    });
  });
};

const loadAttractions = async () => {
  try {
    const token = localStorage.getItem("accessToken");
    const endpoint = canManageAttraction
      ? "/api/attractions/my-attractions?page=1&limit=10"
      : "/api/attractions?page=1&limit=10";
    const headers = canManageAttraction && token
      ? { Authorization: `Bearer ${token}` }
      : undefined;

    const response = await fetch(endpoint, {
      cache: "no-store",
      headers,
    });
    const result = await parseResponse(response);

    setAttractionResult(JSON.stringify(result, null, 2));

    const items = result?.data?.items || [];
    if (!items.length) {
      attractionList.innerHTML = "<p>No attractions found.</p>";
      return;
    }

    attractionList.innerHTML = items.map(getAttractionCardHtml).join("");
    bindAttractionActions();
  } catch (error) {
    setAttractionResult(error.message);
    attractionList.innerHTML = "<p>Failed to load attractions.</p>";
  }
};

attractionForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("accessToken");
  if (!token) {
    setAttractionResult("Please login first");
    return;
  }

  const payload = {
    name: document.getElementById("name").value,
    description: document.getElementById("description").value,
    address: document.getElementById("address").value,
    city: document.getElementById("city").value,
    province: document.getElementById("province").value,
    price: Number(document.getElementById("price").value),
    quantity: Number(document.getElementById("quantity").value),
    images: document.getElementById("images").value
      ? document
          .getElementById("images")
          .value.split(",")
          .map((i) => i.trim())
      : [],
    category: document.getElementById("category").value,
    openingHours: document.getElementById("openingHours").value,
  };

  try {
    const editId = attractionForm.dataset.editId;
    const response = await fetch(
      editId ? `/api/attractions/${editId}` : "/api/attractions",
      {
        method: editId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
    );

    const result = await parseResponse(response);
    setAttractionResult(JSON.stringify(result, null, 2));

    const attractionId = result?.data?.attraction?._id;
    if (attractionId) {
      localStorage.setItem("lastAttractionId", attractionId);
    }

    delete attractionForm.dataset.editId;
    attractionForm.reset();
    attractionForm.querySelector('button[type="submit"]').textContent =
      "Create Attraction";
    closeAttractionModal();
    loadAttractions();
  } catch (error) {
    setAttractionResult(error.message);
  }
});

document.addEventListener("DOMContentLoaded", () => {
  loadAttractions();
});

if (attractionBookingFormInline) {
  attractionBookingFormInline.addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("accessToken");
    if (!token) {
      setAttractionResult("Please login first");
      return;
    }

    const payload = {
      attractionId: document.getElementById("bookingAttractionId").value,
      useDate: document.getElementById("bookingUseDate").value,
      quantity: Number(document.getElementById("bookingAttractionQuantity").value),
      note: document.getElementById("bookingAttractionNote").value,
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
      setAttractionResult(JSON.stringify(result, null, 2));
      attractionBookingFormInline.reset();
      closeAttractionBookingModal();
    } catch (error) {
      setAttractionResult(error.message);
    }
  });
}
