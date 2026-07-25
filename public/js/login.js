const loginForm = document.getElementById("loginForm");
const loginResult = document.getElementById("loginResult");
const fillProviderBtn = document.getElementById("fillProviderBtn");
const fillCustomerBtn = document.getElementById("fillCustomerBtn");

if (fillProviderBtn) {
  fillProviderBtn.addEventListener("click", () => {
    document.getElementById("email").value = "provider@example.com";
    document.getElementById("password").value = "123456";
  });
}

if (fillCustomerBtn) {
  fillCustomerBtn.addEventListener("click", () => {
    document.getElementById("email").value = "customer@example.com";
    document.getElementById("password").value = "123456";
  });
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const result = await response.json();

    if (result?.data?.auth?.accessToken) {
      localStorage.setItem("accessToken", result.data.auth.accessToken);
      localStorage.setItem(
        "currentUser",
        JSON.stringify(result?.data?.auth?.user || null),
      );
      localStorage.setItem("currentRole", result?.data?.auth?.user?.role || "");
    }

    loginResult.textContent = JSON.stringify(result, null, 2);
  } catch (error) {
    loginResult.textContent = error.message;
  }
});
