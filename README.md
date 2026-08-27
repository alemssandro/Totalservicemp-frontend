# Frontend real — Sistema de Planilla TOTAL SERVICE M&P

Esta es la versión del panel conectada a tu **backend real** (API + base de
datos), en vez del prototipo que guardaba todo en el navegador.

⚠️ **Importante**: esta versión ya NO funciona como artifact dentro de
Claude.ai — los artifacts bloquean las llamadas a servidores externos por
seguridad. Este es un proyecto independiente que corres en tu computadora
(o publicas en internet) como cualquier página web real.

---

## 1. Requisitos

- Node.js 18 o superior (para correr Vite; el backend necesita 22.5+, ver su propio README).
- Tener el backend corriendo primero (ver `backend-planilla/README.md`).

## 2. Instalación

```bash
npm install
```

Esto sí necesita internet — descarga React, Vite y los íconos (`lucide-react`).

## 3. Configurar la URL de tu backend

Copia `.env.example` como `.env` y ajusta la URL:

```
VITE_API_URL=http://localhost:3001
```

Si ya subiste el backend a Render/Railway, usa esa URL en vez de localhost, por ejemplo:

```
VITE_API_URL=https://tu-app.onrender.com
```

## 4. Correrlo en tu computadora

```bash
npm run dev
```

Abre `http://localhost:5173` en tu navegador. Inicia sesión con el usuario y
contraseña que configuraste en el backend (por defecto: `admin` / lo que
hayas puesto en `SEED_ADMIN_PASSWORD`).

## 5. Publicarlo en internet

Cuando quieras que cualquiera pueda entrar desde su celular:

```bash
npm run build
```

Esto genera una carpeta `dist/` con la página lista. Puedes subirla gratis a:

- **Vercel** (recomendado, muy simple): conecta tu repositorio de GitHub y detecta Vite automáticamente.
- **Netlify**: arrastra la carpeta `dist/` directamente en netlify.com/drop.

En ambos casos, recuerda configurar la variable de entorno `VITE_API_URL`
en el panel del hosting, apuntando a tu backend ya publicado (no a
`localhost`, que solo existe en tu computadora).

## 6. Qué cambió respecto al prototipo original

| Antes (prototipo) | Ahora (real) |
|---|---|
| Datos en `window.storage` (navegador) | Base de datos SQLite real en el servidor |
| Login decorativo (cualquier clave entra) | Login real contra el backend, con contraseña encriptada |
| "Eliminar" borraba para siempre | Borrado suave — se conserva el historial de pagos |
| Sin historial | Pantalla de Reporte ahora muestra el historial real de cálculos |
| Todo en un solo dispositivo | Cualquier dispositivo con el link puede entrar (una vez publicado) |
