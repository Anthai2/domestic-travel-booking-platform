(() => {
  if (typeof io === "undefined") {
    console.warn("Socket.IO client script is not loaded.");
    return;
  }

  const socket = io(window.location.origin, {
    transports: ["websocket", "polling"],
  });

  const emitUiRealtimeEvent = (eventName, payload) => {
    window.dispatchEvent(
      new CustomEvent(eventName, {
        detail: payload,
      }),
    );
  };

  socket.on("connect", () => {
    console.log("Socket connected:", socket.id);

    try {
      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null",
      );
      const currentRole = localStorage.getItem("currentRole");

      if (currentUser?._id) {
        socket.emit("join:user", currentUser._id);
      }

      if (currentRole) {
        socket.emit("join:role", currentRole);
      }
    } catch (error) {
      console.error("Socket join room setup failed:", error.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected");
  });

  socket.on("booking:new", (payload) => {
    emitUiRealtimeEvent("realtime:booking:new", payload);
  });

  socket.on("booking:cancelled", (payload) => {
    emitUiRealtimeEvent("realtime:booking:cancelled", payload);
  });

  socket.on("booking:updated", (payload) => {
    emitUiRealtimeEvent("realtime:booking:updated", payload);
  });

  socket.on("attraction-booking:new", (payload) => {
    emitUiRealtimeEvent("realtime:attraction-booking:new", payload);
  });

  socket.on("attraction-booking:cancelled", (payload) => {
    emitUiRealtimeEvent("realtime:attraction-booking:cancelled", payload);
  });

  socket.on("attraction-booking:updated", (payload) => {
    emitUiRealtimeEvent("realtime:attraction-booking:updated", payload);
  });

  window.travelSocket = socket;
})();
