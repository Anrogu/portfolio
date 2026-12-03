/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,css}'],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['"Plus Jakarta Sans Variable"', 'sans-serif'],
                mono: ['"JetBrains Mono Variable"', 'monospace']
            },
            colors: {
                cream: '#f5efe6',
                night: '#121324',
                accent: '#e07a5f',        // decorativo (fondos suaves, bordes)
                accentStrong: '#b94f36'   // fondos con texto blanco (contraste >= 4.5:1)
            }
        }
    }
};
