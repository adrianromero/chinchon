# Trabajar en Chinchón

Lee [el índice técnico](docs/README.md) y consulta la referencia del área que vayas a modificar. Usa la versión de Node de `.nvmrc` y el npm de `package.json`. Instala con `npm ci`.

## Juego y comunicaciones

- Contrasta los cambios de reglas con [el reglamento](docs/reglas.md) y `tests/chinchon.test.ts`. Actualiza también las instrucciones para jugadores si cambia el turno o la puntuación.
- El anfitrión valida las jugadas. Preserva las vistas privadas de cada jugador y la reconexión al cambiar `src/gamecomm/`. Consulta [el protocolo](docs/arquitectura.md) y ejecuta las pruebas de conexiones.
- Usa `?host` y `?guest` en pestañas distintas para separar preferencias. La prueba de broker real requiere `CHINCHON_TEST_BROKER` y un servidor disponible.

## Interfaz y documentación

- Revisa los [tramos de pantalla](docs/diseno/pantallas.md) en Storybook. Para renovar las capturas de la guía usa las historias de sala «Lista para empezar» y mesa «Robar» a pantalla completa, sin los controles del catálogo.
- Mantén la ayuda en `public/guia.html` y las referencias técnicas en Markdown dentro de `docs/`. Documenta el comportamiento vigente y evita incorporar informes de sesión.
- Sincroniza los pies de `src/ChinchonPresentation.tsx` y la guía. Ambos usan `public/creditos.css`. Centraliza las atribuciones en `docs/THIRD_PARTY_NOTICES.md` y comprueba la copia que genera `scripts/copy-licenses.mjs`.

## Comprobaciones

Ejecuta `npm run check`. Para cambios de PWA, usa `PAGES_BASE=/chinchon/ npm run check` y luego `PAGES_BASE=/chinchon/ npm run serve`. Abre la portada bajo esa ruta, espera a que el service worker tome el control y abre la ayuda sin red. Comprueba las imágenes y la vuelta a la portada. Usa rutas relativas en la guía e `import.meta.env.BASE_URL` en la aplicación.
