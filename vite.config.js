import { defineConfig } from 'vite'

export default defineConfig({
    server: {
        allowedHosts: [
            'localhost',
            '5173',
            'a1f6-213-230-93-42.ngrok-free.app'
        ],
    }
})
