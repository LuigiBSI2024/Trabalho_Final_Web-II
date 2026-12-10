import { defineConfig } from "vitest/config";
import dotenv from "dotenv";

dotenv.config( {path: "./tests.env" } );
export default defineConfig(
    {
        test: {
            include: ["program/tests/*.js"],
            testTimeout: 30000,
            env: process.env.DATABASE_URL
        }
    }
);