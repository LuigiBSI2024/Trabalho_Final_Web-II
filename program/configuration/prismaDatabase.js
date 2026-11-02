import dotenv from "dotenv";
import "dotenv/config";
import path from "path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../ORM/generated/prisma/client.ts";

dotenv.config( {path: path.resolve(process.cwd(), "secrets.env") } );

const isDevelopment = process.env.NODE_ENV !== "production";
const isATest = process.env.TESTING !== "NO";

if(isATest) {
  dotenv.config( {path: path.resolve(process.cwd(), "tests.env") } );
}

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
  log: isDevelopment ? ["query", "warn", "error"] : ["warn", "error"],
});

export default prisma;
