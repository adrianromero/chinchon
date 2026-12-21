# Licencias, créditos y procedencia

[Índice de documentación](README.md)

La [licencia MIT](../LICENSE) se aplica al código, la documentación y las aportaciones gráficas propias de Chinchón y más en la medida en que sus responsables puedan licenciarlas. Cada componente de terceros conserva sus condiciones. Los créditos identifican las fuentes y herramientas utilizadas.

## Baraja histórica

**Imágenes procedentes de los fondos de la Biblioteca Nacional de España.** *Simeón Durá*, baraja española de 48 naipes, de autoría catalogada como anónima e impresa en Valencia por Simeón Durá entre 1900 y 1930, según BNE Digital. Signatura **EPH/1268/1–EPH/1268/48**, identificador **0161112764**. [Procedencia de la baraja](biblioteca-nacional/README.md) · [Ejemplar en BNE Digital](https://bnedigital.bne.es/bd/card?id=11d2f021-1efe-426e-9628-bbeeb2b43935) · [Normas de reutilización de la BNE, apartado 3.1](https://www.bne.es/sites/default/files/repositorio-archivos/procedimiento_normas_reproduccion_0.pdf#page=3).

El registro de la BNE indica que la obra histórica está en dominio público y que las imágenes se ofrecen bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) o equivalente, con atribución a la Biblioteca Nacional de España. El juego incluye reinterpretaciones de los ases, las figuras y los motivos numerados, un reverso redibujado en SVG y un icono derivado del as de oros. Se adaptaron la composición, el color y los personajes, y se omitieron las inscripciones de los naipes. Chinchón y más es un proyecto independiente.

## Tipografías e iconos

| Recurso | Crédito y licencia |
| --- | --- |
| Grandstander | Copyright 2020 The Grandstander Project Authors. [Licencia OFL 1.1](../public/fonts/Grandstander-VariableFont_wght-OFL.txt) · [Proyecto](https://github.com/Etcetera-Type-Co/Grandstander). |
| Sono | Copyright 2020 The Sono Project Authors. [Licencia OFL 1.1](../public/fonts/Sono-OFL.txt) · [Proyecto](https://github.com/sursly/sono). |
| Lucide | Lucide Icons and Contributors (ISC), con iconos procedentes de Feather, de Cole Bemis (MIT). [Licencias y créditos originales](https://lucide.dev/license/). |

## Código distribuido con el juego

| Dependencia directa | Licencia declarada |
| --- | --- |
| `@noble/ciphers` | MIT |
| `@noble/hashes` | MIT |
| `@solid-primitives/i18n` | MIT |
| `lucide-solid` | ISC, con avisos MIT para los iconos procedentes de Feather |
| `mqtt` | MIT, con bibliotecas embebidas sujetas a sus licencias originales |
| `solid-js` | MIT |
| `solid-transition-group` | MIT |

La compilación del juego recopila los textos y avisos de estas dependencias, sus transitivas y los componentes que aportan código al paquete web, incluidos Workbox y los componentes que MQTT.js trae precompilados. Las versiones instaladas figuran en `package-lock.json`. [Avisos de la distribución para navegador de MQTT.js](licenses/mqtt-5.17.0.txt).

## Asistencia de IA

Gran parte del código y de los recursos visuales se desarrolló con asistencia de Codex y otras herramientas de generación de imágenes. Los 30 avatares del juego se generaron con ImageGen tomando como referencia las ilustraciones de las figuras de la baraja de Chinchón, inspiradas en Simeón Durá. Los 46 avatares de la colección anterior se conservan en Storybook y mantienen el crédito a Google AI en sus metadatos de procedencia. [Condiciones de OpenAI para Europa](https://openai.com/es-ES/policies/eu-terms-of-use/) · [Condiciones de Google](https://policies.google.com/terms/archive/20240522-20260730?hl=es).
