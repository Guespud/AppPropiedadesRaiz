# Pruebas

Este proyecto aún no incluye un framework de pruebas. Recomendado: Vitest + React Testing Library.

Pasos rápidos:

1. npm i -D vitest @testing-library/react @testing-library/jest-dom jsdom
2. Agregar a vite.config.ts:

   export default defineConfig({
     plugins: [react(), tailwindcss()],
     test: { environment: 'jsdom', setupFiles: ['./vitest.setup.ts'], css: true },
   })

3. Crear vitest.setup.ts con: import '@testing-library/jest-dom/vitest'
4. Crear tests en src/tests o src/**/__tests__ y correr con npm test (configure el script).
