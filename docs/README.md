# Chinchón y más

Chinchón y Última para dos a cinco amigos, Cinquillo para cuatro y Los Seises para cuatro o cinco. La aplicación está pensada para el móvil y adaptable a tableta y escritorio. El anfitrión reparte y arbitra la partida en su navegador. GitHub Pages sirve la aplicación y un broker MQTT sobre WebSocket comunica los dispositivos.

[Volver al repositorio](../README.md)

## Índice de documentación

- [Reglamento de Chinchón y Última](reglas.md) y [ejemplos de partidas en las pruebas del motor](../tests/chinchon.test.ts).
- [Arquitectura, protocolo MQTT y reconexión](arquitectura.md).
- [Pantallas y diseño adaptable](diseno/pantallas.md) y [catálogo de Storybook](diseno/storybook.md).
- [Identidad visual y originales](diseno/README.md), [composición de los naipes](diseno/baraja.md) y [baraja histórica de la BNE](biblioteca-nacional/README.md).
- [Desarrollo local](#desarrollo) y [publicación en GitHub Pages](#publicación-en-github-pages).
- [Licencias y créditos](THIRD_PARTY_NOTICES.md).

## Desarrollo

El entorno de referencia usa Node.js 22.12.0 y npm 11.21.2. Con nvm instalado:

```sh
nvm use
npm install --global npm@11.21.2
npm ci
npm run dev
```

Ejecuta `npm run storybook` para revisar los componentes, las pantallas y la baraja. La [guía de Storybook](diseno/storybook.md) describe cómo probar las historias en el navegador o desde la terminal.

Abre `http://localhost:3000/?host` y `http://localhost:3000/?guest` en dos ventanas. La query separa las preferencias de perfil y de sala. Para probar con el broker local, pulsa **Configurar conexión MQTT** en la portada, escribe `ws://localhost:9001/mqtt` y pulsa **Aceptar**. Escribe el mismo código en ambos clientes, crea la sala en uno y únete desde el otro. En un teléfono, `localhost` designa el propio teléfono.

Para comprobar el cierre con dos jugadores, pulsa **Comenzar** en la ventana del anfitrión. En una de las mesas, abre **Opciones de partida** con el botón de pausa y pulsa **Salir**. La otra ventana debe mostrar **Se ha terminado el juego**. Pulsa **Salir** en el aviso para volver a la portada. Repite la prueba saliendo desde el otro rol.

```sh
npm run check
PAGES_BASE=/chinchon/ npm run build
PAGES_BASE=/chinchon/ npm run serve
```

El último comando sirve la versión de producción en la subruta para verificar el manifiesto, el service worker y la guía. El shell y los recursos se guardan en la caché tras la primera visita. Para jugar en grupo hace falta conexión al broker.

## Publicación en GitHub Pages

En **Settings → Pages → Build and deployment**, selecciona **GitHub Actions**. Desde **Actions**, puedes ejecutar manualmente **Publicar Chinchón**. El [flujo de publicación](../.github/workflows/pages.yml) instala las dependencias, ejecuta las pruebas y genera `dist/` con la ruta del sitio facilitada por Pages. Después compila Storybook y lo añade en `dist/storybook/`. Si las comprobaciones pasan, se publica el sitio. La URL pública del juego aparece en el entorno `github-pages` y el catálogo se abre añadiendo `storybook/` a esa URL. [Documentación de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

Para jugar desde Pages, proporciona a los jugadores una URL `wss://` de un broker accesible desde sus móviles, su usuario y contraseña cuando proceda y el mismo código secreto de sala. Comparte ese código en privado, porque permite descifrar los mensajes del grupo. Para un broker privado, habilita un listener WebSocket con TLS y certificado de confianza.

El service worker descarga los cambios automáticamente. La app comprueba si hay actualizaciones al abrirse, al volver a primer plano y cada hora mientras está visible. Si entra una versión nueva durante la partida, el navegador conserva la mesa abierta y recarga al regresar a la portada.

## Créditos

La [licencia MIT](../LICENSE) cubre las aportaciones propias en la medida en que se puedan licenciar. Consulta las condiciones de cada recurso, los créditos de la baraja y los avisos que incluye el paquete web en [Licencias, créditos y procedencia](THIRD_PARTY_NOTICES.md).
