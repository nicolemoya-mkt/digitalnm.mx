# Tarjetas digitales para restaurantes

Cuatro ejemplos de tarjeta digital (tipo *link in bio*) para negocios de
comida. Cada una toma sus colores del logo de la marca, y todas funcionan
igual por dentro.

---

## Las cuatro tarjetas

| Carpeta | Marca | Tema | Colores del logo |
|---|---|---|---|
| [`mexican-culture/`](mexican-culture/) | Mexican Culture | Claro | `#E23A39` rojo · `#FFF7F1` crema |
| [`taqueria-del-pueblo/`](taqueria-del-pueblo/) | Taquería Del Pueblo | Oscuro | `#F53B3F` rojo · `#09294F` navy |
| [`tastee/`](tastee/) | Tastee Finger Foods | Oscuro | `#004624` verde · `#F3F1E4` crema · `#D62400` rojo |
| [`panela-quente/`](panela-quente/) | Panela Quente | Naranja | `#EF7B02` naranja · `#02685B` verde azulado |

El tema de cada tarjeta lo decide el logo, no el gusto: el logo de
Mexican Culture es rojo sobre blanco, así que sobre fondo oscuro no se
leería. El de Tastee es crema sobre verde y le pasa lo contrario. En cada
caso el fondo usa el color exacto muestreado del logo, para que el logo se
integre en vez de verse pegado encima.

---

## Qué trae cada tarjeta

- **Botón ES / EN.** Cambia toda la página, incluido el título de la
  pestaña y el aviso de horario. Guarda la preferencia en el navegador del
  visitante y la primera vez detecta el idioma de su teléfono.
- **Aviso Abierto / Cerrado en vivo.** Se calcula con la hora local del
  visitante y resalta la fila del día actual. Soporta días de cierre y
  negocios que cierran después de medianoche.
- **Banner de promociones.** Un espacio fijo para la oferta de la semana,
  con foto de fondo, etiqueta, título y link.
- **Galería de fotos.** Tira deslizable en celular, rejilla de 3 columnas
  en computadora, y las fotos se amplían al tocarlas (se cierra con la X,
  con `Escape` o tocando afuera).
- **Botones principales.** Ordenar en línea, ver menú, reservar mesa,
  dejar reseña, llamar y cómo llegar.
- **Responsiva.** Los tamaños usan `clamp()`, así que la letra y el logo
  crecen con la pantalla en vez de saltar en un breakpoint. Probadas de
  390 px a 1000 px sin desbordamiento horizontal.
- **Accesibilidad.** Contraste revisado color por color, la galería
  funciona con teclado, y se respeta `prefers-reduced-motion`.

---

## Cómo se ve

Abre [`index.html`](index.html) en la raíz: es una portada que lleva a las
cuatro tarjetas. Si no la quieres, bórrala — cada tarjeta funciona sola.

Para probar sin subir nada, doble clic en cualquier `index.html`. Para
verlo como en celular: `F12` y luego `Ctrl+Shift+M`.

### Publicar con GitHub Pages

1. En el repo, ve a **Settings › Pages**
2. En *Source* elige **Deploy from a branch**
3. Branch `main`, carpeta `/ (root)` y guarda

En un minuto queda en `https://TU-USUARIO.github.io/TU-REPO/`, y cada
tarjeta en `.../mexican-culture/`, `.../tastee/`, etc.

---

## Estructura

Las cuatro carpetas tienen la misma forma:

```
nombre-de-la-marca/
├── index.html          Textos, links y horario visible
├── LEEME.txt           Manual de esa tarjeta, en español
└── assets/
    ├── css/style.css   Colores y tipografía (variables al inicio)
    ├── js/script.js    Idioma, Abierto/Cerrado y galería
    └── img/            Logo recortado, favicon y adornos
```

Las rutas son relativas: si mueves archivos de lugar, se rompe. Sube cada
carpeta completa.

**Cada carpeta trae su propio `LEEME.txt`** con el manual detallado: qué
datos reemplazar, cómo editar el horario, cómo cambiar las fotos y las
reglas de color de esa marca. Empieza por ahí.

---

## Antes de publicar una tarjeta

Los datos de contacto que traen son valores de ejemplo. En cada
`LEEME.txt` está la lista completa; lo esencial:

- Nombre, teléfono y dirección del negocio
- Los links reales: pedidos, menú, reservas, reseñas, redes y Google Maps
- Las fotos de la galería y la del banner de promociones
- El horario, que vive en **dos** lugares (ver abajo)
- Quitar el `<meta name="robots" content="noindex">` para que Google la indexe

---

## Notas técnicas

**Los logos se recortaron por código.** Los archivos originales venían
como JPG con fondo sólido. Un script mide la distancia de cada píxel al
color de fondo, calcula la transparencia y *des-mezcla* el borde, para que
no quede el halo de color que deja un recorte normal. El de Tastee tenía
dos verdes casi idénticos (el fondo liso y unas siluetas encima) y hubo que
eliminar los dos.

**El horario vive en dos lugares:** la tabla `SCHEDULE` de `script.js`
(la que calcula el aviso) y el bloque `HOURS` del `index.html` (la que se
ve). Si cambias uno sin el otro, el aviso dice una cosa y la tabla otra.
Está anotado en cada `LEEME.txt`.

**Las fotos son de Unsplash**, cargadas por link externo. Se ven bien en la
demo, pero dependen de internet: sin conexión la galería queda vacía. Cada
`LEEME.txt` explica cómo reemplazarlas por fotos locales del negocio.

**Sin dependencias ni build.** HTML, CSS y JavaScript plano. Lo único
externo son las tipografías de Google Fonts y las fotos de Unsplash.

---

Diseñado por **NMKT Digital**
