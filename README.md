# Organizador de Fotografías

Aplicación web estática para GitHub Pages. No usa backend y no sube las fotos a ningún servidor.

## Funciones de esta versión
- Selección de carpetas locales autorizadas con File System Access API.
- Recorrido recursivo de carpetas y subcarpetas.
- Catálogo de imágenes y videos por fecha.
- Fecha EXIF DateTimeOriginal para JPEG; si no existe, usa fecha de modificación del archivo.
- Selección inicial de todos los archivos; selección/exclusión por día y por archivo.
- Filtros por nombre, carpeta y día; paginación visual.
- Miniaturas bajo demanda mediante IntersectionObserver.
- ZIP escrito progresivamente al destino, sin crear un Blob gigante ni cargar el contenido completo de las fotos en RAM.
- Estructura ZIP por año/mes/día o por origen/año/mes/día.
- Los originales no se mueven, renombran ni eliminan.

## Límites importantes
1. Se requiere HTTPS y un navegador compatible con `showDirectoryPicker` y escritura de archivos. Chrome Android actualizado ofrece estas APIs en versiones compatibles, pero la disponibilidad concreta puede variar por versión, fabricante y selector de archivos. En computadora Chrome/Edge Chromium también es compatible.
2. La web no recibe permiso general y silencioso para todo el almacenamiento. El usuario debe elegir cada carpeta desde el selector del sistema. Si Android no permite elegir el almacenamiento completo, seleccionar DCIM, Pictures, Download y WhatsApp/Media por separado.
3. No puede acceder a carpetas privadas internas de WhatsApp ni leer todas las conversaciones de la aplicación. El módulo actual cataloga las carpetas multimedia elegidas; no determina el chat de origen de cada foto.
4. La fecha EXIF se extrae de JPEG. En otros formatos y cuando no hay EXIF se usa `lastModified`, que puede ser fecha de copia/descarga y no la fecha original de captura.
5. El ZIP usa método STORE (sin compresión) para evitar consumir CPU/RAM. Esta primera versión usa ZIP clásico y limita cada archivo y el ZIP total a menos de 4 GB. Para respaldos mayores se deberá dividir en varios ZIP o integrar ZIP64.
6. El navegador puede suspender la pestaña si Android la manda a segundo plano o el sistema necesita memoria. Mantener Chrome abierto durante el escaneo y la exportación.
7. Esta versión no importa ZIP exportados de conversaciones. Para asociar archivos con chats se requiere un módulo adicional que lea el TXT de exportación y empareje adjuntos por nombre/fecha, considerando que algunos nombres pueden repetirse.

## Publicar en GitHub Pages
1. Crea un repositorio público llamado `organizador-fotografias`.
2. Sube el contenido de esta carpeta conservando `index.html`, `css/`, `js/`, `manifest.json` y `sw.js` en la raíz del repositorio.
3. En GitHub abre **Settings → Pages**.
4. En **Build and deployment**, selecciona **Deploy from a branch**.
5. Elige `main` y `/ (root)`, guarda.
6. Espera la publicación y abre `https://TU-USUARIO.github.io/organizador-fotografias/` en Chrome Android.
7. En Chrome, actualiza la página si se conserva una versión anterior en caché.

## Uso
1. Pulsa **Seleccionar carpeta** y autoriza DCIM/Camera u otra carpeta.
2. Repite para las carpetas adicionales que quieras incluir.
3. Pulsa **Analizar carpetas**.
4. Todos los archivos compatibles aparecerán seleccionados por defecto.
5. Desmarca días completos o archivos individuales; usa filtros para localizar elementos.
6. Define la estructura y pulsa **Crear ZIP**.
7. Selecciona la ubicación/nombre de salida en el selector de guardado.

## Prueba recomendada antes de una biblioteca grande
Primero prueba con una carpeta que tenga 20–50 imágenes y unos pocos videos. Verifica que las fechas y las rutas ZIP sean correctas. Después prueba con una carpeta de mayor tamaño, manteniendo Chrome en primer plano.
