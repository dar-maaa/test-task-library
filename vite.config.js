import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        // The assignment asks for index.html, app.js and an assets folder
        entryFileNames: 'app.js',
        chunkFileNames: 'app.js',
        assetFileNames: (assetInfo) => {
          const name = assetInfo.name ?? '';

          if (name.endsWith('.css')) {
            return 'assets/style[extname]';
          }

          if (/\.(svg|png|jpe?g|gif|webp|ico)$/i.test(name)) {
            return 'assets/icons/[name][extname]';
          }

          return 'assets/[name][extname]';
        },
      },
    },
  },
});
