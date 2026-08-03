import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  res.redirect("/login-demo");
});

router.get("/dashboard-demo", (req, res) => {
  res.render("dashboard", {
    title: "Dashboard",
    layout: "dashboard",
  });
});

router.get("/register-demo", (req, res) => {
  res.render("register", {
    title: "Create New Account",
    layout: "auth",
  });
});

router.get("/login-demo", (req, res) => {
  res.render("login", {
    title: "Login Demo",
    layout: "auth",
  });
});

router.get("/upload-demo", (req, res) => {
  res.render("upload", {
    title: "Upload Center",
    layout: "dashboard",
  });
});

router.get("/profile-demo", (req, res) => {
  res.render("profile", {
    title: "Profile Center",
    layout: "dashboard",
  });
});

router.get("/accommodations-demo", (req, res) => {
  res.render("accommodation", {
    title: "Accommodation Management",
    layout: "dashboard",
  });
});

router.get("/room-types-demo", (req, res) => {
  res.render("room-types", {
    title: "Room Type Management",
    layout: "dashboard",
  });
});

router.get("/bookings-demo", (req, res) => {
  res.render("create-booking", {
    title: "Create Room Booking",
    layout: "dashboard",
  });
});

router.get("/list-bookings-demo", (req, res) => {
  res.render("list-bookings", {
    title: "Manage Room Bookings",
    layout: "dashboard",
  });
});

router.get("/my-bookings-demo", (req, res) => {
  res.render("my-bookings", {
    title: "My Bookings",
    layout: "dashboard",
  });
});

router.get("/attractions-demo", (req, res) => {
  res.render("attractions", {
    title: "Attraction Management",
    layout: "dashboard",
  });
});

router.get("/attraction-bookings-demo", (req, res) => {
  res.render("attraction-bookings", {
    title: "Attraction Booking Management",
    layout: "dashboard",
  });
});

router.get("/reviews-demo", (req, res) => {
  res.render("reviews", {
    title: "Reviews & Rating Center",
    layout: "dashboard",
  });
});

export default router;
