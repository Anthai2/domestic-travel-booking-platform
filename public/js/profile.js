const loadProfileBtn = document.getElementById("loadProfileBtn");
const profileForm = document.getElementById("profileForm");
const profileResult = document.getElementById("profileResult");

loadProfileBtn.addEventListener("click", async () => {
  const token = localStorage.getItem("accessToken");

  if (!token) {
    profileResult.textContent = "Please login first";
    return;
  }

  try {
    const response = await fetch("/api/users/profile", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();
    profileResult.textContent = JSON.stringify(result, null, 2);

    const user = result?.data?.user;
    if (user) {
      document.getElementById("fullName").value = user.fullName || "";
      document.getElementById("phone").value = user.phone || "";
      document.getElementById("avatar").value =
        user.avatar || localStorage.getItem("avatarPath") || "";
    }
  } catch (error) {
    profileResult.textContent = error.message;
  }
});

profileForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("accessToken");

  if (!token) {
    profileResult.textContent = "Please login first";
    return;
  }

  const payload = {
    fullName: document.getElementById("fullName").value,
    phone: document.getElementById("phone").value,
    avatar: document.getElementById("avatar").value,
  };

  try {
    const response = await fetch("/api/users/profile", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    profileResult.textContent = JSON.stringify(result, null, 2);
  } catch (error) {
    profileResult.textContent = error.message;
  }
});
