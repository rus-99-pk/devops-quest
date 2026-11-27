import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' — относительные пути, поэтому сайт работает и на
// https://<user>.github.io/, и на https://<user>.github.io/<repo>/
export default defineConfig({
  plugins: [react()],
  base: './',
});
