# MediaStore – Gestión de Archivos

Aplicación web hecha con **Next.js** y **TypeScript** para gestionar archivos multimedia. Desde la página principal se puede subir archivos, verlos, descargarlos y eliminarlos.

## Funcionalidades

- **Subir** uno o varios archivos a la vez desde un formulario.
- **Listar** los archivos guardados (los más nuevos primero) con su nombre, tipo, tamaño y fecha.
- **Previsualizar** imágenes, videos y audios directamente en la tarjeta del archivo.
- **Descargar** o abrir el archivo en una pestaña nueva.
- **Eliminar** archivos que ya no se necesitan.
- **Validaciones**: solo se aceptan imágenes (`jpg`, `jpeg`, `png`, `gif`, `webp`), video (`mp4`, `webm`), audio (`mp3`, `wav`), `pdf` y `txt`, con un máximo de **10 MB** por archivo.
- **Subida segura**: se revisa el contenido real (magic bytes), se escanea con ClamAV y un escáner local, el archivo se guarda con nombre aleatorio fuera del proyecto (ver la sección _Seguridad de la subida_).

## Tecnologías

| Herramienta          | Para qué se usa                               |
| -------------------- | --------------------------------------------- |
| Next.js (App Router) | Páginas, Server Actions y la ruta de descarga |
| React + TypeScript   | Interfaz y tipado del código                  |
| Tailwind CSS         | Estilos                                       |
| ESLint + Prettier    | Revisión y formato del código                 |
| Husky + lint-staged  | Revisión automática antes de cada commit      |

## Estructura del proyecto

```text
media_store/
├── app/
│   ├── actions.ts              # Server Actions: subir y eliminar archivos
│   ├── api/files/[id]/route.ts # Ruta que entrega el archivo (ver / descargar)
│   ├── components/
│   │   ├── upload-form.tsx     # Formulario de subida (componente de cliente)
│   │   ├── file-list.tsx       # Lista de archivos (componente de servidor)
│   │   ├── file-card.tsx       # Tarjeta de un archivo
│   │   ├── file-preview.tsx    # Vista previa según la categoría
│   │   └── file-actions.tsx    # Botones ver, descargar y eliminar
│   ├── layout.tsx
│   └── page.tsx                # Página principal
├── lib/
│   ├── format.ts               # Formato del tamaño (B, KB, MB)
│   └── files/
│       ├── types.ts            # Tipos e interfaces
│       ├── file-types.ts       # Tipos de archivo permitidos
│       ├── file-id.ts          # Crear y validar el id de cada archivo
│       ├── validation.ts       # Reglas de validación
│       ├── upload-service.ts   # Caso de uso: subir archivos
│       ├── local-file-storage.ts # Guardar, listar, abrir y borrar en disco
│       └── index.ts            # Une las piezas (inyección de dependencias)
├── tests/                      # Pruebas con node:test
├── storage/                    # Aquí se guardan los archivos subidos (no se sube a git)
├── .husky/pre-commit           # Hook que corre lint-staged antes de cada commit
├── lint-staged.config.mjs      # Tareas que se ejecutan antes del commit
├── eslint.config.mjs           # Reglas de ESLint
└── .prettierrc.json            # Reglas de formato de Prettier
```

## Cómo funciona

1. El usuario elige archivos en el formulario (`upload-form.tsx`) y los envía a la Server Action `uploadFiles`.
2. `uploadFiles` revisa que cada archivo tenga un tipo permitido y no pase de 10 MB. Si alguno falla, no se guarda ninguno.
3. `LocalFileStorage` (`lib/files/local-file-storage.ts`) guarda cada archivo en la carpeta `storage/` con un nombre único (`<uuid>__<nombre>`), para que dos archivos con el mismo nombre no se pisen.
4. La página lee la carpeta en cada visita (`file-list.tsx`) y muestra las tarjetas.
5. Para ver o descargar, el navegador pide `/api/files/<id>`; la ruta valida el id (para evitar rutas peligrosas como `../`) y devuelve el archivo. Con `?download=1` se descarga en vez de abrirse.
6. Para eliminar, la Server Action `deleteFile` borra el archivo y refresca la página.

## Cómo ejecutarlo

Requisitos: Node.js 20 o superior (22.18 o superior para correr las pruebas).

```bash
npm install
npm run dev
```

Luego abre [http://localhost:3000](http://localhost:3000).

## Scripts disponibles

| Comando                | Qué hace                                         |
| ---------------------- | ------------------------------------------------ |
| `npm run dev`          | Inicia el servidor de desarrollo                 |
| `npm run build`        | Crea la versión de producción                    |
| `npm run start`        | Inicia la versión de producción                  |
| `npm run lint`         | Revisa el código con ESLint                      |
| `npm run lint:fix`     | Revisa y arregla lo que ESLint pueda arreglar    |
| `npm run format`       | Da formato a todo el proyecto con Prettier       |
| `npm run format:check` | Revisa si el formato está bien, sin cambiar nada |
| `npm run typecheck`    | Revisa los tipos de TypeScript                   |
| `npm test`             | Corre las pruebas                                |

## Revisión automática antes de cada commit

El proyecto usa **Husky** y **lint-staged**. Cuando se hace `git commit`, solo sobre los archivos que están en el stage se ejecuta:

1. `tsc --noEmit`: revisa los tipos de TypeScript.
2. `eslint --fix --max-warnings=0`: arregla lo que pueda y falla si queda algún error o aviso.
3. `prettier --write`: deja el formato ordenado.

Si algo falla, el commit se cancela y se muestran los errores. Las reglas propias de ESLint son: no dejar variables sin usar, no usar `any`, usar `===` en vez de `==`, usar `const` cuando se pueda y evitar `console.log`.

## Notas

- Los archivos se guardan en el disco local (carpeta `storage/`), por lo que la app está pensada para ejecutarse en una computadora o servidor propio. Para desplegarla en un servicio sin disco persistente haría falta crear otra clase con las mismas interfaces (por ejemplo, para la nube) y cambiarla en `lib/files/index.ts`.
- Esta aplicación no tiene inicio de sesión: cualquier persona que abra la página puede ver y borrar los archivos.

## Si aparece un error 502 Bad Gateway

El 502 lo devuelve el proxy (por ejemplo Nginx) cuando no logra hablar con la app. Para practicarlo hay un proxy sencillo en `ops/proxy.mjs`.

1. Revisa que la app esté corriendo y responda: `curl http://localhost:3000/api/health` (debe dar `{"status":"ok"}`).
2. Revisa a qué puerto apunta el proxy (`UPSTREAM_PORT`) y que sea el mismo en el que corre la app.
3. Corre `./ops/check-health.sh` para ver rápido si falla la app o el proxy.
4. Si la app está caída, vuelve a levantarla con `npm run dev` (o `npm run start` en producción).

## Seguridad de la subida

Cada archivo pasa por estas capas antes de guardarse (si falla una, no se guarda ninguno):

1. **Tamaño**: no vacío y máximo 10 MB.
2. **Extensión permitida** (lista blanca).
3. **Magic bytes** (`lib/files/content-type.ts`): el contenido real tiene que coincidir con la extensión. Un `.php` renombrado a `.png` se rechaza.
4. **Antivirus**: ClamAV (`ClamAvScanner`, protocolo INSTREAM de clamd) y un escáner local de firmas (`LocalSignatureScanner`: EICAR, ejecutables, PHP/`<script>`, PDF con JavaScript). Si ClamAV está configurado y no responde, el archivo se rechaza.
5. **Nombre aleatorio**: en disco queda `<uuid>.<ext>` (la extensión sale del contenido detectado) y el nombre original va en `<uuid>.json`.
6. **Fuera del webroot**: se guardan en la carpeta `storage/` del proyecto, que está fuera de `public` (cambiable con `UPLOAD_DIR`), con permisos `0600`, y se sirven solo por `/api/files/<id>` con `nosniff` y CSP `sandbox`.

Configurar ClamAV (macOS):

```bash
brew install clamav
# copiar los .conf.sample a .conf, quitar "Example" y agregar "TCPSocket 3310" y "TCPAddr 127.0.0.1" en clamd.conf
freshclam
```

Con `npm run dev` (`ops/dev.mjs`) el antivirus arranca solo junto con el proyecto y se apaga cuando lo detienes (`npm run dev:solo` corre solo Next, sin antivirus).

En `.env.local`: `CLAMAV_HOST=127.0.0.1` y `CLAMAV_PORT=3310`. Sin `CLAMAV_HOST` solo funciona el escáner local, que es una alternativa más débil.
