# Changelog — Padrino Store

Cada release de GitHub usa este archivo como cuerpo (`body`) del release.
El diálogo de actualización en la app lo parsea y muestra como lista.

**Formato:** una línea por cambio. El CI toma todo lo que hay bajo
"Próxima release" hasta "## Archivo" y lo publica como notas del release.

---

## Próxima release

- ACTUALIZACIÓN — PADRINO STORE (base 1.73 + debrid/TorBox + firmware 14.40)
- Nuevo: Ajustes → Apariencia → Tema: Gold, Midnight, Ember, Emerald y Mono. Cambia la paleta de toda la tienda al instante (botones, tarjetas, descargas, diálogos). Se guarda en settings.json.
- Nuevo: Ajustes → Unidad de velocidad: MB/s o Mbps. Todas las velocidades de la tienda (panel de descargas, gráficas de cada descarga, límite de velocidad) siguen la unidad elegida.
- Nuevo: una píldora TorBox (o del servicio debrid activo) en cada fila de fuente cuyo hoster cubre, en el menú de fuentes de descarga.
- Corregido: el tiempo restante ya no fluctúa — la velocidad se suaviza (~6 s) y el tiempo solo cambia cuando la diferencia es real (panel de descargas y cada fila de descarga).
- Corregido: las descargas por TorBox ya no mueren si un nodo CDN deja de responder a mitad de la descarga: el enlace se prueba en los hosts globales de TorBox (nexus.erth/hare.tb-cdn.earth), luego se vuelve a pedir a TorBox y, si nada responde, la descarga sigue por el enlace propio del hoster (con su verificación del navegador). Los enlaces debrid usan 16 conexiones en vez de 64 (TorBox limita cada nodo a 20).
- Corregido: Control por teléfono ahora muestra un código QR junto al enlace para escanear con el móvil.
- Corregido: la página Ajustes → Datos ya no queda vacía (las categorías se dibujan sin la animación que podía dejar el panel en blanco).
- Corregido: la captura del navegador ya no falla cuando hay más de un proceso SceNKNetworkProcess (p. ej. el de Spotify junto al del navegador).
- Incluye los servicios debrid (Real-Debrid, AllDebrid, TorBox y Premiumize) en Ajustes → Descargas, la clave por teclado, QR desde el móvil o padrino-debrid.txt en un pendrive, y los arreglos de firmware 14.23/14.40 (helpers con SDK nuevo, red sin elevación, descargas, espacio).
- Versión 1.74.0.

## Archivo

El historial de versiones anteriores vive en las releases de GitHub
(https://github.com/B4ckd0orl/Padrino-Store/releases).
