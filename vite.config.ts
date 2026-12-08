import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Relative asset paths work both on github.io/repository-name/ and custom domains.
  base: "./",
  plugins: [react()],
});
