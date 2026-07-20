const uploadForm = document.getElementById("uploadForm");
const uploadResult = document.getElementById("uploadResult");
const preview = document.getElementById("preview");

uploadForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("accessToken");
  const fileInput = document.getElementById("file");

  if (!token) {
    uploadResult.textContent = "Please login first";
    return;
  }

  if (!fileInput.files.length) {
    uploadResult.textContent = "Please select a file";
    return;
  }

  const formData = new FormData();
  formData.append("file", fileInput.files[0]);

  try {
    const response = await fetch("/api/uploads/single", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const result = await response.json();
    uploadResult.textContent = JSON.stringify(result, null, 2);

    const path = result?.data?.file?.path;
    if (path) {
      localStorage.setItem("avatarPath", path);
      preview.innerHTML = `<img src="${path}" alt="Uploaded image" />`;
    }
  } catch (error) {
    uploadResult.textContent = error.message;
  }
});
