import { defineConfig } from 'vite'

export default defineConfig({
    server: {
        allowedHosts: [
            'localhost',
            '5173',
            'tobie-forgettable-daryl.ngrok-free.dev'
        ],
    }
})
