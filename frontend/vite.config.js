import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { cpSync, readdirSync } from 'node:fs'
import { relative, resolve } from 'node:path'

const root = import.meta.dirname

function findHtmlPages(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = resolve(directory, entry.name)

    if (entry.isDirectory()) {
      return entry.name === 'node_modules' || entry.name === 'dist'
        ? []
        : findHtmlPages(path)
    }

    return entry.isFile() && entry.name.endsWith('.html') ? [path] : []
  })
}

const htmlPages = Object.fromEntries(
  findHtmlPages(root).map(path => [
    relative(root, path).replace(/\\/g, '/').replace(/\.html$/, ''),
    path,
  ]),
)

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-classic-scripts',
      closeBundle() {
        cpSync(resolve(root, 'js'), resolve(root, 'dist/js'), {
          recursive: true,
        })
      },
    },
  ],
  build: {
    rollupOptions: {
      input: htmlPages,
    },
  },
})
