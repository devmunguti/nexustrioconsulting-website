import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

function escapeHtmlAttribute(value) {
  return value.replace(/[&"'<>]/g, (character) => ({
    '&': '&amp;',
    '"': '&quot;',
    "'": '&#39;',
    '<': '&lt;',
    '>': '&gt;',
  })[character])
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const verificationToken = env.VITE_GOOGLE_SITE_VERIFICATION?.trim()

  return {
    plugins: [
      react(),
      {
        name: 'google-search-console-verification',
        transformIndexHtml(html) {
          if (!verificationToken) return html
          const tag = `<meta name="google-site-verification" content="${escapeHtmlAttribute(verificationToken)}" />`
          return html.replace('</head>', `    ${tag}\n  </head>`)
        },
      },
    ],
  }
})
