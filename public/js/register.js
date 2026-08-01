const registerForm = document.getElementById("registerForm");
const registerResult = document.getElementById("registerResult");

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
    registerResult.textContent = JSON.stringify(result, null, 2);
  } catch (error) {
    registerResult.textContent = error.message;
  }
});
