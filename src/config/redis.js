import { createClient } from "redis";
import dotenv from "dotenv";

dotenv.config();

console.log("ENV REDIS:", process.env.REDIS_URL);

const redisClient = createClient({
  url: process.env.REDIS_URL,
});

redisClient.on("connect", () => {
  console.log("Redis connecting...");
});

redisClient.on("ready", () => {
  console.log("Redis connected successfully");
});

redisClient.on("error", (err) => {
  console.error("Redis Error:", err);
});

export const connectRedis = async () => {
  if (!process.env.REDIS_URL) {
    throw new Error("REDIS_URL missing");
  }

  await redisClient.connect();
};

export default redisClient;