# Cuaderno de Trabajo Clínico y de Psicoeducación

Web personal con fichas por área, pautas para familias y recursos de cualquier tipo.
**Para añadir o cambiar fichas no hace falta tocar código**: solo carpetas, archivos y un texto sencillo.

---

## 1. Cómo está organizado

```text
cuaderno-trabajo/
├── index.html                  ← la aplicación (no hace falta tocarla)
├── .github/workflows/publicar.yml ← publica solo en GitHub Pages (no hace falta tocarlo)
├── scripts/
│   └── generar-catalogo.js     ← convierte las carpetas en catalogo.js
└── fichas/
    ├── _plantilla/             ← plantilla de ficha.md (opcional)
    ├── Lectoescritura/                     ← carpeta = ÁREA
    │   └── Automatización de la lectura/   ← carpeta = FICHA
    │       ├── presentación.pptx           ← uso interno
    │       └── familias/                   ← para enseñar o enviar a familias
    │           └── guía para casa.pdf
    └── Atención y regulación/
        └── Semáforo de las emociones/
            ├── registro de situaciones.pdf
            └── familias/
                └── semáforo para casa.pdf
```

**Tres niveles de carpetas: área → ficha → archivos.** Los nombres de las carpetas son el área y el título que se ven en el cuaderno. Puedes usar espacios, tildes y mayúsculas.

## 2. Añadir material que ya tienes (sin escribir nada)

1. Dentro de `fichas/`, crea la carpeta del área si no existe (por ejemplo, `Cálculo`).
2. Dentro, crea una carpeta con el nombre de la ficha (por ejemplo, `Cálculo mental`).
3. Arrastra ahí tus archivos, de cualquier tipo. Lo que sea para familias, mételo en una subcarpeta `familias/`.
4. Sube los cambios a GitHub (apartado 6). En uno o dos minutos el cuaderno se actualiza solo.

Así de simple: la ficha aparece con sus archivos y se abre directamente en la pestaña **Recursos**.

Otros detalles:

- **Archivos sueltos dentro de un área** (sin carpeta de ficha) aparecen juntos en una ficha llamada «Área · material general».
- **Para ordenar**, empieza los nombres con número: `01 guía.pdf`, `02 esquema.html`. El número no se muestra.
- **Las carpetas y archivos que empiezan por `_` o `.` se ignoran.** Sirven para borradores, por ejemplo `_pendiente de revisar`.

### Y cuando quieras, añade el texto
Si en la carpeta de la ficha pones un `ficha.md` (copia el de `_plantilla`), la ficha gana la pestaña **Resumen y pautas**: base teórica, cosecha propia, errores a evitar y pautas con el botón de copiar. No hace falta rellenarlo todo: los apartados vacíos no se muestran.

## 3. El archivo `ficha.md` (opcional)

Es texto normal. Arriba, entre las dos líneas `---`, van los datos básicos (todos opcionales). Debajo, cada apartado empieza por `##`.

```markdown
---
titulo: Cálculo mental y sentido numérico
etiquetas: cálculo, estrategias, automatización
---

## Base teórica
Párrafo. Deja una línea en blanco entre párrafos.

## Cosecha propia
Cómo lo aplicas tú.

## Errores a evitar
- Un error
- Otro error

## Pautas para familias
- Una pauta
- Otra pauta

## Recursos
- familias/tabla-dobles.pdf | Tabla de dobles | Para practicar en casa
- https://youtu.be/XXXX | Vídeo resumen | Hecho con NotebookLM | familias
```

- `titulo` sirve para poner un título más largo que el nombre de la carpeta. Las `etiquetas` sirven para buscar y filtrar.
- El área la decide la carpeta. Solo si una ficha está suelta en `fichas/`, sin carpeta de área, puedes indicarla con `area: Cálculo`.
- **`## Recursos` es opcional.** Todos los archivos de la carpeta aparecen solos, con el nombre del archivo como título. Usa esta sección solo para:
  - darles un título y una nota: `archivo | Título | Nota`
  - decidir el orden en que aparecen
  - añadir enlaces externos (YouTube, Drive, NotebookLM, webs). Al final puedes poner `familias` o `interno`.
- Truco para ordenar sin escribir nada: empieza los nombres de archivo con número (`01-guia.pdf`, `02-esquema.html`). El número no se muestra en el título.

## 4. Tipos de archivo admitidos

| Tipo | Extensiones | Cómo se ve |
|---|---|---|
| Esquema HTML | .html | Dentro de la página |
| PDF | .pdf | Dentro de la página (en el móvil, con un botón para abrirlo) |
| Vídeo | .mp4, .webm, .mov · YouTube · Vimeo | Reproductor |
| Audio | .mp3, .m4a, .wav, .ogg | Reproductor (por ejemplo, resúmenes de audio de NotebookLM) |
| Imagen | .png, .jpg, .webp, .svg, .gif | Dentro de la página |
| Office | .docx, .pptx, .xlsx, .odt… | Con el visor de Microsoft cuando está publicado; en local, botón para descargar |
| Google Drive / Docs | enlaces de archivo | Vista previa (el archivo tiene que estar compartido como «cualquiera con el enlace») |
| Cualquier otro | .zip, .key, … | Botón para descargar |

Los vídeos pesados llenan rápido el espacio (GitHub admite 100 MB por archivo y 1 GB por web). Para vídeos largos es mejor YouTube (como «oculto») o Drive, con enlace.

## 5. Primeros pasos con GitHub Pages (solo una vez)

Todo es gratis: GitHub Pages no cuesta nada con repositorios **públicos**, y la publicación automática (GitHub Actions) tampoco.

### A. Crear el repositorio
1. En GitHub pulsa **New repository**, llámalo `cuaderno-trabajo`, márcalo como **Public** y pulsa **Create repository**.
2. En la página del repositorio vacío, pulsa **uploading an existing file** y arrastra **el contenido** de la carpeta `cuaderno-trabajo` (`index.html`, `README.md`, `scripts`, `fichas`). Pulsa **Commit changes**.

### B. Añadir el archivo que publica la web
Tu ordenador oculta la carpeta `.github` (empieza por punto) y no se sube al arrastrar, así que se crea a mano una vez:
1. **Add file → Create new file**.
2. En el nombre escribe exactamente: `.github/workflows/publicar.yml`
3. Pega el contenido del archivo `publicar.yml` que viene en el zip, fuera de la carpeta del proyecto (ábrelo con el Bloc de notas o TextEdit). Pulsa **Commit changes**.

### C. Activar GitHub Pages
1. En el repositorio: **Settings → Pages**.
2. En **Source** elige **GitHub Actions**.
3. Ve a la pestaña **Actions**: verás «Publicar cuaderno» en marcha. Si ya terminó antes de activar Pages, entra en él y pulsa **Re-run all jobs**.
4. Al terminar (círculo verde ✓), tu cuaderno estará en:
   `https://TU-USUARIO.github.io/cuaderno-trabajo/`

Esa es la dirección que tienes que poner en tu hub.

Desde ese momento, **cada vez que subas algo, se publica solo en uno o dos minutos**. Si alguna vez algo falla, la pestaña **Actions** mostrará una cruz roja ✗; entra y verás el aviso del generador.

## 6. Tu día a día: dos maneras de trabajar

### Opción fácil: desde la web de GitHub (también desde el móvil)
- **Subir archivos:** entra en la carpeta de la ficha → **Add file → Upload files** → arrástralos → **Commit changes**.
- **Crear una ficha nueva con archivos:** entra en `fichas/` → **Add file → Upload files** y arrastra **una carpeta entera** de tu ordenador (por ejemplo, `Cálculo` con sus fichas dentro). GitHub mantiene la estructura de carpetas.
- **Añadir el texto a una ficha:** dentro de su carpeta, **Add file → Create new file**, nómbralo `ficha.md`, pega la plantilla y rellénala.
- **Editar un texto:** abre el `ficha.md` → icono del lápiz → **Commit changes**.

### Opción con tu ordenador: GitHub Desktop
1. Instala [GitHub Desktop](https://desktop.github.com) y **clona** el repositorio. Así tienes una copia en tu ordenador.
2. Trabaja en esa carpeta con normalidad: copiar, pegar, renombrar archivos…
3. En GitHub Desktop verás la lista de cambios. Escribe un resumen (por ejemplo «Ficha de cálculo mental»), pulsa **Commit to main** y después **Push origin**.

**Para ver el cuaderno en tu ordenador antes de subirlo**, instala [Node.js](https://nodejs.org), abre una terminal en la carpeta del proyecto y ejecuta:

```bash
node scripts/generar-catalogo.js
```

Después abre `index.html` con doble clic. El generador también te avisa si algo no cuadra, por ejemplo si un archivo mencionado en `## Recursos` no existe.

## 7. Privacidad: el repositorio es público

- **Cualquiera puede ver todo lo que subas**: el cuaderno, los archivos y el repositorio en GitHub.
- **Lo que borras no desaparece del todo**: queda en el historial de GitHub. Antes de subir algo, piensa si te importaría que lo viera cualquiera.
- **Nunca subas nada con nombres, datos o informes de alumnos y familias.** Solo material general de psicoeducación.
- Si algún día necesitas guardar algo más delicado, hay que cambiar a repositorio privado con otra forma de publicar.
- El visor de documentos de Office es un servicio de Microsoft: recibe el enlace del archivo para mostrarlo.
- Límites de GitHub: 100 MB por archivo y 1 GB por web en total. Los vídeos, mejor en YouTube (como «oculto») o en Drive, con enlace.
