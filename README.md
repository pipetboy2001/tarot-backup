# ✦ Tarot Backup

Un lugar para registrar las tiradas de tarot que ya hiciste — con quién, qué cartas salieron y qué se interpretó. Pensado para uso personal/entre amigos, no para público general.

![Historial de lecturas](docs/screenshots/historial.jpg)

## Qué hace

- **Historial de lecturas**: guardá persona, pregunta, cartas (derecho/invertidas), el nombre de cada posición ("Pasado", "Presente"...) y la interpretación. Filtrá por persona.
- **Fichas de personas**: tocá un nombre en el historial para ver todas sus lecturas. El admin puede agregar su fecha de nacimiento (opcional y visible solo para admin) para ver su arcano personal y anual, y corregir o unir nombres repetidos.
- **Numerología**: calcula el arcano personal (fecha de nacimiento) y el arcano anual (día y mes de nacimiento + año), con la suma paso a paso.
- **Links para compartir**: cada lectura tiene una página pública de solo lectura (`/r/[id]`), con buena preview al pegarla en WhatsApp/Discord (imagen, título y descripción generados por lectura).
- **Acceso por invitación**: login sin contraseña (magic link por correo), restringido a una lista de correos permitidos que gestiona el admin.

<table>
<tr>
<td><img src="docs/screenshots/lectura-compartida.jpg" alt="Link de lectura compartida" /></td>
<td><img src="docs/screenshots/login.jpg" alt="Pantalla de login" /></td>
</tr>
</table>

## Stack

Next.js (App Router) · React · Tailwind CSS · shadcn/ui (Base UI) · Postgres en [Neon](https://neon.tech) · Auth.js (next-auth v5, login por email).

## Desarrollo local

```bash
npm install
cp .env.local.example .env.local   # completar con tus propios valores
node scripts/migrate.mjs           # crea las tablas y siembra el admin
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

### Variables de entorno

| Variable | Para qué |
|---|---|
| `DATABASE_URL` | conexión a Postgres (pooled), usada en runtime |
| `DATABASE_URL_UNPOOLED` | conexión directa, solo para `scripts/migrate.mjs` |
| `AUTH_SECRET` | requerido por Auth.js |
| `SEED_ADMIN_EMAIL` | correo que `migrate.mjs` agrega como admin |
| `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | envío del magic link de login |

## Deploy

Desplegado en [Vercel](https://vercel.com). Las variables de entorno de producción se cargan a mano en el dashboard de Vercel (no se heredan de `.env.local`), y hay que forzar un redeploy después de cambiarlas.
