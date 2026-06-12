# Javi Piazza — Soluciones Digitales

Web de captación de clientes para consultor freelance de servicios digitales.

**Stack:** Astro 4 · Tailwind CSS 3 · Formspree · Vercel/Netlify

---

## Inicio rápido

```bash
# Instalar dependencias
bun install   # o npm install

# Desarrollo local
bun run dev   # → http://localhost:4321

# Build de producción
bun run build

# Preview del build
bun run preview
```

---

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto (ver `.env.example`):

```env
# Formspree: crea cuenta en formspree.io → New Form → copia el ID
PUBLIC_FORMSPREE_FORM_ID=tu_form_id

# WhatsApp: número con prefijo internacional, sin espacios
# España: 34 + 9 dígitos, ej: 34612345678
PUBLIC_WHATSAPP_NUMBER=34612345678
```

---

## Deploy en Vercel

```bash
# Instalar CLI de Vercel
npm i -g vercel

# Login y deploy
vercel

# O conecta el repositorio en vercel.com → "Import Project"
# Vercel detecta Astro automáticamente
```

**Variables de entorno en Vercel:**
Project Settings → Environment Variables → añade `PUBLIC_FORMSPREE_FORM_ID` y `PUBLIC_WHATSAPP_NUMBER`

## Deploy en Netlify

```bash
# Build command:   npm run build  (o bun run build)
# Publish dir:     dist

# O con CLI:
npm i -g netlify-cli
netlify deploy --build --prod
```

---

## Pendiente antes del go-live

1. **Foto real:** reemplaza el placeholder en `src/components/About.astro`
2. **Número de WhatsApp:** configura `PUBLIC_WHATSAPP_NUMBER` en `.env` y en la plataforma de deploy
3. **Formspree:** crea cuenta en [formspree.io](https://formspree.io), crea un form y configura `PUBLIC_FORMSPREE_FORM_ID`
4. **Dominio:** apunta `javipiazza.com` (u otro) a Vercel/Netlify
5. **URL del sitio:** actualiza `site` en `astro.config.mjs` con el dominio real
6. **OG Image:** añade `public/og-image.jpg` (1200×630px) para redes sociales
7. **Política de privacidad:** crea `/src/pages/privacidad.astro` con contenido legal real

---

## Estructura del proyecto

```
src/
├── layouts/Layout.astro      # HTML base, meta tags, schema.org
├── styles/global.css         # Tailwind + animaciones
├── components/
│   ├── Nav.astro             # Navegación sticky con menú móvil
│   ├── Hero.astro            # Sección principal con dashboard ilustrado
│   ├── Problem.astro         # Pain points del cliente
│   ├── About.astro           # Bio y credenciales
│   ├── Services.astro        # 5 servicios con precios
│   ├── Pricing.astro         # Tabla resumen de precios
│   ├── Process.astro         # Proceso de trabajo en 4 pasos
│   ├── Contact.astro         # Formulario Formspree + datos de contacto
│   ├── Footer.astro          # Pie de página
│   └── WhatsAppButton.astro  # Botón flotante WhatsApp
└── pages/index.astro         # Página única (SPA)
```

---

## Paleta de colores

| Variable Tailwind | Color | Uso |
|---|---|---|
| `brand-bg` | `#FAFAF7` | Fondo principal |
| `brand-primary` | `#1B3A5C` | Azul profundo — títulos, nav |
| `brand-accent` | `#D4763B` | Naranja quemado — CTAs, énfasis |
| `brand-text` | `#2D2D2D` | Texto principal |
| `brand-surface` | `#F0EDE8` | Superficies secundarias |
