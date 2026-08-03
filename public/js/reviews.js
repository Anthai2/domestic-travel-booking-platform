const reviewForm = document.getElementById("reviewForm");
const reviewResult = document.getElementById("reviewResult");
const reviewList = document.getElementById("reviewList");
const loadReviewsBtn = document.getElementById("loadReviewsBtn");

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

reviewForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("accessToken");
  if (!token) {
    reviewResult.textContent = "Please login first";
    return;
  }

  const payload = {
    targetType: document.getElementById("targetType").value,
    targetId: document.getElementById("targetId").value,
    bookingType: document.getElementById("bookingType").value,
    bookingId: document.getElementById("bookingId").value,
    rating: Number(document.getElementById("rating").value),
    comment: document.getElementById("comment").value,
  };

  try {
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await parseResponse(response);
    reviewResult.textContent = JSON.stringify(result, null, 2);

    const reviewId = result?.data?.review?._id;
    if (reviewId) {
      localStorage.setItem("lastReviewId", reviewId);
    }
  } catch (error) {
    reviewResult.textContent = error.message;
  }
});

loadReviewsBtn.addEventListener("click", async () => {
  const targetType = document.getElementById("targetType").value;
  const targetId = document.getElementById("targetId").value;

  if (!targetId) {
    reviewResult.textContent = "Please enter targetId to load reviews";
    return;
  }

  try {
    const response = await fetch(
      `/api/reviews?targetType=${targetType}&targetId=${targetId}`,
    );
    const result = await parseResponse(response);

    reviewResult.textContent = JSON.stringify(result, null, 2);

    const items = result?.data?.items || [];
    if (!items.length) {
      reviewList.innerHTML = "<p>No reviews found.</p>";
      return;
    }

    reviewList.innerHTML = items
      .map(
        (item) => `
          <div class="accommodation-card">
            <h3>Review</h3>
            <p><strong>ID:</strong> ${item._id}</p>
            <p><strong>Rating:</strong> ${item.rating}</p>
            <p><strong>Comment:</strong> ${item.comment || ""}</p>
            <p><strong>User:</strong> ${item.user?.fullName || "Unknown"}</p>
          </div>
        `,
      )
      .join("");
  } catch (error) {
    reviewResult.textContent = error.message;
  }
});
