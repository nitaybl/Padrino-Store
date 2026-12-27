# Changelog — Padrino Store

Cada release de GitHub usa este archivo como cuerpo (`body`) del release.
El diálogo de actualización en la app lo parsea y muestra como lista.

**Formato:** una línea por cambio. El CI toma todo lo que hay bajo
"Próxima release" hasta "## Archivo" y lo publica como notas del release.

---

## Próxima release

- ACTUALIZACIÓN — PADRINO STORE (base 1.73 + debrid/TorBox + firmware 14.40)
- Corregido: abrir la hoja de fuentes ("Download source") o cambiar el servicio debrid en Ajustes ya no tumba la app con `TypeError: not a function`: la lista de hosts ya cargada se devolvía como array y `warm()` le llamaba `.catch`; ahora se envuelve con `Promise.resolve` (y los errores no capturados registran su pila en app.log).
- Corregido: pulsar "Consejos para elegir una fuente" en el diálogo de descarga ya no cierra la app (el componente de consejos llamaba a una función de estilo que quedaba tapada por el texto del consejo).
- Nuevo: Ajustes → Apariencia → "Rediseñar interfaz": un aspecto estudio completo (barra de navegación superior con pestañas con nombre, paleta propia carbón/bermellón, esquinas rectas, portada editorial con índice numerado de diapositivas, ficha de juego, Ajustes con panel en tarjeta y Descargas con cabecera grande). Al desactivarlo vuelve la interfaz clásica con sus temas Gold/Midnight/Ember/Emerald/Mono.
- Nuevo: Ajustes → Descargas → "Conexiones debrid": Auto, 1, 2, 4, 8 o 16 conexiones paralelas para enlaces debrid. En Auto, TorBox usa 1 conexión (sus nodos CDN cortan el transfer con demasiadas) y los demás servicios 16; los enlaces normales siguen a 64.
- Corregido: las descargas de TorBox ya no se quedan a cero. Si el host CDN del enlace no responde, se prueba la misma ruta y token en los hosts conocidos de TorBox (nodo nexus-292 y el destino Bunny del edge global, que funciona aunque la red bloquee el nombre .earth), luego se pide un enlace nuevo, luego el servicio debrid de respaldo y por último el enlace propio del hoster. El archivo parcial continúa.
- Nuevo: servicio debrid de respaldo (casilla en Ajustes → Debrid): elige otro de los cuatro servicios y su clave (teclado, QR desde el móvil o comprobar clave). Si el primero no admite el host o rechaza el enlace, se prueba el segundo antes de volver al enlace del hoster. Los dos servicios leen su lista de hosts al instante.
- Nuevo: cada fila de fuente muestra la píldora del servicio debrid que cubre ese hoster, con el nombre y color de su servicio (TorBox, Real-Debrid, AllDebrid, Premiumize); si solo lo cubre el respaldo, se muestra la del respaldo.
- Corregido: los botones, anillos de foco, auras CDN e insignias de plataforma leen la paleta al dibujarse, así que los temas y el rediseño recolorean todo de verdad.
- Corregido: el tiempo restante ya no fluctúa — la velocidad se suaviza (~6 s) y el tiempo solo cambia cuando la diferencia es real (panel de descargas y cada fila de descarga).
- Corregido: Control por teléfono ahora muestra un código QR junto al enlace para escanear con el móvil.
- Corregido: la página Ajustes → Datos ya no queda vacía (las categorías se dibujan sin la animación que podía dejar el panel en blanco).
- Corregido: la captura del navegador ya no falla ni se cuelga cuando hay más de un proceso SceNKNetworkProcess (p. ej. el de Spotify junto al del navegador).
- Incluye los servicios debrid (Real-Debrid, AllDebrid, TorBox y Premiumize) en Ajustes → Descargas, la clave por teclado, QR desde el móvil o padrino-debrid.txt en un pendrive, y los arreglos de firmware 14.23/14.40 (helpers con SDK nuevo, red sin elevación, descargas, espacio).
- Versión 1.80.0.

## Archivo

El historial de versiones anteriores vive en las releases de GitHub
(https://github.com/B4ckd0orl/Padrino-Store/releases).
