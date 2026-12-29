# Sitio nuevo (Next.js)

```
npm install
npm run dev      # http://localhost:3000 (panel en /admin)
npm run build    # versión final
```

Para entrar al panel en tu computadora, copiá `.env.ejemplo` como `.env.local`: usuario `admin`, contraseña `admin` (solo ahí; en internet se usa la que cargues en Vercel).
Sin `GITHUB_TOKEN`, **Publicar** escribe directamente en los archivos de esta carpeta.

| Carpeta | Qué hay |
|---|---|
| `contenido/contenido.json` | Todo lo que se edita desde el panel |
| `public/assets/img/` | Fotos |
| `app/` | Direcciones del sitio, del panel y de la API |
| `componentes/sitio/`, `componentes/panel/` | Páginas públicas y panel |
| `lib/apariencia.ts` | Colores, letras y esquinas que se pueden elegir |
| `lib/servidor/` | Ingreso al panel y publicación en GitHub |
| `estilos/` | CSS |

Los pasos para subirlo están en [SUBIR-A-VERCEL.md](../SUBIR-A-VERCEL.md).
