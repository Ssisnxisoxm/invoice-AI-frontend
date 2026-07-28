import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import settings from './src/setting'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // 生产环境用 /api，开发环境用 settings.host
  const apiHost = mode === 'production' ? '/api' : settings.host

  return {
    plugins: [
      vue(),
      vueDevTools(),
      // 🔥 自定义插件：替换打包后的 host
      {
        name: 'replace-host',
        enforce: 'post',
        generateBundle(options, bundle) {
          for (const key in bundle) {
            if (key.endsWith('.js')) {
              const chunk = bundle[key]
              if (chunk.type === 'chunk') {
                // 替换所有出现的地方
                chunk.code = chunk.code.replace(
                    /http:\/\/192\.168\.1\.20:8080/g,
                    '/api'
                )
              }
            }
          }
        }
      }
    ],
    server: {
      host: '0.0.0.0',
      port: settings.port || 5173,
      proxy: {
        '/api': {
          target: 'http://localhost:8080',
          changeOrigin: true
        }
      }
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})