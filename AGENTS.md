# javi-piazza-web — Contexto del proyecto

Web de captación de clientes para Javi Piazza Soluciones Digitales.
Single-page app estática. Objetivo: convertir visitas en contactos cualificados.

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework | Astro 4 (output: static) |
| Estilos | Tailwind CSS 3 (utility-first, mobile-first) |
| Tipografía | Outfit (display) + Inter (body) — Google Fonts |
| Formulario | Formspree (POST async, sin backend propio) |
| Deploy | Vercel o Netlify (un comando) |
| Runtime local | bun v1.3.14 |

---

## Comandos esenciales

```bash
bun run dev      # Desarrollo → http://localhost:4321
bun run build    # Build producción → dist/
bun run preview  # Preview del build en local
```

---

## Estructura de componentes

```
src/components/
├── Nav.astro            # Sticky nav + menú móvil con hamburger
├── Hero.astro           # Headline + 2 CTAs + dashboard ilustrado
├── Problem.astro        # 4 pain points en tarjetas
├── About.astro          # Bio + placeholder foto (reemplazar con imagen real)
├── Services.astro       # 5 servicios con precios y CTAs
├── Pricing.astro        # Tabla resumen de precios
├── Process.astro        # Timeline de 4 pasos
├── Contact.astro        # Formspree form + datos de contacto
├── Footer.astro         # Copyright + links
└── WhatsAppButton.astro # Botón flotante (bottom-right, toda la web)
```

Cada sección tiene un `id` para scroll suave desde la nav:
`#hero` `#servicios` `#sobre-mi` `#precios` `#contacto`

---

## Variables de entorno

Crear `.env` en la raíz (ver `.env.example`):

```env
PUBLIC_FORMSPREE_FORM_ID=your_id   # Crear en formspree.io
PUBLIC_WHATSAPP_NUMBER=34600000000  # Con prefijo internacional
```

En deploy (Vercel/Netlify): configurar las mismas variables en el panel.

---

## Paleta de colores (Tailwind custom)

| Clase | Hex | Uso |
|-------|-----|-----|
| `brand-bg` | `#FAFAF7` | Fondo principal |
| `brand-primary` | `#1B3A5C` | Azul profundo — títulos, header |
| `brand-accent` | `#D4763B` | Naranja quemado — CTAs, énfasis |
| `brand-text` | `#2D2D2D` | Texto corriente |
| `brand-surface` | `#F0EDE8` | Superficies secundarias, cards |
| `brand-muted` | `#8A8480` | Texto secundario / placeholders |

---

## Animaciones

- Clase `.reveal` + `.visible` (IntersectionObserver en `index.astro`)
- Delays: `.reveal-delay-1` / `-2` / `-3` / `-4` (0.1s increments)
- Nav: clase `.nav-scrolled` al hacer scroll >60px (blur + sombra)
- WhatsApp: `animate-ping` en el anillo + `animate-bounce` en scroll indicator

Todos respetan `prefers-reduced-motion` vía media query en `global.css`.

---

## SEO y metadatos

- Schema.org `LocalBusiness` completo en `Layout.astro`
- Open Graph + Twitter Card configurados
- `robots.txt` y `manifest.json` en `public/`
- Sitemap: `@astrojs/sitemap` está en package.json pero no activo en el config
  (bug con bun en la versión actual — añadir manualmente si hace falta)

---

## Agentes especializados

| Tarea | Agente |
|-------|--------|
| UI / Tailwind / animaciones | `ui-ux-polisher`, `frontend-developer` |
| Copy y textos | `content-creator` |
| Auditoría SEO / Lighthouse | `performance-benchmarker` |
| Seguridad del formulario | `security-auditor` |
| CI/CD y despliegue | `devops-automator` |

---

## Pendiente antes del go-live

- [ ] Añadir foto real en `About.astro` (reemplaza el placeholder gris)
- [ ] Configurar `PUBLIC_WHATSAPP_NUMBER` en `.env` y en plataforma de deploy
- [ ] Crear cuenta en formspree.io → configurar `PUBLIC_FORMSPREE_FORM_ID`
- [ ] Añadir `public/og-image.jpg` (1200×630px) para redes sociales
- [ ] Actualizar `site` en `astro.config.mjs` con dominio real
- [ ] Crear `src/pages/privacidad.astro` y `src/pages/aviso-legal.astro`
- [ ] Apuntar dominio `javipiazza.com` a Vercel/Netlify

---

## Flujo de trabajo para cambios

1. `bun run dev` — ver cambios en tiempo real
2. Cambios visuales menores → editar el `.astro` del componente correspondiente
3. Cambios de copy → editar directamente el texto en el componente
4. Cambios de paleta → editar `tailwind.config.mjs` (colores brand-*)
5. `bun run build` para verificar antes de commit
6. Deploy automático al hacer push a `main` (si está conectado a Vercel/Netlify)

---

## Deploy rápido

```bash
# Vercel (recomendado)
npx vercel --prod

# Netlify
npx netlify deploy --build --prod
```

## Registro compartido (Claude Code y Gemini/Antigravity)
- Al empezar: leer este fichero, `git log -15` y `git status` para saber qué hizo el otro agente.
- Antes de dar una tarea por terminada: **commitear** con mensaje descriptivo en español (Conventional Commits); si no es obvio, añadir `Agente: Gemini` o `Co-Authored-By: Claude`. No dejar trabajo sin commitear.
- No revertir ni rehacer cambios del otro agente sin avisar a Javi; si chocan, decide Javi.

## Ramas y worktrees

- `main` integra (estable) y `develop` es la rama de trabajo. Nunca commits directos a `main`; `develop` → `main` solo cuando Javi lo decide.
- Cada agente (`claude`, `antigravity`, `hermes`, `javi`) trabaja en su worktree y subrama desde `develop`: `../scripts/worktree-new.sh <repo> <agente> <tarea>` (`<repo>` = nombre de esta carpeta). Crea `../.worktrees/<repo>/<agente>-<tarea>` con la rama `feat/<tarea>`, enlaza `.env` (y `models/` en `ia-local`) e instala su propio entorno (`uv sync --frozen`, `pnpm install --frozen-lockfile` o `npm ci`). Cada worktree necesita su entorno: no compartir `.venv` ni `node_modules`; `data/` tampoco se comparte (estado mutable).
- Se integra con merge a `develop`; al terminar, `git worktree remove` y borrar la subrama.
- No hacer `git switch` en el checkout principal si otro agente puede estar activo. Cambios sin commitear ajenos: no tocarlos; `git add <archivos propios>`, nunca `git add -A`.
