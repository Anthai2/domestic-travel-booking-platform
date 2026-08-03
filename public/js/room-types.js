const roomTypeForm = document.getElementById("roomTypeForm");
const roomTypeResult = document.getElementById("roomTypeResult");
const roomTypeList = document.getElementById("roomTypeList");
const accommodationSelect = document.getElementById("accommodationSelect");
const openRoomTypeModalBtn = document.getElementById("openRoomTypeModalBtn");
const closeRoomTypeModalBtn = document.getElementById("closeRoomTypeModalBtn");
const roomTypeModalBackdrop = document.getElementById("roomTypeModalBackdrop");
const roomTypeModalTitle = document.getElementById("roomTypeModalTitle");

const currentRole = localStorage.getItem("currentRole");

const setRoomTypeResult = (value) => {
  if (roomTypeResult) {
    roomTypeResult.textContent = value;
  }
};

const parseResponse = async (response) => {
  if (window.AuthGuard?.parseJson) {
    return window.AuthGuard.parseJson(response);
  }

        const result = await parseResponse(response);
  if (!response.ok) {
    throw new Error(result?.message || result?.error || "Request failed");
  }
  return result;
};

const getRoomTypeCardHtml = (item) => {
  const imageSrc = item.images?.[0] || "/uploads/images/a.webp";
  return `
    <div class="accommodation-card">
      <img src="${imageSrc}" alt="${item.name}" />
      <h3>${item.name}</h3>
      <p><strong>ID:</strong> ${item._id}</p>
      <p><strong>Price:</strong> ${item.pricePerNight}</p>
      <p><strong>Capacity:</strong> ${item.capacity}</p>
      <p><strong>Quantity:</strong> ${item.quantity}</p>
      <p><strong>Accommodation:</strong> ${item.accommodation?.name || "N/A"}</p>
      <p><strong>Location:</strong> ${item.accommodation?.city || ""}${item.accommodation?.province ? `, ${item.accommodation.province}` : ""}</p>
      <p><strong>Provider:</strong> ${item.provider?.fullName || "Unknown provider"}</p>
      <div class="actions">
        <button class="btn secondary edit-room-type-btn" data-id="${item._id}">Edit</button>
        <button class="btn secondary delete-room-type-btn" data-id="${item._id}">Delete</button>
      </div>
    </div>
  `;
};

const bindRoomTypeActions = () => {
  document.querySelectorAll(".edit-room-type-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const response = await fetch(`/api/room-types/${id}`);
      const result = await parseResponse(response);
      const roomType = result?.data?.roomType;

      if (!roomType) return;

      document.getElementById("name").value = roomType.name || "";
      document.getElementById("description").value = roomType.description || "";
      document.getElementById("pricePerNight").value = roomType.pricePerNight || "";
      document.getElementById("capacity").value = roomType.capacity || "";
      document.getElementById("quantity").value = roomType.quantity || "";
      document.getElementById("images").value = (roomType.images || []).join(", ");
      document.getElementById("amenities").value = (roomType.amenities || []).join(", ");
      document.getElementById("accommodation").value = roomType.accommodation?._id || "";

      if (accommodationSelect && roomType.accommodation?._id) {
        accommodationSelect.value = roomType.accommodation._id;
      }

      roomTypeForm.dataset.editId = id;
      roomTypeForm.querySelector('button[type="submit"]').textContent = "Update Room Type";
      openRoomTypeModal("edit");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  document.querySelectorAll(".delete-room-type-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const token = localStorage.getItem("accessToken");
      if (!token) return;

        const confirmed = window.confirm(
          "Are you sure you want to delete this room type?",
        );
        if (!confirmed) return;

      const response = await fetch(`/api/room-types/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await parseResponse(response);
      setRoomTypeResult(JSON.stringify(result, null, 2));
      loadRoomTypes();
    });
  });
};

const openRoomTypeModal = (mode = "create") => {
  if (!roomTypeModalBackdrop) return;
  roomTypeModalBackdrop.classList.add("open");
  if (roomTypeModalTitle) {
    roomTypeModalTitle.textContent =
      mode === "edit" ? "Update Room Type" : "Create Room Type";
  }
};

const closeRoomTypeModal = () => {
  if (!roomTypeModalBackdrop) return;
  roomTypeModalBackdrop.classList.remove("open");
};

if (openRoomTypeModalBtn) {
  openRoomTypeModalBtn.addEventListener("click", () => {
    delete roomTypeForm.dataset.editId;
    roomTypeForm.reset();
    document.getElementById("accommodation").value = "";
    if (accommodationSelect) accommodationSelect.value = "";
    roomTypeForm.querySelector('button[type="submit"]').textContent =
      "Create Room Type";
    openRoomTypeModal("create");
  });
}

if (closeRoomTypeModalBtn) {
  closeRoomTypeModalBtn.addEventListener("click", () => {
    closeRoomTypeModal();
  });
}

const loadAccommodationOptions = async () => {
  const token = localStorage.getItem("accessToken");

  if (!accommodationSelect) return;
  if (!token) {
    accommodationSelect.innerHTML =
      '<option value="">Please login first</option>';
    return;
  }

  try {
    const response = await fetch("/api/accommodations?page=1&limit=100", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await parseResponse(response);
    const currentUser = JSON.parse(
      localStorage.getItem("currentUser") || "null",
    );
    const currentUserId = currentUser?._id;

    let items = result?.data?.items || [];

    if (currentRole === "provider" && currentUserId) {
      items = items.filter((item) => {
        const providerId =
          typeof item.provider === "object"
            ? item.provider?._id
            : item.provider;
        return providerId === currentUserId;
      });
    }

    if (!items.length) {
      accommodationSelect.innerHTML =
        '<option value="">No available accommodations</option>';
      return;
    }

    accommodationSelect.innerHTML = [
      '<option value="">Select accommodation</option>',
      ...items.map(
        (item) =>
          `<option value="${item._id}">${item.name} - ${item.city}, ${item.province}</option>`,
      ),
    ].join("");

    const lastAccommodationId =
      localStorage.getItem("lastAccommodationId") || "";
    if (lastAccommodationId) {
      accommodationSelect.value = lastAccommodationId;
      document.getElementById("accommodation").value = lastAccommodationId;
    }
  } catch (error) {
    accommodationSelect.innerHTML =
      '<option value="">Failed to load accommodations</option>';
  }
};

if (accommodationSelect) {
  accommodationSelect.addEventListener("change", () => {
    document.getElementById("accommodation").value = accommodationSelect.value;
  });
}

const loadRoomTypes = async () => {
  try {
    const response = await fetch("/api/room-types?page=1&limit=10", {
      cache: "no-store",
    });
        const result = await parseResponse(response);

    setRoomTypeResult(JSON.stringify(result, null, 2));

    const items = result?.data?.items || [];
    if (!items.length) {
      roomTypeList.innerHTML = "<p>No room types found.</p>";
      return;
    }

    roomTypeList.innerHTML = items.map(getRoomTypeCardHtml).join("");
    bindRoomTypeActions();
  } catch (error) {
    setRoomTypeResult(error.message);
    roomTypeList.innerHTML = "<p>Failed to load room types.</p>";
  }
};

document.addEventListener("DOMContentLoaded", () => {
  loadAccommodationOptions();
  loadRoomTypes();
});

roomTypeForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("accessToken");
  if (!token) {
    setRoomTypeResult("Please login first");
    return;
  }

  const payload = {
    name: document.getElementById("name").value,
    description: document.getElementById("description").value,
    pricePerNight: Number(document.getElementById("pricePerNight").value),
    capacity: Number(document.getElementById("capacity").value),
    quantity: Number(document.getElementById("quantity").value),
    images: document.getElementById("images").value
      ? document
          .getElementById("images")
          .value.split(",")
          .map((i) => i.trim())
      : [],
    amenities: document.getElementById("amenities").value
      ? document
          .getElementById("amenities")
          .value.split(",")
          .map((i) => i.trim())
      : [],
    accommodation: document.getElementById("accommodation").value,
  };

  try {
    const editId = roomTypeForm.dataset.editId;
    const response = await fetch(
      editId ? `/api/room-types/${editId}` : "/api/room-types",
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
    setRoomTypeResult(JSON.stringify(result, null, 2));

    const roomTypeId = result?.data?.roomType?._id;
    if (roomTypeId) {
      localStorage.setItem("lastRoomTypeId", roomTypeId);
    }

    const createdRoomType = result?.data?.roomType;
    if (createdRoomType) {
      const selectedAccommodation = accommodationSelect?.selectedOptions?.[0];
      const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

      const hydratedRoomType = {
        ...createdRoomType,
        accommodation: {
          _id: document.getElementById("accommodation").value,
          name: selectedAccommodation?.textContent?.split(" - ")?.[0] || "Selected accommodation",
          city: selectedAccommodation?.textContent?.split(" - ")?.[1]?.split(",")?.[0] || "",
          province: selectedAccommodation?.textContent?.split(", ")?.[1] || "",
        },
        provider: {
          _id: currentUser?._id,
          fullName: currentUser?.fullName || "Current user",
        },
      };

      roomTypeList.insertAdjacentHTML("afterbegin", getRoomTypeCardHtml(hydratedRoomType));
      bindRoomTypeActions();
    }

    delete roomTypeForm.dataset.editId;
    roomTypeForm.reset();
    if (accommodationSelect) {
      accommodationSelect.value = "";
    }
    document.getElementById("accommodation").value = "";
    roomTypeForm.querySelector('button[type="submit"]').textContent =
      "Create Room Type";
    closeRoomTypeModal();
  } catch (error) {
    setRoomTypeResult(error.message);
  }
});
