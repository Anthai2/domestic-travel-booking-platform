const attractionForm = document.getElementById("attractionForm");
const attractionResult = document.getElementById("attractionResult");
const attractionList = document.getElementById("attractionList");
const loadAttractionsBtn = document.getElementById("loadAttractionsBtn");

attractionForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("accessToken");
  if (!token) {
    attractionResult.textContent = "Please login first";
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
    const response = await fetch("/api/attractions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    attractionResult.textContent = JSON.stringify(result, null, 2);

    const attractionId = result?.data?.attraction?._id;
    if (attractionId) {
      localStorage.setItem("lastAttractionId", attractionId);
    }
  } catch (error) {
    attractionResult.textContent = error.message;
  }
});

loadAttractionsBtn.addEventListener("click", async () => {
  try {
    const response = await fetch("/api/attractions?page=1&limit=10");
    const result = await response.json();

    attractionResult.textContent = JSON.stringify(result, null, 2);

    const items = result?.data?.items || [];
    if (!items.length) {
      attractionList.innerHTML = "<p>No attractions found.</p>";
      return;
    }

    attractionList.innerHTML = items
      .map(
        (item) => `
          <div class="accommodation-card">
            <h3>${item.name}</h3>
            <p><strong>ID:</strong> ${item._id}</p>
            <p><strong>Price:</strong> ${item.price}</p>
            <p><strong>Quantity:</strong> ${item.quantity}</p>
            <p><strong>City:</strong> ${item.city}</p>
          </div>
        `,
      )
      .join("");
  } catch (error) {
    attractionResult.textContent = error.message;
  }
});
