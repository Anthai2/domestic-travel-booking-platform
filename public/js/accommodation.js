const loadAccommodationsBtn = document.getElementById("loadAccommodationsBtn");
const accommodationList = document.getElementById("accommodationList");
const searchInput = document.getElementById("search");

loadAccommodationsBtn.addEventListener("click", async () => {
  const search = searchInput.value.trim();
  let url = "/api/accommodations?page=1&limit=10";

  if (search) {
    url += `&search=${encodeURIComponent(search)}`;
  }

  try {
    const response = await fetch(url);
    const result = await response.json();

    const items = result?.data?.items || [];

    if (!items.length) {
      accommodationList.innerHTML = "<p>No accommodations found.</p>";
      return;
    }

    accommodationList.innerHTML = items
      .map(
        (item) => `
          <div class="accommodation-card">
            <img src="${item.images?.[0] || "https://via.placeholder.com/300x160?text=No+Image"}" alt="${item.name}" />
            <h3>${item.name}</h3>
            <p><strong>City:</strong> ${item.city}</p>
            <p><strong>Province:</strong> ${item.province}</p>
            <p><strong>Price:</strong> ${item.pricePerNight}</p>
            <p><strong>Status:</strong> ${item.status}</p>
          </div>
        `,
      )
      .join("");
  } catch (error) {
    accommodationList.innerHTML = `<p>${error.message}</p>`;
  }
});
