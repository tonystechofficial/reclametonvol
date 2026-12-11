import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const page = (name: string) => fileURLToPath(new URL(name, import.meta.url));

export default defineConfig({
  build: {
    rolldownOptions: {
      input: {
        main: page("index.html"),
        legal: page("mentions-legales.html"),
        privacy: page("confidentialite.html"),
      },
    },
  },
});
