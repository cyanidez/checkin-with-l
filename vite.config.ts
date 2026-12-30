import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // วางไว้ใน subfolder เช่น GitHub Pages ได้เลย
  plugins: [react(), tailwindcss()],
});
