# Mantenimiento Avícola (offline-first)

PWA en React + TypeScript. Datos locales en IndexedDB (Dexie) y base de datos en Supabase.

## Estado actual (Paso 2)
- Inicio de sesión con roles (supervisor / técnico) y RLS en Supabase.
- Checklist de generadores con los 22 ítems de tu formato, funcionando sin conexión.
- Cola de sincronización con estados: Sin conexión, Pendiente, Sincronizado, Error.
- Pendiente: matriz de horas, combustible, agua, panel del supervisor.

## Puesta en marcha
1. **Supabase:** crea un proyecto. En *SQL Editor* pega y ejecuta `supabase/migrations/0001_init.sql`.
2. **Usuarios:** en *Authentication > Users* crea los usuarios (marca "Auto Confirm"). Para tu cuenta de supervisor, ejecuta en SQL:
   `update perfiles set rol = 'supervisor' where id = (select id from auth.users where email = 'TU_CORREO');`
3. **Claves:** en *Project Settings > API* copia la URL y la clave `anon`.
4. **Local:** `cp .env.example .env.local`, completa los valores, `npm install`, `npm run dev`.
5. **GitHub:** sube este proyecto a un repositorio. En *Settings > Secrets and variables > Actions* crea `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. En *Settings > Pages* elige **Source: GitHub Actions**. Cada push a `main` publica la app.
6. **Uso en campo:** abre la URL de Pages en el celular, inicia sesión con internet una vez y usa "Instalar app / Añadir a pantalla de inicio".
