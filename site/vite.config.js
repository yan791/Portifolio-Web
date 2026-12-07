import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Endereço público do esboço (GitHub Pages). Trocar quando o domínio próprio existir:
// as prévias de link no WhatsApp exigem og:image e og:url com endereço completo.
const ENDERECO_PUBLICO = 'https://yan791.github.io/Portifolio-Web/'

const linksAbsolutos = {
  name: 'links-absolutos',
  transformIndexHtml: {
    order: 'post',
    handler: (html) =>
      html
        .replace('content="og.jpg"', `content="${ENDERECO_PUBLICO}og.jpg"`)
        .replace('</head>', `  <meta property="og:url" content="${ENDERECO_PUBLICO}" />\n  </head>`),
  },
}

export default defineConfig({
  // caminhos relativos: o build funciona em subpasta (GitHub Pages) e no domínio próprio
  base: './',
  plugins: [react(), linksAbsolutos],
  // o OneDrive transforma node_modules em atalhos de nuvem; sem isto o build perde os imports
  resolve: { preserveSymlinks: true },
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  server: { host: '127.0.0.1' },
})
