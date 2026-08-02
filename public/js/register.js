const registerForm = document.getElementById("registerForm");
const registerResult = document.getElementById("registerResult");
const verifyOtpForm = document.getElementById("verifyOtpForm");
const resendOtpBtn = document.getElementById("resendOtpBtn");

const showToast = (title, message, type = "info") => {
  const toastContainer = document.getElementById("toastContainer");
  if (!toastContainer) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <strong>${title}</strong>
    <p>${message}</p>
  `;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("toast-hide");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
};

const showMessage = (message) => {
  if (registerResult) {
    registerResult.textContent = message;
  }
};

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    fullName: document.getElementById("fullName").value,
    username: document.getElementById("username").value,
    email: document.getElementById("email").value,
    password: document.getElementById("password").value,
    role: document.getElementById("role").value,
  };

  try {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    showMessage(result?.message || "Register successfully. Please verify OTP.");
    showToast(
      "Register success",
      result?.message || "Please verify OTP from your email.",
      "success",
    );

    if (result?.data?.user?.email) {
      document.getElementById("verifyEmail").value = result.data.user.email;
      verifyOtpForm.style.display = "flex";
      registerForm.style.display = "none";
    }
  } catch (error) {
    showMessage(error.message);
    showToast("Register failed", error.message, "warning");
  }
});

verifyOtpForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    email: document.getElementById("verifyEmail").value,
    otp: document.getElementById("otp").value,
  };

  try {
    const response = await fetch("/api/auth/verify-email-otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    showMessage(result?.message || "Email verified successfully.");
    showToast(
      "Verify success",
      result?.message || "Email verified successfully.",
      "success",
    );

    setTimeout(() => {
      window.location.href = "/login-demo";
    }, 1200);
  } catch (error) {
    showMessage(error.message);
    showToast("Verify failed", error.message, "warning");
  }
});

if (resendOtpBtn) {
  resendOtpBtn.addEventListener("click", async () => {
    try {
      const response = await fetch("/api/auth/resend-email-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: document.getElementById("verifyEmail").value,
        }),
      });

      const result = await response.json();
      showMessage(result?.message || "OTP resent successfully.");
      showToast(
        "OTP resent",
        result?.message || "A new OTP has been sent to your email.",
        "info",
      );
    } catch (error) {
      showMessage(error.message);
      showToast("Resend failed", error.message, "warning");
    }
  });
}
