const loginForm = document.getElementById("loginForm");
const loginResult = document.getElementById("loginResult");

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
    }

    loginResult.textContent = JSON.stringify(result, null, 2);
  } catch (error) {
    loginResult.textContent = error.message;
  }
});
