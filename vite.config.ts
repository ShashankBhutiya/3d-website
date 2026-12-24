import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { registrationApi } from "./server/registrationPlugin";
import { seo } from "./server/seoPlugin";
import { skyApi } from "./server/skyPlugin";

export default defineConfig({
  plugins: [react(), registrationApi(), skyApi(), seo()],
  server: { port: 5173 },
  preview: { port: 4173 },
  build: {
    target: "es2022",
    // three + R3F + postprocessing form one long-cached 3D runtime chunk
    // shared by both versions; each version's own code stays in its route chunk.
    chunkSizeWarningLimit: 1300,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "vendor-3d", test: /node_modules[\\/](three|three-stdlib|@react-three|postprocessing|maath|camera-controls|troika)/ },
            { name: "vendor-gsap", test: /node_modules[\\/](gsap|@gsap)/ },
            { name: "vendor-react", test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
});
