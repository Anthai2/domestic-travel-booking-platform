const loginForm = document.getElementById("loginForm");
const loginResult = document.getElementById("loginResult");
const fillProviderBtn = document.getElementById("fillProviderBtn");
const fillCustomerBtn = document.getElementById("fillCustomerBtn");

if (fillProviderBtn) {
  fillProviderBtn.addEventListener("click", () => {
    document.getElementById("username").value = "provider123";
    document.getElementById("password").value = "123456";
  });
}

if (fillCustomerBtn) {
  fillCustomerBtn.addEventListener("click", () => {
    document.getElementById("username").value = "customer123";
    document.getElementById("password").value = "123456";
  });
}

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

      if (role === "admin" || role === "provider") {
        window.location.href = "/accommodations-demo";
        return;
      }

      if (role === "customer") {
        window.location.href = "/bookings-demo";
        return;
      }

      window.location.href = "/";
      return;
    }

    loginResult.textContent = JSON.stringify(result, null, 2);
  } catch (error) {
    loginResult.textContent = error.message;
  }
});
