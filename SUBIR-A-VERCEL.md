# Cómo subir el sitio a Vercel

Se hace una sola vez. Después, la dueña entra a `/admin`, cambia lo que quiera, toca **Publicar** y el sitio se actualiza solo en unos minutos.

## 1. Subir los cambios a GitHub

El trabajo está en la rama `react`. Hacé el commit, pasalo a `main` y subilo. El sitio nuevo está en la carpeta `web`; los archivos del viejo siguen en su lugar.

## 2. Crear el permiso para que el panel guarde en GitHub

1. En GitHub: tu foto → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Nombre: `Panel del laboratorio`.
3. **Expiration**: la fecha más lejana que te deje. Anotala: cuando venza, el botón Publicar deja de andar hasta que pongas un token nuevo.
4. **Repository access**: *Only select repositories* → `PaginaInvestigacion`.
5. **Permissions** → **Repository permissions** → **Contents**: *Read and write*. Nada más.
6. Generalo y copialo: GitHub lo muestra una sola vez. No lo pases por chat ni lo guardes en el proyecto.

El token lo tiene que crear la cuenta dueña del repositorio.

## 3. Crear el sitio en Vercel

1. Entrá a [vercel.com](https://vercel.com) y registrate con **Continue with GitHub**.
2. **Add New → Project** y elegí `PaginaInvestigacion`.
3. En **Root Directory** elegí la carpeta **`web`**. Es el paso más importante: sin esto no funciona.
4. En **Environment Variables** cargá estas tres:

   | Nombre | Valor |
   |---|---|
   | `ADMIN_USUARIO` | el usuario con el que va a entrar la dueña |
   | `ADMIN_CLAVE` | una contraseña larga y nueva (mínimo 10 caracteres) |
   | `GITHUB_TOKEN` | el token del paso 2 |

5. Tocá **Deploy** y esperá un par de minutos.

## 4. Probar

1. Abrí la dirección que te da Vercel y recorré el sitio.
2. Agregale `/admin` a la dirección y entrá con el usuario y la contraseña.
3. Cambiá algo chico, tocá **Publicar** y fijate que en unos minutos se vea en el sitio.
4. Pasale a la dueña la dirección, el usuario y la contraseña.

## Para tener en cuenta

- **Antes de tocar el código, hacé `git pull`.** Cada vez que la dueña publica, GitHub guarda un cambio nuevo.
- **Cambiar la contraseña o el token:** en Vercel, **Settings → Environment Variables**, y después **Deployments → ⋯ → Redeploy**.
- **Volver atrás:** si algo sale mal, en Vercel **Deployments** → elegí una versión anterior → **Instant Rollback**. Mientras esté así, lo que se publique no se ve hasta que toques **Undo Rollback**.
- **Dominio propio:** en Vercel, **Settings → Domains**. Después agregá la variable `SITIO_URL` con la dirección completa (por ejemplo `https://www.ejemplo.com`).
- **Costo:** el plan gratis de Vercel es solo para uso personal y no comercial. Si este trabajo es pago, corresponde el plan Pro.
