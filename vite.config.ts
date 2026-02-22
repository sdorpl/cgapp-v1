import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        watch: {
            ignored: ['**/src/data/db.json']
        }
    }
})
// Force restart śro, 18 lut 2026, 21:35:19 CET
