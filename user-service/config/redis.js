
import { createClient } from "redis";
import config from "./index.js";
import logger from "./logger.js";

class RedisClient {
  static instance = null;
  static isConnected = false;

  static getInstance() {
    if (!RedisClient.instance) {
      RedisClient.instance = createClient({
        url: config.REDIS_URL,

        socket: {
          reconnectStrategy: (retries) => {
            const delay = Math.min(retries * 50, 2000);
            return delay;
          }
        }
      });

      RedisClient.setupEventListeners();
    }

    return RedisClient.instance;
  }

  static setupEventListeners() {
    const client = RedisClient.instance;

    client.on("connect", () => {
      logger.info("Redis connecting...");
    });

    client.on("ready", () => {
      RedisClient.isConnected = true;
      logger.info("Redis connected successfully");
    });

    client.on("error", (error) => {
      logger.error("Redis error", {
        message: error.message
      });
    });

    client.on("end", () => {
      RedisClient.isConnected = false;
      logger.warn("Redis connection closed");
    });

    client.on("reconnecting", () => {
      logger.warn("Redis reconnecting...");
    });
  }

  static async connect() {
    const client = RedisClient.getInstance();

    if (!client.isOpen) {
      await client.connect();
    }

    return client;
  }

  static async disconnect() {
    if (RedisClient.instance?.isOpen) {
      await RedisClient.instance.quit();
      RedisClient.isConnected = false;
      logger.info("Redis disconnected");
    }
  }
}

export default RedisClient;
