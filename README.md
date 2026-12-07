# Tetris para Android (APK)

Empaqueta el juego (`www/`) como app Android con Capacitor. Corre **local y sin conexión**; solo el fondo de YouTube necesita internet.

## Requisitos (una sola vez)

1. **Node.js 22 o superior** — https://nodejs.org
2. **Android Studio** — https://developer.android.com/studio
   Instálalo y ábrelo una vez hasta terminar el asistente inicial: así descarga el SDK de Android. Trae también el JDK 21 que se necesita, y el script lo detecta solo.

## Generar el APK

**Windows:** doble clic en `construir-apk.bat`.
**Mac/Linux:** `./construir-apk.sh`
(o, desde la carpeta: `npm install` y luego `npm run apk`)

La primera vez tarda varios minutos, porque Gradle descarga dependencias. Al terminar queda **`Tetris.apk`** en esta misma carpeta.

## Instalarlo en el celular

1. Pasa `Tetris.apk` al teléfono (cable USB, Drive, Telegram, etc.).
2. Ábrelo desde el administrador de archivos. Android pedirá permitir "instalar apps de orígenes desconocidos" para esa app (el navegador o el gestor de archivos que uses).
3. Instalar y abrir. Si tienes el teléfono por USB con depuración activada: `adb install -r Tetris.apk`.

El APK es de tipo *debug*: se instala sin problema en cualquier Android, pero no sirve para subirlo a Google Play (eso requiere firma de release).

## Actualizar el juego

Edita los archivos de `www/` (`index.html`, `style.css`, `game.js`) y vuelve a ejecutar el paso de generar el APK. Instalar el nuevo APK encima conserva tus récords y ajustes.

## Ícono y pantalla de inicio

Están en `assets/` (`icon-only.png`, `icon-foreground.png`, `icon-background.png`, `splash.png`, `splash-dark.png`). El script los convierte solo a todos los tamaños de Android. Para usar los tuyos, reemplaza esos PNG (ícono 1024×1024, splash 2732×2732) y vuelve a generar el APK. Ninguno lleva texto, así que no cambian si renombras el juego.

## Nombre, identificador y versión

- **Nombre que se ve bajo el ícono:** `appName` en `capacitor.config.json`.
- **Identificador único de la app:** `appId` en `capacitor.config.json` (hoy `com.tetris.local`). Si lo cambias, Android lo tratará como otra app y no conservará tus datos.
- **Título dentro del juego:** `www/index.html` (etiqueta `<title>`, el `<h1 id="game-title">` y el título de la pantalla de inicio).
- **Versión:** `version` y `androidVersionCode` en `package.json`. Sube `androidVersionCode` en cada actualización.

## Qué cambia respecto al navegador

- Pantalla completa vertical, y el botón Atrás pausa el juego, cierra Ajustes o, si no hay partida, sale de la app.
- Vibración al hacer caída instantánea.
- Se ocultan los botones de micrófono y captura de pestaña (no existen en Android).
- **YouTube de fondo:** necesita internet, y dentro de una app puede rechazar algunos videos (error de reproductor). Si pasa, prueba otro video o usa la melodía del juego.
- El visualizador con YouTube usa una animación simulada, igual que en el navegador.

## Problemas comunes

- *"No encuentro el Android SDK"*: abre Android Studio una vez, o define la variable `ANDROID_HOME` apuntando al SDK.
- *Error de Java / versión de JDK*: define `JAVA_HOME` a un JDK 21 (el de Android Studio está en su carpeta `jbr`).
- *Gradle no descarga nada*: revisa tu conexión o proxy; la primera compilación requiere internet.
