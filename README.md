# Portafolio Profesional — Luis Rodríguez

![Vercel Deployment](https://img.shields.io/badge/Vercel-Deployed-black?style=for-the-badge&logo=vercel)
![UI/UX Style](https://img.shields.io/badge/Design-Neomorphism%20%28Soft%20UI%29-6366f1?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-v18+-6366f1?style=for-the-badge&logo=nodedotjs)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express)
![Frontend](https://img.shields.io/badge/Frontend-EJS%20%7C%20CSS3%20%7C%20Vanilla%20JS-8b5cf6?style=for-the-badge)

Plataforma web profesional y repositorio central de **Luis Rodríguez**, Desarrollador Full Stack. El sistema implementa una arquitectura orientada a rendimiento, interfaz basada en el paradigma **Neomórfico (Soft UI)** con tema claro/oscuro, soporte bilingüe (**ES / EN**), animaciones dinámicas sincronizadas con la velocidad del scroll, carrusel interactivo de casos de estudio técnicos, visor modal de CV con código QR y envío directo de correos desde el backend.

**Demostración en Producción**: [https://mi-portafolio-23xe.vercel.app/](https://mi-portafolio-23xe.vercel.app/)

---

## Arquitectura de Diseño y Experiencia de Usuario (UI/UX)

### 1. Sistema Neomórfico (Soft UI)
- **Relieve en Superficie (Outset)**: Pares de sombras vectoriales aplicadas a contenedores, tarjetas de proyectos, encabezado, pie de página y controles interactivos.
- **Profundidad de Inserción (Inset)**: Sombras internas configuradas para campos de formulario (`input`, `textarea`), bloques informativos del modal y estados activos (*pressed*) en botones.
- **Modo Claro / Oscuro**: Paletas adaptadas (`#e6ecf5` en modo claro y `#181f2c` en modo oscuro) con persistencia en `localStorage` y detección inicial de preferencia del sistema.

### 2. Soporte Bilingüe (ES / EN) y Visor de CV
- **Motor i18n (`i18n.js`)**: Traducción en tiempo real de navegación, secciones, casos de estudio, modales, formulario de contacto y enlaces de descarga.
- **Visor Modal de CV (`cv-modal.ejs`)**: Previsualización integrada en PDF y descarga diferenciada para español e inglés, con script automatizado (`scripts/add-qr-to-cv.js`) que incrusta el código QR oficial del portafolio en los documentos.

### 3. Animaciones Adaptativas de Scroll (Velocity-Linked Reveal)
- **Cálculo de Velocidad**: Motor desacoplado en `scroll-velocity.js` que determina la velocidad instantánea de desplazamiento ($v = \frac{|\Delta y|}{\Delta t}$) en tiempo real.
- **Aceleración Dinámica**: Ajuste automático de duración, desplazamiento vertical y escala de transición CSS en función de la rapidez de navegación del usuario.

### 4. Carrusel Horizontal de Proyectos con Autoplay
- **Desplazamiento Autónomo**: Ciclo automático (3.5 segundos por diapositiva) con suspensión inteligente ante interacción o evento *hover*.
- **Control Multidispositivo**: Soporte para gestos táctiles (*touch swipe*), arrastre con cursor (*mouse drag*), navegación por teclado, botones laterales e indicadores de paginación.
- **Casos de Estudio Técnicos**: Cada tarjeta abre un modal detallado con el desafío, la arquitectura/decisión técnica, el impacto obtenido y enlaces a demo en vivo y repositorio.

### 5. Formulario de Contacto Backend (Nodemailer + Gmail SMTP)
- **Endpoint Serverless (`POST /api/contact`)**: Procesamiento en [routes/contact.js](routes/contact.js) con validación de campos, sanitización de cabeceras, escape HTML, protección *honeypot* anti-spam y configuración `replyTo` hacia el remitente.
- **Plantilla HTML Neomórfica**: Los mensajes recibidos en Gmail replican la identidad visual del portafolio (paleta `#e6ecf5`, gradiente índigo-violeta y botón directo de respuesta).

---

## Stack Tecnológico e Infraestructura

- **Backend**: Node.js, Express.js, Nodemailer (SMTP Gmail con contraseña de aplicación), `dotenv`.
- **Frontend**: EJS (Embedded JavaScript Templates), HTML5 Semántico, CSS3 Neomórfico, JavaScript Vanilla (sin dependencias de frameworks pesados).
- **Bases de Datos & Servicios Cloud (Proyectos)**: TiDB Cloud, Turso Cloud, MySQL, PostgreSQL, MongoDB, SQLite, Supabase, Cloudinary.
- **Utilidades**: `pdf-lib` y `qrcode` para generación e incrustación de QR en los CVs PDF.
- **Despliegue e Infraestructura Cloud**: Vercel Serverless Functions (`@vercel/node`) respaldado por CDN Edge.

---

## Estructura del Repositorio

```text
mi-portafolio/
├── api/
│   └── index.js               # Punto de entrada para Vercel Serverless Function
├── bin/
│   └── www                    # Script de inicialización del servidor HTTP local
├── data/
│   └── portfolioData.js       # Data de experiencia, skills y casos de estudio
├── public/
│   ├── favicon.ico
│   ├── icon/                  # Activos de icono y manifiesto web
│   ├── images/                # Foto de perfil, logos SVG y CVs en PDF (ES/EN)
│   ├── javascripts/           # Módulos de lógica cliente
│   │   ├── carousel.js        # Controlador del carrusel horizontal (drag, swipe, autoplay)
│   │   ├── i18n.js            # Motor de traducción bilingüe ES / EN
│   │   ├── menu.js            # Navegación responsiva y ScrollSpy
│   │   ├── modal.js           # Lógica de modales de proyectos y visor de CV
│   │   ├── scroll-velocity.js # Motor de animaciones según velocidad de scroll
│   │   ├── tech-icons.js      # Helper compartido de íconos de tecnologías (Node + navegador)
│   │   └── theme.js           # Gestión de persistencia de modo claro / oscuro
│   └── stylesheets/
│       └── style.css          # Hoja de estilos global y sistema Neomórfico
├── routes/
│   ├── contact.js             # Endpoint POST /api/contact con Nodemailer y plantilla HTML
│   ├── index.js               # Enrutamiento principal y vistas de detalle
│   └── users.js               # Ruta base generada por Express
├── scripts/
│   └── add-qr-to-cv.js        # Script para incrustar código QR del portafolio en los PDFs
├── views/
│   ├── error.ejs              # Vista de manejo de errores HTTP
│   ├── index.ejs              # Vista principal
│   ├── partials/              # Componentes de encabezado y pie de página
│   └── sections/              # Módulos (skills, projects, project-detail, contact, cv-modal)
├── .env.example               # Plantilla de variables de entorno para correo SMTP
├── app.js                     # Configuración, middlewares y montaje de rutas Express
├── package.json               # Manifiesto de dependencias y scripts
├── pnpm-lock.yaml             # Lockfile principal (usado en despliegue Vercel)
└── vercel.json                # Configuración de despliegue y rewrites en Vercel
```

---

## Despliegue y Ejecución en Entorno Local

1. **Clonación del Repositorio:**
   ```bash
   git clone https://github.com/luigi1501/mi-portafolio.git
   cd mi-portafolio
   ```

2. **Instalación de Dependencias:**
   ```bash
   pnpm install
   ```
   *(El proyecto utiliza `pnpm` y `pnpm-lock.yaml` como gestor de paquetes único.)*

3. **Configuración de Variables de Entorno:**
   Crea un archivo `.env` en la raíz a partir de `.env.example` y configura tu cuenta de Gmail con una **Contraseña de aplicación**:
   ```env
   GMAIL_USER=tu.correo@gmail.com
   GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
   ```
   *(Opcional: `CONTACT_TO_EMAIL` si deseas recibir los mensajes en otro correo distinto a `GMAIL_USER`.)*

   Para producción en **Vercel**, registra esas mismas variables en **Project Settings → Environment Variables**.

4. **Ejecución en Entorno de Desarrollo:**
   ```bash
   pnpm dev
   ```
   Acceder a `http://localhost:3000` en el navegador web.

5. **Actualizar QR en los CVs PDF (Opcional):**
   ```bash
   node scripts/add-qr-to-cv.js
   ```

---

## Información de Contacto y Perfiles Profesionales

- **Plataforma Web**: [mi-portafolio-23xe.vercel.app](https://mi-portafolio-23xe.vercel.app/)
- **LinkedIn**: [linkedin.com/in/luis-rodriguez-9b605a3b5](https://www.linkedin.com/in/luis-rodriguez-9b605a3b5)
- **GitHub**: [github.com/luigi1501](https://github.com/luigi1501)
- **Correo Electrónico**: luisr150104@gmail.com
- **Telegram**: [@luigix15](https://t.me/luigix15)
- **WhatsApp**: [+58 412 452 3599](https://wa.me/+584124523599)
