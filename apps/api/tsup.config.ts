import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node22',
  sourcemap: true,
  clean: true,
  // Le paquet partagé est publié en TypeScript source : on l'embarque dans le bundle.
  noExternal: ['@proxiwatch/shared'],
});
