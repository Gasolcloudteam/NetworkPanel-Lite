import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import importToCDN from 'vite-plugin-cdn-import'
import legacyPlugin from '@vitejs/plugin-legacy'

export default defineConfig({
  plugins: [
    vue(),
    importToCDN({
      prodUrl: 'https://cdnjs.xingchencloud.top/ajax/libs/{name}/{version}/{path}',
      modules: [
        {
          name: "echarts",
          var: "echarts",
          path: "echarts.min.js",
        },
        {
          name: 'vue',
          var: 'Vue',
          path: `vue.runtime.global.prod.min.js`,
        },
        {
          name: 'element-plus',
          var: 'ElementPlus',
          path: `index.full.min.js`,
          css: 'index.min.css'
        },
      ],
    }),
    legacyPlugin({
      targets: ['chrome 52'],
      additionalLegacyPolyfills: ['regenerator-runtime/runtime']
    })
  ],
  build: {
    assetsInlineLimit: 8 * 1024,
  },
  server: {
    open: true,
    port: 3005,
    host: '0.0.0.0'
  },
  base: './'
})
