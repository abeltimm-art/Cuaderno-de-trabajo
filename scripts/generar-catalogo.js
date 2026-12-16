#!/usr/bin/env node
/* =====================================================================
   GENERADOR DE CATÁLOGO
   ---------------------------------------------------------------------
   Lee la carpeta  fichas/  y crea el archivo  catalogo.js  que usa
   index.html. No hace falta tocar este archivo para añadir fichas.

   Se ejecuta:
     · Solo, en GitHub (pestaña Actions), cada vez que subes cambios.
     · A mano, en tu ordenador, para probar en local:
           node scripts/generar-catalogo.js

   Sin dependencias: solo necesita Node.js.
   ===================================================================== */

const fs = require("fs");
const path = require("path");

const RAIZ = path.join(__dirname, "..");
const DIR_FICHAS = path.join(RAIZ, "fichas");
const SALIDA = path.join(RAIZ, "catalogo.js");
const NOMBRE_FICHA = "ficha.md";

/* ---------- Tipos de archivo según la extensión ---------- */
const EXTENSIONES = {
  pdf:    ["pdf"],
  html:   ["html", "htm"],
  video:  ["mp4", "webm", "mov", "m4v", "ogv"],
  audio:  ["mp3", "m4a", "wav", "ogg", "oga", "aac", "flac"],
  imagen: ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif"],
  office: ["doc", "docx", "ppt", "pptx", "pps", "ppsx", "xls", "xlsx", "odt", "odp", "ods"]
};

function extension(ruta) {
  const limpia = ruta.split(/[?#]/)[0];
  const m = limpia.match(/\.([a-z0-9]+)$/i);
  return m ? m[1].toLowerCase() : "";
}

function tipoPorExtension(ruta) {
  const ext = extension(ruta);
  for (const [tipo, lista] of Object.entries(EXTENSIONES)) {
    if (lista.includes(ext)) return tipo;
  }
  return null;
}

function tipoDeUrl(url) {
  let host = "";
  try { host = new URL(url).hostname.replace(/^www\.|^m\./, ""); } catch (e) {}
  if (/(^|\.)youtube\.com$|^youtu\.be$|(^|\.)vimeo\.com$/.test(host)) return "video";
  if (/\/folders\//.test(url)) return "enlace";   // carpetas de Drive: se abren aparte
  if (/^drive\.google\.com$|^docs\.google\.com$/.test(host)) return "documento";
  return tipoPorExtension(url) || "enlace";
}

const esUrl = s => /^https?:\/\//i.test(s);

/* ---------- Utilidades de texto ---------- */
function normalizar(txt) {
  return String(txt || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}

// "01-guia-de-la-agenda.pdf" -> "Guia de la agenda"
function tituloDesdeArchivo(nombre) {
  const base = path.basename(nombre).replace(/\.[^.]+$/, "")
    .replace(/^\d+[\s._-]+/, "")
    .replace(/[-_]+/g, " ").trim();
  return base.charAt(0).toUpperCase() + base.slice(1);
}

// Nombre de carpeta -> nombre visible: "02-Cálculo_mental" -> "Cálculo mental"
function limpiarNombre(nombre) {
  return String(nombre).replace(/^\d+[\s._-]+/, "").replace(/[_]+/g, " ").replace(/\s+-\s+|-/g, m => m.trim() === "-" && m.length === 1 ? " " : m).trim();
}

// Identificador seguro para la URL: "Lectoescritura/Automatización" -> "lectoescritura-automatizacion"
function slug(txt) {
  return normalizar(txt).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "ficha";
}

function rutaWeb(...partes) {
  return partes.join("/").split("/").filter(Boolean).map(encodeURIComponent).join("/");
}

/* ---------- Lectura de ficha.md ---------- */
// Cabecera entre --- y ---  con líneas  clave: valor
function leerCabecera(texto) {
  const datos = {};
  const m = texto.match(/^﻿?---\s*\r?\n([\s\S]*?)\r?\n---\s*(\r?\n|$)/);
  if (!m) return { datos, cuerpo: texto };
  m[1].split(/\r?\n/).forEach(linea => {
    const i = linea.indexOf(":");
    if (i > 0) datos[normalizar(linea.slice(0, i))] = linea.slice(i + 1).trim();
  });
  return { datos, cuerpo: texto.slice(m[0].length) };
}

// Divide el cuerpo por títulos "## Algo"
function leerSecciones(cuerpo) {
  const secciones = {};
  let actual = null;
  cuerpo.split(/\r?\n/).forEach(linea => {
    const t = linea.match(/^#{1,3}\s+(.+?)\s*#*\s*$/);
    if (t) { actual = normalizar(t[1]); secciones[actual] = []; return; }
    if (actual) secciones[actual].push(linea);
  });
  return secciones;
}

// Qué título de sección corresponde a cada campo
const CAMPOS = [
  { campo: "baseTeorica",   claves: ["base teorica", "idea clave", "teoria"] },
  { campo: "cosechaPropia", claves: ["cosecha", "aplicacion", "enfoque practico"] },
  { campo: "erroresEvitar", claves: ["errores"] },
  { campo: "pautasFamilia", claves: ["pautas"] },
  { campo: "recursos",      claves: ["recursos"] }
];
function campoDeSeccion(titulo) {
  const c = CAMPOS.find(c => c.claves.some(k => titulo.startsWith(k)));
  return c ? c.campo : null;
}

// Párrafos separados por línea en blanco
function comoTexto(lineas) {
  return lineas.join("\n").trim().split(/\n\s*\n/)
    .map(p => p.split("\n").map(l => l.trim()).join(" ").trim())
    .filter(Boolean).join("\n\n");
}

// Lista con guiones, asteriscos o números
function comoLista(lineas) {
  const items = [];
  lineas.forEach(l => {
    const m = l.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (m) items.push(m[1].trim());
    else if (l.trim() && items.length) items[items.length - 1] += " " + l.trim();
    else if (l.trim()) items.push(l.trim());
  });
  return items;
}

/* ---------- Archivos de la carpeta de una ficha ---------- */
function listarArchivos(dir, base = "") {
  let res = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name.startsWith("_")) continue;
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) res = res.concat(listarArchivos(path.join(dir, e.name), rel));
    else if (e.isFile() && rel.toLowerCase() !== NOMBRE_FICHA) res.push(rel);
  }
  return res.sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
}

function audienciaDeRuta(rel, porDefecto) {
  const primera = normalizar(rel.split("/")[0]);
  if (rel.includes("/") && primera.startsWith("familia")) return "familias";
  if (rel.includes("/") && primera.startsWith("intern")) return "interno";
  return porDefecto;
}

function audienciaDeTexto(txt) {
  const t = normalizar(txt);
  if (t.startsWith("familia")) return "familias";
  if (t.startsWith("intern")) return "interno";
  return null;
}

/* ---------- Construir una ficha ---------- */
const avisos = [];

// carpeta: ruta relativa dentro de fichas/ ("Lectoescritura/Automatización")
// areaCarpeta: nombre del área si la ficha está dentro de una carpeta de área
// soloArchivosSueltos: para el material suelto de una carpeta de área
function construirFicha(carpeta, areaCarpeta = null, soloArchivosSueltos = false) {
  const dir = path.join(DIR_FICHAS, carpeta);
  const rutaMd = path.join(dir, NOMBRE_FICHA);
  let datos = {}, secciones = {};

  if (fs.existsSync(rutaMd)) {
    const r = leerCabecera(fs.readFileSync(rutaMd, "utf8"));
    datos = r.datos;
    // Los comentarios <!-- ... --> son instrucciones para ti: se ignoran
    secciones = leerSecciones(r.cuerpo.replace(/<!--[\s\S]*?-->/g, ""));
  } else {
    // Sin ficha.md no pasa nada: la ficha se muestra solo con sus archivos
  }

  const ficha = {
    id: datos.id || slug(carpeta),
    titulo: datos.titulo || (soloArchivosSueltos
      ? `${limpiarNombre(areaCarpeta)} · material general`
      : limpiarNombre(path.basename(carpeta))),
    // La carpeta de área manda; ficha.md solo se usa si la ficha no está dentro de un área
    area: areaCarpeta ? limpiarNombre(areaCarpeta) : (datos.area || "Sin área"),
    etiquetas: (datos.etiquetas || "").split(",").map(s => s.trim()).filter(Boolean),
    orden: Number(datos.orden) || 999,
    baseTeorica: "", cosechaPropia: "", erroresEvitar: [], pautasFamilia: [], recursos: []
  };
  const audPorDefecto = audienciaDeTexto(datos.audiencia || "") || "interno";

  let lineasRecursos = [];
  for (const [titulo, lineas] of Object.entries(secciones)) {
    const campo = campoDeSeccion(titulo);
    if (!campo) continue;
    if (campo === "erroresEvitar" || campo === "pautasFamilia") ficha[campo] = comoLista(lineas);
    else if (campo === "recursos") lineasRecursos = comoLista(lineas);
    else ficha[campo] = comoTexto(lineas);
  }

  // 1) Archivos reales de la carpeta
  const archivos = soloArchivosSueltos
    ? fs.readdirSync(dir, { withFileTypes: true })
        .filter(e => e.isFile() && !e.name.startsWith(".") && !e.name.startsWith("_") && e.name.toLowerCase() !== NOMBRE_FICHA)
        .map(e => e.name).sort((a, b) => a.localeCompare(b, "es", { numeric: true }))
    : listarArchivos(dir);
  const porArchivo = new Map();
  archivos.forEach(rel => {
    porArchivo.set(normalizar(rel), {
      tipo: tipoPorExtension(rel) || "descarga",
      titulo: tituloDesdeArchivo(rel),
      ruta: rutaWeb("fichas", carpeta, rel),
      audiencia: audienciaDeRuta(rel, audPorDefecto),
      nota: "",
      archivo: path.basename(rel)
    });
  });

  // 2) Sección "## Recursos": títulos, notas, orden y enlaces externos
  //    Formato de cada línea:  - archivo-o-enlace | Título | Nota | familias/interno
  const ordenados = [];
  lineasRecursos.forEach(linea => {
    const [ruta = "", titulo = "", nota = "", aud = ""] = linea.split("|").map(s => s.trim());
    if (!ruta) return;
    if (esUrl(ruta)) {
      ordenados.push({
        tipo: tipoDeUrl(ruta),
        titulo: titulo || ruta,
        ruta,
        audiencia: audienciaDeTexto(aud) || audPorDefecto,
        nota
      });
      return;
    }
    const clave = normalizar(ruta.replace(/^\.?\//, ""));
    let r = porArchivo.get(clave);
    if (!r) { // permite escribir solo el nombre, sin la subcarpeta
      const coincidencias = [...porArchivo.entries()].filter(([k]) => k.split("/").pop() === clave);
      if (coincidencias.length === 1) r = coincidencias[0][1];
    }
    if (!r) {
      avisos.push(`«${carpeta}»: la sección Recursos menciona «${ruta}», pero ese archivo no está en la carpeta.`);
      return;
    }
    if (titulo) r.titulo = titulo;
    if (nota) r.nota = nota;
    if (audienciaDeTexto(aud)) r.audiencia = audienciaDeTexto(aud);
    r._usado = true;
    ordenados.push(r);
  });

  // 3) Primero los de la sección Recursos (en su orden), luego el resto
  ficha.recursos = ordenados.concat([...porArchivo.values()].filter(r => !r._usado))
    .map(({ _usado, ...r }) => r);

  return ficha;
}

/* ---------- Principal ---------- */
function main() {
  if (!fs.existsSync(DIR_FICHAS)) {
    console.error("No existe la carpeta fichas/");
    process.exit(1);
  }
  const fichas = [];
  const visibles = d => fs.readdirSync(d, { withFileTypes: true })
    .filter(e => !e.name.startsWith(".") && !e.name.startsWith("_"));
  const esSubcarpetaAudiencia = nombre => /^(familia|intern)/.test(normalizar(nombre));

  // Cada carpeta de primer nivel puede ser:
  //  · una FICHA  → tiene ficha.md, o solo tiene archivos y/o las subcarpetas familias/ e interno/
  //  · un ÁREA    → contiene otras carpetas; cada una de ellas es una ficha de esa área
  for (const e of visibles(DIR_FICHAS)) {
    if (!e.isDirectory()) {
      avisos.push(`«${e.name}» está suelto en fichas/: mételo dentro de la carpeta de una ficha.`);
      continue;
    }
    const dir = path.join(DIR_FICHAS, e.name);
    const hijos = visibles(dir);
    const subcarpetas = hijos.filter(h => h.isDirectory());
    const tieneFichaMd = hijos.some(h => h.isFile() && h.name.toLowerCase() === NOMBRE_FICHA);
    const esFicha = tieneFichaMd || subcarpetas.every(h => esSubcarpetaAudiencia(h.name));

    if (esFicha) {
      fichas.push(construirFicha(e.name));
      continue;
    }
    // Es un área
    for (const sub of subcarpetas) {
      fichas.push(construirFicha(`${e.name}/${sub.name}`, e.name));
    }
    // Archivos sueltos dentro del área: se agrupan en una ficha de «material general»
    if (hijos.some(h => h.isFile() && h.name.toLowerCase() !== NOMBRE_FICHA)) {
      fichas.push(construirFicha(e.name, e.name, true));
    }
  }

  fichas.sort((a, b) => a.orden - b.orden || a.area.localeCompare(b.area, "es") || a.titulo.localeCompare(b.titulo, "es"));

  // ids repetidos
  const vistos = new Set();
  fichas.forEach(f => {
    if (vistos.has(f.id)) avisos.push(`El id «${f.id}» está repetido.`);
    vistos.add(f.id);
  });

  const contenido =
`/* ARCHIVO GENERADO AUTOMÁTICAMENTE por scripts/generar-catalogo.js
   No lo edites a mano: se vuelve a crear a partir de la carpeta fichas/.
   Generado: ${new Date().toISOString()} */
window.FICHAS = ${JSON.stringify(fichas, null, 2)};
`;
  fs.writeFileSync(SALIDA, contenido, "utf8");

  const nRec = fichas.reduce((n, f) => n + f.recursos.length, 0);
  console.log(`✓ catalogo.js generado: ${fichas.length} fichas, ${nRec} recursos.`);
  avisos.forEach(a => console.warn("  ⚠ " + a));
}

main();
