const roomTypeForm = document.getElementById("roomTypeForm");
const roomTypeResult = document.getElementById("roomTypeResult");
const roomTypeList = document.getElementById("roomTypeList");
const loadRoomTypesBtn = document.getElementById("loadRoomTypesBtn");
const useAccommodationIdBtn = document.getElementById("useAccommodationIdBtn");

useAccommodationIdBtn.addEventListener("click", () => {
  const lastAccommodationId = localStorage.getItem("lastAccommodationId") || "";
  document.getElementById("accommodation").value = lastAccommodationId;
});

roomTypeForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("accessToken");
  if (!token) {
    roomTypeResult.textContent = "Please login first";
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
    const response = await fetch("/api/room-types", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    roomTypeResult.textContent = JSON.stringify(result, null, 2);

    const roomTypeId = result?.data?.roomType?._id;
    if (roomTypeId) {
      localStorage.setItem("lastRoomTypeId", roomTypeId);
    }
  } catch (error) {
    roomTypeResult.textContent = error.message;
  }
});

loadRoomTypesBtn.addEventListener("click", async () => {
  try {
    const response = await fetch("/api/room-types?page=1&limit=10");
    const result = await response.json();

    roomTypeResult.textContent = JSON.stringify(result, null, 2);

    const items = result?.data?.items || [];
    if (!items.length) {
      roomTypeList.innerHTML = "<p>No room types found.</p>";
      return;
    }

    roomTypeList.innerHTML = items
      .map(
        (item) => `
          <div class="accommodation-card">
            <h3>${item.name}</h3>
            <p><strong>ID:</strong> ${item._id}</p>
            <p><strong>Price:</strong> ${item.pricePerNight}</p>
            <p><strong>Capacity:</strong> ${item.capacity}</p>
            <p><strong>Quantity:</strong> ${item.quantity}</p>
          </div>
        `,
      )
      .join("");
  } catch (error) {
    roomTypeResult.textContent = error.message;
  }
});
