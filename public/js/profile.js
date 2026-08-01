const profileForm = document.getElementById("profileForm");
const profileResult = document.getElementById("profileResult");
const profileAvatarPreview = document.getElementById("profileAvatarPreview");
const profileNamePreview = document.getElementById("profileNamePreview");
const profileRolePreview = document.getElementById("profileRolePreview");

const loadProfile = async () => {
  const token = localStorage.getItem("accessToken");

  if (!token) {
    if (profileResult) profileResult.textContent = "Please login first";
    return;
  }

  try {
    const response = await fetch("/api/users/profile", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();
    if (profileResult) {
      profileResult.textContent = JSON.stringify(result, null, 2);
    }

    const user = result?.data?.user;
    if (user) {
      document.getElementById("fullName").value = user.fullName || "";
      document.getElementById("phone").value = user.phone || "";
      document.getElementById("role").value = user.role || "";
      document.getElementById("avatar").value =
        user.avatar || localStorage.getItem("latestImagePath") || "";

      if (profileAvatarPreview) {
        profileAvatarPreview.src =
          user.avatar ||
          localStorage.getItem("latestImagePath") ||
          "https://via.placeholder.com/120x120?text=Avatar";
      }

      if (profileNamePreview) {
        profileNamePreview.textContent = user.fullName || "Guest User";
      }

      if (profileRolePreview) {
        profileRolePreview.textContent = user.role || "No role";
      }
    }
  } catch (error) {
    if (profileResult) profileResult.textContent = error.message;
  }
};

document.addEventListener("DOMContentLoaded", () => {
  loadProfile();
});

profileForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("accessToken");

  if (!token) {
    if (profileResult) profileResult.textContent = "Please login first";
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
    if (profileResult) {
      profileResult.textContent = JSON.stringify(result, null, 2);
    }

    await loadProfile();
  } catch (error) {
    if (profileResult) profileResult.textContent = error.message;
  }
});
