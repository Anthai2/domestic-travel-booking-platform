const uploadForm = document.getElementById("uploadForm");
const uploadResult = document.getElementById("uploadResult");
const preview = document.getElementById("preview");
const copyUploadPathBtn = document.getElementById("copyUploadPathBtn");
const saveUploadPathBtn = document.getElementById("saveUploadPathBtn");
let latestPath = "";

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

if (copyUploadPathBtn) {
  copyUploadPathBtn.addEventListener("click", async () => {
    if (!latestPath) {
      uploadResult.textContent = "No uploaded image path available yet.";
      return;
    }

    await navigator.clipboard.writeText(latestPath);
    uploadResult.textContent = `Copied path: ${latestPath}`;
  });
}

if (saveUploadPathBtn) {
  saveUploadPathBtn.addEventListener("click", () => {
    if (!latestPath) {
      uploadResult.textContent = "No uploaded image path available yet.";
      return;
    }

    localStorage.setItem("latestImagePath", latestPath);
    uploadResult.textContent = `Saved latest image path: ${latestPath}`;
  });
}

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

    const result = await parseResponse(response);
    uploadResult.textContent = JSON.stringify(result, null, 2);

    const path = result?.data?.file?.path;
    if (path) {
      latestPath = path;
      localStorage.setItem("avatarPath", path);
      localStorage.setItem("latestImagePath", path);
      preview.innerHTML = `<img src="${path}" alt="Uploaded image" />`;
    }
  } catch (error) {
    uploadResult.textContent = error.message;
  }
});
