const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const userRoutes = require("./routes/userRoutes");
const messageRoute = require("./routes/messagesRoute");
const socket = require("socket.io");
const { requireSocketAuth } = require("./middleware/auth");

const app = express();
require("dotenv").config();

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Copy .env.example to .env and set it.");
  process.exit(1);
}

app.use(cors());
app.use(express.json());

app.use("/api/auth", userRoutes);
app.use("/api/messages", messageRoute);

mongoose.connect(process.env.MONGO_URL)
  .then(() => {
    console.log("DB connected");
  }).catch((err) => {
    console.log(err);
  });

const server = app.listen(process.env.PORT, () => {
  console.log(`Server is connected on PORT ${process.env.PORT}`);
});

const io = socket(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  },
});
io.use(requireSocketAuth);

// Each user joins a room named after their own id, so a message reaches every tab they have open.
io.on("connection", (socket) => {
  socket.join(socket.userId);
  socket.on("send-msg", (data) => {
    socket.to(data.to).emit("msg-receive", {
      from: socket.userId,
      message: data.message,
    });
  });
});
