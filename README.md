<p align="center">
  <img src="public/images/logos/chinchon-title.webp" width="460" alt="Chinchón">
</p>

<p align="center">
  Juego de cartas para 2 a 5 personas, cada una desde su móvil, tableta u ordenador.
</p>

<p align="center">
  <a href="#cómo-jugar">Cómo jugar</a> ·
  <a href="docs/reglas.md">Reglamento</a> ·
  <a href="docs/README.md">Documentación</a>
</p>

![Turno de Lola en una mesa de cinco, con el tapete arriba y las siete cartas de su mano debajo](public/images/mesa.png)

## Cómo jugar

Forma grupos de cartas del mismo valor o escaleras del mismo palo. Al cerrar la ronda, las cartas sueltas suman puntos en contra. Si consigues una escalera de siete y cierras con ella, ganas la partida.

1. Abre el juego y elige tu alias y tu avatar.
2. En **Conexión MQTT**, configura el mismo servidor WebSocket que el resto del grupo. Si juegas desde GitHub Pages, usa una dirección `wss://`.
3. El anfitrión usa el código propuesto o escribe uno de al menos ocho letras, lo comparte en privado y pulsa **Crear un juego nuevo**. Los demás escriben ese código y pulsan **Unirme a un juego**. Cuando estéis todos, el anfitrión pulsa **Comenzar**.

El navegador del anfitrión reparte y lleva la cuenta. Mantened la partida abierta y la conexión al servidor activa. Puedes instalar Chinchón como aplicación y consultar la ayuda sin conexión tras la primera carga.

## Ejecutar en local

Usa Node.js 22.12.0 y npm 11.21.2. Con nvm puedes seleccionar la versión del proyecto.

```sh
nvm use
npm ci
npm run dev
```

Abre [Chinchón](http://localhost:3000/) y consulta la [guía del juego](http://localhost:3000/guia.html) para elegir un servidor MQTT. Para explorar la mesa con jugadores de ejemplo, ejecuta `npm run storybook` y abre [Storybook](http://localhost:6006/).

## Desarrollo

Chinchón usa SolidJS y TypeScript. Los dispositivos intercambian mensajes por MQTT sobre WebSocket. La aplicación se distribuye como sitio estático instalable.

- `npm run check` ejecuta las pruebas, comprueba los tipos y genera la PWA en `dist/`.
- [Arquitectura](docs/arquitectura.md) explica cómo se valida cada jugada y qué información recibe cada participante.
- [Publicación en GitHub Pages](docs/README.md#publicación-en-github-pages) describe cómo desplegar el juego y la guía.

## Licencia y créditos

Copyright © 2025–2026 Adrián Romero. [Licencia MIT](LICENSE).

La baraja reinterpreta imágenes de los fondos de la Biblioteca Nacional de España. Consulta la procedencia de las ilustraciones, el uso de IA y las licencias de fuentes, iconos y bibliotecas en [Licencias y créditos](docs/THIRD_PARTY_NOTICES.md).
