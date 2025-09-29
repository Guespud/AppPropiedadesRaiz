# Guía de desarrollo (Frontend / properties)

Esta guía resume detalles operativos y de desarrollo específicos de este proyecto React + TypeScript + Vite + TailwindCSS (v4) ubicado en `Frontend/properties`. Está pensada para desarrolladores experimentados: se omiten generalidades y se enfatiza lo particular del repo.

## 1. Build y configuración

- Requisitos de entorno
  - Node.js >= 18 (probado con Node v24.4.1). Vite 7 y TypeScript actual requieren versiones modernas de Node.
  - PNPM/NPM/Yarn: el proyecto incluye `package-lock.json`, por lo que se recomienda `npm ci` en CI y `npm install` en local.
- Instalación
  - Directorio de trabajo: `Frontend/properties`
  - Instalar dependencias: `npm install`
- Scripts disponibles (package.json)
  - `npm run dev`: levanta el servidor de desarrollo de Vite.
  - `npm run build`: compila TypeScript en modo proyecto (`tsc -b`) y construye con Vite.
  - `npm run preview`: sirve la build generada para verificación manual.
  - `npm run lint`: ejecuta ESLint sobre el árbol de fuentes. Nota: este repo no incluye configuración explícita de ESLint (flat config) — ver sección de estilo.
- Configuración relevante
  - Vite (`vite.config.ts`): usa `@vitejs/plugin-react` y `@tailwindcss/vite` (Tailwind v4). No hay configuración de proxy ni variables de entorno por defecto.
  - TypeScript: `tsconfig.json` referencia `tsconfig.app.json` (app) y `tsconfig.node.json` (config), con `moduleResolution: bundler` y `strict: true`.
  - Tailwind v4: no requiere tailwind.config por defecto; la hoja `src/index.css` importa Tailwind con `@import "tailwindcss";`.
- Variables de entorno (sugerencia)
  - Si el Frontend debe hablar con el Backend, defina `VITE_API_BASE_URL` en un `.env` local y consuma `import.meta.env.VITE_API_BASE_URL`. Ejemplo de `.env.local`:
    - `VITE_API_BASE_URL=http://localhost:5005` (ajuste según su API). No hay referencias actuales en código; esto es la convención recomendada para futuras integraciones.

## 2. Pruebas

Actualmente el proyecto no trae un framework de pruebas instalado (no hay `vitest`/`jest` en devDependencies). Opciones recomendadas:

- Opción A: Vitest + React Testing Library (recomendado para Vite)
  1) Instalar dependencias:
     - `npm i -D vitest @testing-library/react @testing-library/jest-dom jsdom`
  2) Añadir script en package.json:
     - `"test": "vitest"`, `"test:ui": "vitest --ui"`, `"test:watch": "vitest --watch"`.
  3) Configurar Vitest (si desea JSDOM y matchers):
     - En `vite.config.ts`, puede añadir:
       ```ts
       // import { defineConfig } from 'vite'
       // ...
       export default defineConfig({
         plugins: [react(), tailwindcss()],
         test: {
           environment: 'jsdom',
           setupFiles: ['./vitest.setup.ts'],
           css: true,
         },
       })
       ```
     - Crear `vitest.setup.ts`:
       ```ts
       import '@testing-library/jest-dom/vitest'
       ```
  4) Crear un test de ejemplo en `src/__tests__/App.test.tsx` (o similar) y ejecutar `npm test`.

- Opción B: Jest + React Testing Library
  - No es la opción preferida con Vite 7, pero es posible si ya existe infraestructura en la organización.

- Ejecución de una prueba simple (demostración realizada)
  - Para validar el proceso en este repo sin añadir dependencias, se ejecutó una prueba temporal sin framework:
    - Se creó el archivo `properties/simple_test.js` con un par de aserciones manuales y se corrió con `node properties/simple_test.js`.
    - Resultado: `[TEST_OK] Todas las aserciones pasaron`.
    - Luego se eliminó ese archivo para mantener el repositorio limpio (ver nota al final).
  - Este flujo demuestra cómo orquestar verificación rápida sin incorporar librerías de test; sin embargo, para pruebas reales se recomienda Vitest.

- Añadir y ejecutar nuevos tests (con Vitest)
  - Crear tests en `src/**/__tests__/**/*.test.ts[x]` o `src/**/*.test.ts[x]`.
  - Usar RTL para componentes y `@testing-library/jest-dom` para matchers.
  - Ejecutar:
    - `npm test` (una pasada)
    - `npm run test:watch` (modo watch)
    - `npm run test:ui` (UI de Vitest si la instaló)
  - Cobertura: `vitest --coverage` si agrega `@vitest/coverage-v8`.

## 3. Información adicional para desarrollo

- Estructura mínima actual
  - `src/main.tsx` monta el árbol React y ahora renderiza un botón con clases de Tailwind.
  - `src/index.css` importa Tailwind v4.
- Estilo y linting
  - `eslint` y plugins están en devDependencies, pero no hay `eslint.config.js` (flat config) ni `.eslintrc.*` en el repo. Si desea habilitar reglas con soporte de tipos:
    - Crear `eslint.config.js` con la configuración sugerida por el README del template (ya incluido en `properties/README.md`).
    - Apuntar `parserOptions.project` a `./tsconfig.node.json` y `./tsconfig.app.json`.
  - Formato: no hay Prettier configurado. Si la organización lo usa, agregarlo y alinear reglas con ESLint.
- Tailwind v4 con Vite
  - El plugin `@tailwindcss/vite` ya está activo. No se requiere config mientras se use lo básico. Para personalización avanzada, cree `tailwind.config.ts` (v4) y habilite el modo correspondiente.
- Debug
  - Vite aporta HMR y sourcemaps por defecto en `npm run dev`.
  - Para inspección de red/API, configure `VITE_API_BASE_URL` y use el panel de red del navegador. Si necesita proxy local, añádalo a `vite.config.ts` (`server.proxy`).
- CI/CD
  - Use `npm ci` para instalaciones reproducibles.
  - Pasos típicos: `npm ci && npm run lint && npm run build` en el directorio `properties`.

## 4. Notas finales

- Se validó una prueba mínima de ejemplo ejecutada con Node (sin dependencias de test) y se eliminó el archivo temporal creado, manteniendo el repositorio sin artefactos adicionales.
- Este documento debe mantenerse actualizado a medida que se añadan framework de pruebas (Vitest/Jest), reglas de lint, proxy de Vite y variables de entorno reales.
