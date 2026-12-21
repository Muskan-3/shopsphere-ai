import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

// Always load Backend/.env, whichever folder the command is run from.
// On Vercel the file does not exist and the project's variables are used.
dotenv.config({
    path: fileURLToPath(new URL("../.env", import.meta.url)),
    quiet: true
});
