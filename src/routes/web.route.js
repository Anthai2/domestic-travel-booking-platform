import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  res.render("home", {
    title: "Domestic Travel Booking Platform",
  });
});

router.get("/login-demo", (req, res) => {
  res.render("login", {
    title: "Login Demo",
  });
});

router.get("/upload-demo", (req, res) => {
  res.render("upload", {
    title: "Upload Demo",
  });
});

router.get("/profile-demo", (req, res) => {
  res.render("profile", {
    title: "Profile Demo",
  });
});

router.get("/accommodations-demo", (req, res) => {
  res.render("accommodations", {
    title: "Accommodations Demo",
  });
});

export default router;
