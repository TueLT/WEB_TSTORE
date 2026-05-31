import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  css: {
    preprocessorOptions: {
      scss: {
        // Tắt cảnh báo @import deprecated của Dart Sass
        // @import vẫn hoạt động bình thường tới Dart Sass 3.0
        silenceDeprecations: ['import'],
      },
    },
  },
})
