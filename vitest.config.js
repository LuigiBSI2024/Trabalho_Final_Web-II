import { defineConfig } from "vitest/config";
import dotenv from "dotenv";

dotenv.config( {path: "./tests.env" } );
export default defineConfig(
    {
        test: {
            include: ["program/tests/*.js"],
            testTimeout: 30000,
            // Os arquivos compartilham o mesmo banco, então rodam um de cada vez.
            fileParallelism: false,
            setupFiles: ["./program/tests/configuration/setup.js"]
        }
    }
);