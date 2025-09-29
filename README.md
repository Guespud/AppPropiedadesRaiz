# AppPropiedadesRaiz

Aplicación full‑stack para gestionar propiedades inmobiliarias. Incluye:
- Backend .NET (ASP.NET Core) con MongoDB.
- Frontend React + Vite.
- Infraestructura Docker para levantar todo con un solo comando.
- Servido de archivos estáticos (imágenes) desde el backend en la ruta pública `/images/...`.
- Swagger habilitado en todos los entornos.

## Índice
- Descripción general y stack
- Estructura del repositorio
- Puertos y servicios
- Inicio rápido con Docker
- Desarrollo local (sin Docker)
- Variables de entorno
- Imágenes y archivos estáticos
- Inicialización de Base de Datos (Mongo)
- Solución de problemas

## Descripción general y stack
- Backend: ASP.NET Core 9 + MongoDB Driver.
- Frontend: React 18 + Vite + Tailwind.
- Base de datos: MongoDB 6.
- Docker: orquesta Backend, Frontend y MongoDB.

## Estructura del repositorio
- `Backend/` — Código .NET (API)
- `Frontend/` — Aplicación web (React)
- `DB/init/` — Scripts de inicialización de Mongo (estructura vacía e índices)
- `uploads/` — Carpeta local (host) enlazada al contenedor para persistir imágenes
- `docker-compose.yml` — Orquestación de servicios

## Puertos y servicios (modo Docker)
- Frontend: http://localhost:7600
- Backend (API + imágenes): http://localhost:7500
- Swagger: http://localhost:7500/swagger
- MongoDB: mongodb://localhost:7700 (DB: CleanArchitectureDb)

## Inicio rápido con Docker
Requisitos:
- Docker y Docker Compose.

Levantar todo:
```
docker compose build
docker compose up -d
```

Detener:
```
docker compose down
```

Eliminar datos de Mongo y archivos subidos (volúmenes):
```
docker compose down -v
```

## Desarrollo local (sin Docker)
Requisitos:
- .NET SDK 9.0+
- Node.js 20+
- MongoDB 6+ (local o en contenedor)

1) Base de datos MongoDB
- Opción A: Local (instalado en tu máquina):
  - Asegúrate de tener MongoDB corriendo en `mongodb://localhost:27017`.
  - Ejecuta los scripts de `DB/init` si quieres crear estructura automáticamente levantando un contenedor temporal:
    ```
    docker run --rm -p 27017:27017 \
      -e MONGO_INITDB_DATABASE=CleanArchitectureDb \
      -v $(pwd)/DB/init:/docker-entrypoint-initdb.d:ro \
      mongo:6.0
    ```
- Opción B: En Docker (recomendado para local):
    ```
    docker run -d --name local-mongo -p 27017:27017 \
      -e MONGO_INITDB_DATABASE=CleanArchitectureDb \
      -v $(pwd)/DB/init:/docker-entrypoint-initdb.d:ro \
      mongo:6.0
    ```

2) Backend (.NET)
- Variables sugeridas para local (puedes exportarlas o usar `dotnet run` con `--`):
  - `ASPNETCORE_URLS=http://localhost:5000`
  - `MongoSettings__ConnectionString=mongodb://localhost:27017`
  - `MongoSettings__Database=CleanArchitectureDb`
  - `MongoSettings__PropertiesCollection=Properties`
  - `UrlImage=http://localhost:5000` (base absoluta para construir URLs de imágenes)
- Ejecutar:
  ```
  dotnet run --project Backend/api/src/Api/Api.csproj
  ```
- Endpoints:
  - API: http://localhost:5000/api
  - Swagger: http://localhost:5000/swagger
  - Imágenes: http://localhost:5000/images/<archivo>

3) Frontend (React + Vite)
- Crear `.env.local` en `Frontend/` con:
  ```
  VITE_API_BASE_URL=http://localhost:5000/api
  VITE_API_IMAGE=http://localhost:5000
  ```
- Instalar dependencias y ejecutar dev server:
  ```
  cd Frontend
  npm install
  npm run dev
  ```
- Acceso (por defecto Vite): http://localhost:5173

## Variables de entorno
- Backend
  - `MongoSettings__ConnectionString` (Docker: `mongodb://mongo:27017`, Local: `mongodb://localhost:27017`)
  - `MongoSettings__Database` (por defecto: `CleanArchitectureDb`)
  - `MongoSettings__PropertiesCollection` (por defecto: `Properties`)
  - `UrlImage` (Docker: `http://localhost:7500`, Local: `http://localhost:5000`)
- Frontend (en build o `.env.local`):
  - `VITE_API_BASE_URL` (Docker: `http://localhost:7500/api`, Local: `http://localhost:5000/api`)
  - `VITE_API_IMAGE` (Docker: `http://localhost:7500`, Local: `http://localhost:5000`)

### Control de versiones de configuración (.env / .NET)
- Este proyecto incluye en el repositorio los archivos de configuración necesarios para que "suba y cargue" sin pasos extra:
  - Se versiona `Frontend/.env` con URLs base por defecto.
  - Los archivos `appsettings.json` del Backend están versionados como parte del código.
- Archivos locales y sensibles siguen ignorados por `.gitignore` (p. ej., `*.local`, `Frontend/.env.local`).
- Si necesita ajustar endpoints por entorno, modifique el compose o los args de build en `docker-compose.yml` (`VITE_API_BASE_URL`, `VITE_API_IMAGE`) y las variables de Backend en la sección `environment`.

## Imágenes y archivos estáticos
- El backend sirve archivos estáticos desde `wwwroot/images` en la ruta pública `/images`.
- En Docker, las imágenes persisten con el volumen bind del compose:
  - Host: `./uploads` → Contenedor: `/app/wwwroot/images`
  - URL pública: `http://localhost:7500/images/<archivo>`
- En local, asegúrate de que exista `Backend/api/src/Api/wwwroot/images` o que la app tenga permisos para crearla; las URLs serán `http://localhost:5000/images/<archivo>`.

## Inicialización de Base de Datos (Mongo)
- Al iniciar Mongo en Docker (con `docker-compose.yml`), se ejecutan los scripts de `DB/init`:
  - `00-init.js`: crea la base `CleanArchitectureDb`, la colección `Properties` e índices básicos.
  - `01-seed.js`: deshabilitado por defecto (no inserta datos); contiene un ejemplo comentado.
- Para reiniciar desde cero (Docker):
  ```
  docker compose down -v
  docker compose build
  docker compose up -d
  ```

## Solución de problemas
- Puertos en uso: ya usamos puertos altos (7500, 7600, 7700). Puedes dejar que Docker asigne un puerto aleatorio usando `"0:PUERTO_INTERNO"` en `ports` y consultar con `docker compose ps`.
- Caché del builder: si ves referencias a imágenes no deseadas, limpia y reconstruye:
  ```
  docker builder prune -af
  docker compose build --no-cache
  ```
- Imágenes no visibles: valida que el volumen `./uploads` tenga archivos y que `UrlImage`/`VITE_API_IMAGE` apunten al host/puerto correctos.
- CORS/Proxy: el backend está configurado con CORS permisivo para desarrollo.