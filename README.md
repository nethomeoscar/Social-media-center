# 🧭 Centro de Control Social

Dashboard privado que unifica alcance, impresiones, menciones, vistas de perfil
y tendencias de Instagram, Facebook, TikTok, X y LinkedIn — con tus propias
cuentas, conectadas por OAuth.

No necesitas tocar código para usarlo día a día: todas las credenciales se
capturan desde la pantalla **/settings** dentro de la propia app.

---

## 0. Antes de empezar — qué esperar de cada red (léelo, ahorra frustraciones)

Ninguna red social revela **quién específicamente** vio o buscó tu perfil a
aplicaciones externas. Esta app no lo hace ni lo intenta — sería scraping no
autorizado y violaría los Términos de Servicio de todas ellas. Lo que sí trae,
por API oficial, con tu propio login:

| Red | Qué obtienes automáticamente | Limitación real |
|---|---|---|
| **Instagram** | Alcance, impresiones, vistas de perfil, menciones | Requiere cuenta Business/Creator vinculada a una Página de Facebook |
| **Facebook** | Alcance, impresiones, vistas de página | Solo Páginas, no perfiles personales |
| **TikTok** | Seguidores y likes totales (como proxy) | Alcance/impresiones/vistas de perfil reales requieren aprobación de TikTok for Business, no disponible en el nivel gratuito |
| **X** | Seguidores | Impresiones y visitas de perfil requieren un nivel de pago de la X API |
| **LinkedIn** | Tu identidad (nombre/foto) | "Vistas de perfil" y "Apariciones en búsquedas" **no existen por API para nadie** — se capturan a mano desde `/settings`, copiándolas de tu propio LinkedIn |

El dashboard es honesto al respecto: cuando un dato no está disponible, lo
dice explícitamente en vez de inventarlo.

---

## 1. Requisitos

- Node.js 18 o superior
- Una cuenta gratuita en [Upstash](https://console.upstash.com) (guarda tus tokens)
- Una cuenta en [Vercel](https://vercel.com) para el despliegue
- Una app creada en el panel de desarrolladores de cada red que quieras conectar

---

## 2. Instalación local

```bash
npm install
cp .env.example .env.local
```

Edita `.env.local` y completa al menos:

```
DASHBOARD_PASSWORD=elige-una-contraseña
SESSION_SECRET=<genera una con: openssl rand -base64 32>
UPSTASH_REDIS_REST_URL=<de tu base de Upstash>
UPSTASH_REDIS_REST_TOKEN=<de tu base de Upstash>
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

```bash
npm run dev
```

Abre `http://localhost:3000`, entra con tu contraseña, y ve a **Configuración**
para capturar las credenciales de cada red (paso a paso abajo).

---

## 3. Crear tu base de Redis en Upstash (una sola vez, 2 minutos)

1. Entra a [console.upstash.com](https://console.upstash.com) → **Create Database**.
2. Tipo: Redis. Región: la más cercana a donde despliegues en Vercel.
3. Copia **UPSTASH_REDIS_REST_URL** y **UPSTASH_REDIS_REST_TOKEN** desde la pestaña "REST API".
4. Pégalos en tus variables de entorno (local y en Vercel).

---

## 4. Crear la app en cada red social

Todas las Redirect URI deben ser **exactas** (mismo protocolo, dominio y ruta).
En local usan `http://localhost:3000/...`; en producción, tu dominio de Vercel.

### Instagram + Facebook (comparten un solo login de Meta)

1. Ve a [developers.facebook.com/apps](https://developers.facebook.com/apps) → **Crear app** → tipo **Business**.
2. Agrega el producto **Facebook Login** → Configuración → agrega esta Redirect URI:
   `https://tu-dominio.vercel.app/api/auth/meta/callback`
3. Agrega también el producto **Instagram Graph API**.
4. En **Configuración básica**, copia el **ID de la app** y el **Secreto de la app**.
5. Convierte tu cuenta de Instagram a **Business o Creator** (desde la app de Instagram) y vincúlala a una **Página de Facebook** que administres.
6. Mientras tu app de Meta esté en modo Desarrollo, solo tu propia cuenta (agregada como Tester/Admin) podrá conectarse — es justo lo que necesitas para uso personal, no requiere pasar la revisión de Meta.

### TikTok

1. Ve a [developers.tiktok.com/apps](https://developers.tiktok.com/apps) → **Create an app**.
2. Agrega el producto **Login Kit**.
3. Redirect URI: `https://tu-dominio.vercel.app/api/auth/tiktok/callback`
4. Copia el **Client Key** y el **Client Secret**.

### X

1. Ve a [developer.x.com](https://developer.x.com/en/portal/dashboard) → crea un proyecto y una app.
2. En **User authentication settings**, activa **OAuth 2.0**, tipo de app **Web App / Confidential client**.
3. Redirect URI: `https://tu-dominio.vercel.app/api/auth/x/callback`
4. Copia el **Client ID** y el **Client Secret**.

### LinkedIn

1. Ve a [linkedin.com/developers/apps](https://www.linkedin.com/developers/apps) → **Create app**.
2. Agrega el producto **Sign In with LinkedIn using OpenID Connect**.
3. Redirect URI: `https://tu-dominio.vercel.app/api/auth/linkedin/callback`
4. Copia el **Client ID** y el **Client Secret**.

---

## 5. Desplegar en Vercel

```bash
npm install -g vercel   # si no lo tienes
vercel login
vercel
```

O, más simple, desde la web:

1. Sube este proyecto a un repositorio de GitHub.
2. En [vercel.com/new](https://vercel.com/new), importa el repositorio.
3. En **Environment Variables**, agrega las mismas del `.env.local`, pero con:
   `NEXT_PUBLIC_APP_URL=https://tu-dominio.vercel.app` (o tu dominio final).
4. Deploy.
5. Regresa a los paneles de desarrollador de cada red y confirma que la
   Redirect URI registrada coincide exactamente con tu dominio de Vercel.

---

## 6. Uso diario

1. Entra con tu contraseña.
2. La primera vez, ve a **Configuración**, pega las credenciales de cada red y da clic en **Conectar cuenta**.
3. Vuelve al dashboard: verás tus datos reales. La gráfica de tendencia se va llenando con cada visita (varias redes no dan históricos por API, así que esta app construye el suyo).
4. Para LinkedIn, cada tanto abre tu propio perfil de LinkedIn, copia "Quién vio tu perfil" y "Apariciones en búsquedas", y pégalos en la sección correspondiente de Configuración.

---

## 7. Seguridad

- El dashboard está protegido por una sola contraseña (`DASHBOARD_PASSWORD`) — es un panel personal, no multiusuario.
- Los tokens OAuth y credenciales viven únicamente en tu base de Redis (Upstash), nunca en el navegador ni en el código.
- No subas `.env.local` a ningún repositorio (ya está en `.gitignore`).
- Si algún token deja de funcionar (expiró o revocaste el acceso), simplemente vuelve a **Configuración** y presiona **Conectar cuenta** de nuevo.

---

## 8. Estructura del proyecto

```
app/
  layout.jsx              Layout raíz + fuentes
  page.jsx                Dashboard (server wrapper)
  login/page.jsx           Pantalla de contraseña
  settings/page.jsx        Captura de credenciales + conexión OAuth + entrada manual LinkedIn
  api/
    session/route.js       Login por contraseña
    logout/route.js
    credentials/route.js   Guarda/lee credenciales de cada app
    linkedin/manual/route.js  Guarda tus números manuales de LinkedIn
    auth/{meta,tiktok,x,linkedin}/route.js            Inicia cada OAuth
    auth/{meta,tiktok,x,linkedin}/callback/route.js   Recibe el callback y guarda el token
    data/summary/route.js  Junta y normaliza los datos de las 5 redes
components/
  Dashboard.jsx            UI principal (client component)
  Orbit.jsx                Visualización orbital distintiva
  MetricCard.jsx
  icons.js
lib/
  redis.js                 Cliente Upstash + helpers de guardado
  session.js                Firma/verifica la cookie de sesión
  pkce.js                    Utilidades PKCE (X y TikTok)
  platforms.js                Metadatos compartidos (colores, scopes)
  history.js                   Histórico propio para graficar tendencias
  providers.js                  Llamadas reales a cada API oficial
middleware.js                Protege todas las rutas excepto /login
```

---

## 9. Próximos pasos sugeridos

- Agregar más history/analítica cuando cada plataforma amplíe su acceso.
- Si algún día tienes acceso Business/Enterprise a TikTok o X, reemplaza las
  funciones `fetchTikTok` / `fetchX` en `lib/providers.js` por las llamadas a
  sus endpoints de analítica avanzada — el resto del dashboard ya está listo
  para recibir esos números.
