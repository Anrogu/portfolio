import { defineConfig } from 'vite';

export default defineConfig({
    // Rutas relativas: funciona en la raíz del dominio o en un subdirectorio
    // (por ejemplo, GitHub Pages en /portfolio/).
    base: './',
    server: {
        port: 5173
    },
    build: {
        target: 'es2020'
    }
});
