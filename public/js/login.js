const loginForm = document.getElementById("loginForm");
const loginResult = document.getElementById("loginResult");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });

    const result = await response.json();

    if (result?.data?.auth?.accessToken) {
      localStorage.setItem("accessToken", result.data.auth.accessToken);
      localStorage.setItem(
        "currentUser",
        JSON.stringify(result?.data?.auth?.user || null),
      );
      localStorage.setItem("currentRole", result?.data?.auth?.user?.role || "");

      const role = result?.data?.auth?.user?.role;

      if (role === "provider") {
        window.location.href = "/dashboard-demo";
        return;
      }

      if (role === "customer") {
        window.location.href = "/accommodations-demo";
        return;
      }

      window.location.href = "/dashboard-demo";
      return;
    }

    loginResult.textContent = JSON.stringify(result, null, 2);
  } catch (error) {
    loginResult.textContent = error.message;
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const authMessage = localStorage.getItem("authRedirectMessage");
  if (authMessage) {
    loginResult.textContent = authMessage;
    localStorage.removeItem("authRedirectMessage");
  }
});
