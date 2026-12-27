# Changelog â€” Padrino Store

Cada release de GitHub usa este archivo como cuerpo (`body`) del release.
El diÃ¡logo de actualizaciÃ³n en la app lo parsea y muestra como lista.

**Formato:** una lÃ­nea por cambio. El CI toma todo lo que hay bajo
"PrÃ³xima release" hasta "## Archivo" y lo publica como notas del release.

---

## PrÃ³xima release

- Corregido: las descargas de ShadowMount (imagenes .exfat y carpetas) se instalan solas en la pantalla de inicio mientras Padrino Store sigue abierto: al terminar se pide un rescan a ShadowMount y se comprueba hasta que aparece como instalada, sin pulsar Install ni cerrar la tienda. Se quito el aviso "Close Padrino Store to finish" (cerrar no hace falta para instalar). Los juegos ya descargados se comprueban tambien al abrir la app.
- Corregido: las descargas ya no van a saltos (0 -> pico -> 0, "monitor de latidos"). El checkpoint periodico cada 5 s hacia fsync del archivo parcial en el hilo de sync; en la consola ese fsync puede tardar segundos y bloquea los pwrite del mismo archivo, llenando el buffer de 16 MiB y pausando todas las conexiones. Los checkpoints periodicos ahora son ligeros (solo reescriben el .resume, sin fsync); los fsync completos quedan al iniciar, pausar/terminar y finalizar.
- Corregido: al terminar una descarga (p. ej. un .exfat como Teardown) la fila se quedaba en "Descargando" al 100 % y la cola no se guardaba: la alerta de compresion llamaba a fs.exists dentro de la imagen y en la consola lanza ENOTDIR, abortando el aviso a las pantallas y el guardado. Ahora cada suscriptor de la cola va aislado, la cola se guarda siempre y la comprobacion de carpeta trata cualquier fallo como "no existe". La barra de progreso de la fila ahora ocupa todo el ancho hasta los botones (info/pausa), es mas gruesa y el deslizamiento usa pixeles logicos (antes se pasaba 1,5x y solo aparecia a partir de ~1,5 GB). Al terminar, la cola sigue con el siguiente trabajo en espera (PS5 Browser).
- ACTUALIZACIÃ“N â€” PADRINO STORE (base 1.73 + debrid/TorBox + firmware 14.40)
- Corregido: la descarga ya no congela la pantalla ni deja la barra de progreso a medias. La cola de descargas escribÃ­a `downloads.json` (fs.writeFile + fs.rename) en cada 20 eventos de progreso; en la consola esas escrituras bloqueaban el hilo JS 3-5 s cada una mientras el motor escribÃ­a el archivo, congelando la UI. Ahora solo se guarda la cola al cambiar de estado y al terminar; el parcial se recupera del `.part` en disco. AdemÃ¡s la barra de progreso usa el ancho real escalado (`px(width)`), asÃ­ que llena exactamente de 0 a 100 %.
- Corregido: abrir la hoja de fuentes ("Download source") o cambiar el servicio debrid en Ajustes ya no tumba la app con `TypeError: not a function`: la lista de hosts ya cargada se devolvÃ­a como array y `warm()` le llamaba `.catch`; ahora se envuelve con `Promise.resolve` (y los errores no capturados registran su pila en app.log).
- Corregido: pulsar "Consejos para elegir una fuente" en el diÃ¡logo de descarga ya no cierra la app (el componente de consejos llamaba a una funciÃ³n de estilo que quedaba tapada por el texto del consejo).
- Nuevo: Ajustes â†’ Apariencia â†’ "RediseÃ±ar interfaz": un aspecto estudio completo (barra de navegaciÃ³n superior con pestaÃ±as con nombre, paleta propia carbÃ³n/bermellÃ³n, esquinas rectas, portada editorial con Ã­ndice numerado de diapositivas, ficha de juego, Ajustes con panel en tarjeta y Descargas con cabecera grande). Al desactivarlo vuelve la interfaz clÃ¡sica con sus temas Gold/Midnight/Ember/Emerald/Mono.
- Nuevo: Ajustes â†’ Descargas â†’ "Conexiones debrid": Auto, 1, 2, 4, 8 o 16 conexiones paralelas para enlaces debrid. En Auto, TorBox usa 1 conexiÃ³n (sus nodos CDN cortan el transfer con demasiadas) y los demÃ¡s servicios 16; los enlaces normales siguen a 64.
- Corregido: las descargas de TorBox ya no se quedan a cero. Si el host CDN del enlace no responde, se prueba la misma ruta y token en los hosts conocidos de TorBox (nodo nexus-292 y el destino Bunny del edge global, que funciona aunque la red bloquee el nombre .earth), luego se pide un enlace nuevo, luego el servicio debrid de respaldo y por Ãºltimo el enlace propio del hoster. El archivo parcial continÃºa.
- Nuevo: servicio debrid de respaldo (casilla en Ajustes â†’ Debrid): elige otro de los cuatro servicios y su clave (teclado, QR desde el mÃ³vil o comprobar clave). Si el primero no admite el host o rechaza el enlace, se prueba el segundo antes de volver al enlace del hoster. Los dos servicios leen su lista de hosts al instante.
- Nuevo: cada fila de fuente muestra la pÃ­ldora del servicio debrid que cubre ese hoster, con el nombre y color de su servicio (TorBox, Real-Debrid, AllDebrid, Premiumize); si solo lo cubre el respaldo, se muestra la del respaldo.
- Corregido: los botones, anillos de foco, auras CDN e insignias de plataforma leen la paleta al dibujarse, asÃ­ que los temas y el rediseÃ±o recolorean todo de verdad.
- Corregido: el tiempo restante ya no fluctÃºa â€” la velocidad se suaviza (~6 s) y el tiempo solo cambia cuando la diferencia es real (panel de descargas y cada fila de descarga).
- Corregido: Control por telÃ©fono ahora muestra un cÃ³digo QR junto al enlace para escanear con el mÃ³vil.
- Corregido: la pÃ¡gina Ajustes â†’ Datos ya no queda vacÃ­a (las categorÃ­as se dibujan sin la animaciÃ³n que podÃ­a dejar el panel en blanco).
- Corregido: la captura del navegador ya no falla ni se cuelga cuando hay mÃ¡s de un proceso SceNKNetworkProcess (p. ej. el de Spotify junto al del navegador).
- Incluye los servicios debrid (Real-Debrid, AllDebrid, TorBox y Premiumize) en Ajustes â†’ Descargas, la clave por teclado, QR desde el mÃ³vil o padrino-debrid.txt en un pendrive, y los arreglos de firmware 14.23/14.40 (helpers con SDK nuevo, red sin elevaciÃ³n, descargas, espacio).
- VersiÃ³n 1.81.0.

## Archivo

El historial de versiones anteriores vive en las releases de GitHub
(https://github.com/B4ckd0orl/Padrino-Store/releases).
