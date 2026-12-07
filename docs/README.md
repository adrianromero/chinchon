# Chinchón

Juego de cartas para dos a cinco amigos, pensado para el móvil y adaptable a tableta y escritorio. El anfitrión reparte y arbitra la partida en su navegador. GitHub Pages sirve la aplicación y un broker MQTT sobre WebSocket comunica los dispositivos.

[Volver al repositorio](../README.md)

## Índice de documentación

Todo desarrollo nuevo parte de la rama activa en el directorio principal del proyecto. Consulta el [procedimiento para iniciar una iteración](iteraciones.md#punto-de-partida).

| Quiero… | Documento de referencia | Cómo comprobarlo |
| --- | --- | --- |
| Jugar o explicar una partida | [Acerca de Chinchón, privacidad y cómo jugar](../public/guia.html) | Abre la opción **Acerca de Chinchón** o visita [la página en desarrollo](http://localhost:3000/guia.html). |
| Cambiar las reglas | [Reglamento de esta mesa](reglas.md) | [Ejemplos de puntuación](reglas.md#ejemplos-para-verificar-una-implementación) y [pruebas del motor](../tests/chinchon.test.ts). |
| Entender el reparto, los mensajes o la reconexión | [Arquitectura y protocolo MQTT](arquitectura.md) | [Prueba de dos salas en un broker real](../tests/mqtt-broker.test.tsx). |
| Ajustar una pantalla | [Resoluciones y criterios de ajuste](diseno/pantallas.md) | [Revisión de la mesa de cinco jugadores](verificacion/iteracion-2.md#pantallas-y-jugabilidad). |
| Revisar la interfaz de forma aislada | [Catálogo y pruebas de Storybook](diseno/storybook.md) | Componentes y pantallas con datos de ejemplo y pruebas de interacción en navegador. |
| Retocar las cartas | [Composición y referencias de la baraja](diseno/baraja.md) | [Galería en Storybook](diseno/baraja.md#ilustraciones-de-la-baraja) y [pruebas de cartas](../tests/cards.test.tsx). |
| Cambiar el logo o los iconos | [Originales de diseño](diseno/README.md) y [procedencia de la identidad](diseno/identidad.md) | [Generador de iconos](../scripts/generate-pwa-assets.mjs). |
| Ejecutar, probar o publicar | [Desarrollo](#desarrollo) y [publicación](#publicación-en-github-pages) | [Verificación continua](../.github/workflows/check.yml) y [despliegue](../.github/workflows/pages.yml). |
| Consultar los créditos del juego | [Licencias y créditos](../public/creditos.html) | Abre **Licencias y créditos** desde la guía. |
| Revisar la distribución | [Licencia del proyecto](../LICENSE) y [avisos de terceros](THIRD_PARTY_NOTICES.md) | Licencias de [Grandstander](../public/fonts/Grandstander-VariableFont_wght-OFL.txt) y [Sono](../public/fonts/Sono-OFL.txt). |

### Evidencias de verificación

| Versión | Qué se puede reconstruir |
| --- | --- |
| Juego completo | [Plan de trabajo](iteraciones.md#primera-implementación) y [pruebas de partida, instalación y actualización](verificacion/partida.md). |
| Iteración 2 | [Revisión de los cambios y correcciones](verificacion/iteracion-2.md) y [mediciones de las pantallas](diseno/pantallas.md#comprobaciones-en-chrome-de-la-iteración-2). |

Para documentar una nueva iteración, actualiza los documentos afectados, añade las pruebas y capturas a `docs/verificacion/` y enlaza el informe desde esta tabla. [Proceso de cierre](iteraciones.md#cómo-cerrar-una-iteración)

## Desarrollo

El entorno de referencia usa Node.js 22.12.0 y npm 11.21.2. Con nvm instalado:

```sh
nvm use
npm install --global npm@11.21.2
npm ci
npm run dev
```

Ejecuta `npm run storybook` para revisar los componentes, las pantallas y la baraja. La [guía de Storybook](diseno/storybook.md) describe cómo probar las historias en el navegador o desde la terminal.

Abre `http://localhost:3000/?host` y `http://localhost:3000/?guest` en dos ventanas. La query separa las preferencias de perfil y de sala. Para probar con el broker local, abre **Conexión MQTT** desde el engranaje de la portada, escribe `ws://localhost:9001/mqtt` y pulsa **Aceptar**. Escribe el mismo código en ambos clientes, crea la sala en uno y únete desde el otro. En un teléfono, `localhost` designa el propio teléfono.

```sh
npm run check
PAGES_BASE=/chinchon/ npm run build
PAGES_BASE=/chinchon/ npm run serve
```

El último comando sirve la versión de producción en la subruta para verificar el manifiesto, el service worker y la guía. El shell y los recursos se guardan en la caché tras la primera visita. Para jugar en grupo hace falta conexión al broker.

## Publicación en GitHub Pages

En **Settings → Pages → Build and deployment**, selecciona **GitHub Actions**. Desde **Actions**, puedes ejecutar manualmente **Publicar Chinchón**. El [flujo de publicación](../.github/workflows/pages.yml) instala las dependencias, ejecuta las pruebas y genera `dist/` con la ruta del sitio facilitada por Pages. Si las comprobaciones pasan, se publica el sitio. La URL pública aparece en el entorno `github-pages`. [Documentación de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

Para jugar desde Pages, proporciona a los jugadores una URL `wss://` de un broker accesible desde sus móviles, su usuario y contraseña cuando proceda y el mismo código de sala. Para un broker privado, habilita un listener WebSocket con TLS y certificado de confianza. El código de sala distingue las conversaciones de cada grupo. Los permisos de acceso a los topics dependen del broker.

El service worker descarga los cambios automáticamente. La app comprueba si hay actualizaciones al abrirse, al volver a primer plano y cada hora mientras está visible. Si entra una versión nueva durante la partida, el navegador conserva la mesa abierta y recarga al regresar a la portada.

## Créditos

La [licencia MIT](../LICENSE) cubre las aportaciones propias en la medida en que se puedan licenciar. Consulta las condiciones de cada recurso, los créditos de la baraja y los avisos que incluye el paquete web en [Licencias, créditos y procedencia](THIRD_PARTY_NOTICES.md).
