const registerRealtimeHandlers = (io) => {
  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on("join:user", (userId) => {
      if (!userId) return;
      socket.join(`user:${userId}`);
    });

    socket.on("join:role", (role) => {
      if (!role) return;
      socket.join(`role:${role}`);
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};

export default registerRealtimeHandlers;
