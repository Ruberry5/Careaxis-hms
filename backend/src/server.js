import { app } from "./app.js";
import { env } from "./config/env.js";

process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION:", err);
});

process.on("unhandledRejection", (reason) => {
  console.error("UNHANDLED REJECTION:", reason);
});

const server = app.listen(env.port, () => {
  console.log(`HMS backend running on port ${env.port}`);
});

server.on("error", (err) => {
  console.error("SERVER ERROR:", err);
});
