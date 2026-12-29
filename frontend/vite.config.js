import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');

    return {
        plugins: [react()],
        server: {
            port: 5173,
            // In development the browser calls /api on the Vite server, which forwards it to Express.
            proxy: {
                '/api': env.VITE_PROXY_TARGET || 'http://localhost:5000',
            },
        },
        test: {
            environment: 'jsdom',
            globals: true,
            setupFiles: './src/test/setup.js',
        },
    };
});
