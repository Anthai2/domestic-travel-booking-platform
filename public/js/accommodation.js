const accommodationList = document.getElementById("accommodationList");
const searchInput = document.getElementById("search");
const accommodationForm = document.getElementById("accommodationForm");
const openAccommodationModalBtn = document.getElementById("openAccommodationModalBtn");
const closeAccommodationModalBtn = document.getElementById("closeAccommodationModalBtn");
const accommodationModalBackdrop = document.getElementById("accommodationModalBackdrop");
const accommodationModalTitle = document.getElementById("accommodationModalTitle");

const currentRole = localStorage.getItem("currentRole");
const canManageAccommodation = ["admin", "provider"].includes(currentRole);

const getAccommodationCardHtml = (item) => {
  const imageSrc = item.images?.[0] || "https://via.placeholder.com/300x160?text=No+Image";
  return `
    <div class="accommodation-card">
      <img src="${imageSrc}" alt="${item.name}" />
      <h3>${item.name}</h3>
      <p><strong>ID:</strong> ${item._id}</p>
      <p><strong>City:</strong> ${item.city}</p>
      <p><strong>Province:</strong> ${item.province}</p>
      <p><strong>Price:</strong> ${item.pricePerNight}</p>
      <p><strong>Status:</strong> ${item.status}</p>
      ${canManageAccommodation ? `
        <div class="actions">
          <button class="btn secondary edit-accommodation-btn" data-id="${item._id}">Edit</button>
          <button class="btn secondary delete-accommodation-btn" data-id="${item._id}">Delete</button>
        </div>
      ` : ""}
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

if (openAccommodationModalBtn) {
  openAccommodationModalBtn.style.display = canManageAccommodation ? "inline-block" : "none";
  openAccommodationModalBtn.addEventListener("click", () => {
    delete accommodationForm.dataset.editId;
    accommodationForm.reset();
    accommodationForm.querySelector('button[type="submit"]').textContent = "Create Accommodation";
    openAccommodationModal("create");
  });
}

if (closeAccommodationModalBtn) {
  closeAccommodationModalBtn.addEventListener("click", () => closeAccommodationModal());
}

const bindAccommodationActions = () => {
  document.querySelectorAll(".edit-accommodation-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const response = await fetch(`/api/accommodations/${id}`);
      const result = await response.json();
      const item = result?.data?.accommodation;
      if (!item) return;

      document.getElementById("accommodationName").value = item.name || "";
      document.getElementById("accommodationDescription").value = item.description || "";
      document.getElementById("accommodationAddress").value = item.address || "";
      document.getElementById("accommodationCity").value = item.city || "";
      document.getElementById("accommodationProvince").value = item.province || "";
      document.getElementById("accommodationPricePerNight").value = item.pricePerNight || "";
      document.getElementById("accommodationImages").value = (item.images || []).join(", ");
      document.getElementById("accommodationStatus").value = item.status || "available";

      accommodationForm.dataset.editId = id;
      accommodationForm.querySelector('button[type="submit"]').textContent = "Update Accommodation";
      openAccommodationModal("edit");
    });
  });

  document.querySelectorAll(".delete-accommodation-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const token = localStorage.getItem("accessToken");
      if (!token) return;

      const confirmed = window.confirm("Are you sure you want to delete this accommodation?");
      if (!confirmed) return;

      await fetch(`/api/accommodations/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      loadAccommodations();
    });
  });
};

const loadAccommodations = async () => {
  const search = searchInput.value.trim();
  let url = "/api/accommodations?page=1&limit=10";

  if (search) {
    url += `&search=${encodeURIComponent(search)}`;
  }

  try {
    const response = await fetch(url, { cache: "no-store" });
    const result = await response.json();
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
  if (!token) return;

  const payload = {
    name: document.getElementById("accommodationName").value,
    description: document.getElementById("accommodationDescription").value,
    address: document.getElementById("accommodationAddress").value,
    city: document.getElementById("accommodationCity").value,
    province: document.getElementById("accommodationProvince").value,
    pricePerNight: Number(document.getElementById("accommodationPricePerNight").value),
    images: document.getElementById("accommodationImages").value
      ? document.getElementById("accommodationImages").value.split(",").map((i) => i.trim())
      : [],
    status: document.getElementById("accommodationStatus").value,
  };

  const editId = accommodationForm.dataset.editId;
  await fetch(editId ? `/api/accommodations/${editId}` : "/api/accommodations", {
    method: editId ? "PATCH" : "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  delete accommodationForm.dataset.editId;
  accommodationForm.reset();
  accommodationForm.querySelector('button[type="submit"]').textContent = "Create Accommodation";
  closeAccommodationModal();
  loadAccommodations();
});
