import {cloudflare} from '@cloudflare/vite-plugin'
import vinext from 'vinext'
import {defineConfig} from 'vite'

export default defineConfig(({command}) => ({
  // Numéro de version : voir lib/build.ts.
  define: {__BUILD__: JSON.stringify(command === 'build' ? Date.now().toString(36) : '')},
  plugins: [vinext(), cloudflare({viteEnvironment: {name: 'rsc', childEnvironments: ['ssr']}, inspectorPort: false})]
}))
