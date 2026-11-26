'use strict';

const $ = (id) => document.getElementById(id);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const button = (text, classes, glyph) => {
  const node = el('button', `btn ${classes}`);
  node.type = 'button';
  if (glyph) node.innerHTML = icon(glyph);
  if (text) node.append(document.createTextNode(text));
  return node;
};
const normalize = (text) => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/\bquinoa\b/g, 'quinua').replace(/\baguacate(s)?\b/g, 'palta').replace(/\bfr[eio]jol(?:es)?\b/g, 'frejol')
  .replace(/\bcebiche\b/g, 'ceviche').replace(/\bcoriandro\b/g, 'culantro')
  .replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
const phrase = (text, term) => ` ${text} `.includes(` ${term} `);
const collator = new Intl.Collator('es-PE', { sensitivity: 'base' });
const number = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 });
const announce = (id, text) => { $(id).textContent = text; };
const categoryNames = { a: 'Almuerzos', c: 'Cenas', d: 'Desayunos', p: 'Postres', b: 'Bebidas', s: 'Snacks' };
const filters = { almuerzos: 'a', cenas: 'c', desayunos: 'd', postres: 'p', bebidas: 'b', snacks: 's' };
const difficulty = { f: 'Fácil', m: 'Media', e: 'Elaborada' };
const levels = { f: 0, m: 1, e: 2 };
const regions = { costa: 'Costa', sierra: 'Sierra', selva: 'Selva', casera: 'Cocina casera' };

function stock(id, alt, author) {
  return {
    src: `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=960&h=600`,
    source: `https://www.pexels.com/photo/${id}/`, alt, author: `${author} / Pexels`
  };
}
function commons(file, alt, folder, author = 'Wikimedia Commons') {
  const name = encodeURIComponent(file.replace(/ /g, '_'));
  const base = 'https://commons.wikimedia.org/wiki/';
  const full = folder ? `https://upload.wikimedia.org/wikipedia/commons/${folder}/${name}` : `${base}Special:FilePath/${name}`;
  const src = folder ? `https://upload.wikimedia.org/wikipedia/commons/thumb/${folder}/${name}/960px-${name}` : `${full}?width=960`;
  return { src, full, source: `${base}File:${name}`, alt, author };
}
const nano = 'Nano Erdozain';
const photos = {
  ceviche: stock(28448396, 'Ceviche con choclo, camote y una guarnición dorada sobre cerámica azul', nano),
  'lomo-saltado': stock(28503593, 'Lomo salteado con gajos de tomate y cebolla, papas y arroz', nano),
  'aji-de-gallina': commons('Urubamba aji de gallina.jpg', 'Ají de gallina servido con su salsa de ají amarillo', '2/26'),
  'arroz-con-pollo': commons('Papa huancaina arroz pollo.jpg', 'Arroz con pollo junto a papas a la huancaína y ensalada de palta'),
  'causa-limena': commons('Causa limeña.JPG', 'Porción moldeada de causa rellena de papa amarilla', 'a/a2', 'Manuel González Olaechea / Wikimedia Commons'),
  'papa-a-la-huancaina': stock(28448378, 'Papas con crema huancaína, huevos y aceitunas en un plato azul', nano),
  anticuchos: commons('Anticucho del Perú.JPG', 'Anticuchos peruanos dorados en brochetas', 'b/b8'),
  'tallarines-verdes': commons('Tallarines verdes huancaina.jpg', 'Tallarines de salsa verde con papa a la huancaína', null, 'Eduardo Vera-Palomino / Wikimedia Commons'),
  'rocoto-relleno': commons('Rocoto relleno (Lima).JPG', 'Rocoto relleno servido con su tapa', '9/9b'),
  'seco-de-res': commons('Seco de carne peru.jpg', 'Seco de carne peruano con su salsa de culantro'),
  carapulcra: commons('Carapulcra.jpg', 'Carapulcra de papa seca y carne en salsa de ají', 'f/f5'),
  'tacu-tacu': commons('Tacu tacu Punto Azul.jpg', 'Porción de tacu tacu del restaurante Punto Azul'),
  'avena-platano-canela': stock(7655885, 'Tazón de avena con rodajas de plátano, arándanos y nueces', 'Cup of Couple'),
  'pan-integral-palta-huevo': stock(17264210, 'Tostada de palta con huevo y queso', 'Feyza Yıldırım'),
  'yogur-granola-fresas': stock(1068809, 'Vaso de yogur con capas de granola y frutas del bosque', 'Lisa Fotios'),
  'tortitas-avena-platano': stock(10025499, 'Tortitas de desayuno con rodajas de plátano y fresas', 'Biel Heinrich'),
  'quinua-verduras': stock(6823322, 'Tazón de quinua con verduras y mitades de huevo', 'Antoni Shkraba'),
  'pollo-plancha-ensalada': stock(25315523, 'Pollo dorado sobre verduras de ensalada y quinua', 'Nadin Sh'),
  'pescado-horno-vegetales': stock(14537684, 'Filete de pescado cocido con verduras y una rodaja de limón', 'Cristian Mihaila'),
  'causa-saludable-pollo': stock(28490807, 'Causa rellena servida con pollo y choclo', nano),
  'pescado-sudado-peruano': commons('Pescado sudado (dorada).jpg', 'Dorada sudada con cebolla y guarnición de arroz', null, 'MiguelAlanCS / Wikimedia Commons'),
  'crema-zapallo': stock(5662190, 'Tazón de crema de zapallo junto a pan rústico', 'Katrin Bolovtsova'),
  'frutas-picadas': stock(4093129, 'Cuenco de fruta cortada en una mesa con mantel rojo', 'Pierina Diez'),
  canchita: stock(806880, 'Granos de maíz reventados, listos para servir', 'Kam Photos'),
  'suspiro-limena': commons('Suspiro de limeña.JPG', 'Copa de suspiro limeño con crema de leche y merengue', '2/28'),
  'mazamorra-morada': commons('Mazamorra morada.JPG', 'Porción de mazamorra de maíz morado de tono intenso', '3/30'),
  'arroz-con-leche': commons('Arroz con leche in a pot.JPG', 'Olla con arroz con leche cremoso', 'b/ba'),
  picarones: commons('Peru Picarones.jpg', 'Picarones peruanos en forma de aros dorados', '4/48'),
  'torta-chocolate': stock(14945376, 'Rebanada de torta de chocolate con nueces y cerezas', 'Jorge Zaldívar Marroquín'),
  alfajores: commons('Alfajores.JPG', 'Tapitas de alfajor unidas con manjar', 'e/eb'),
  'queque-platano': stock(6803031, 'Queque de plátano cortado en rebanadas sobre pizarra', 'David Payne'),
  'chicha-morada': commons('Chicha morada (olla).JPG', 'Chicha morada de maíz en una olla', '7/76'),
  'emoliente-peruano': commons('Emol.jpg', 'Bebida tradicional peruana, emoliente de cebada'),
  'limonada-natural': stock(8522692, 'Jarra de limonada con rodajas de limón sobre tela a cuadros', 'RDNE Stock project'),
  'infusiones-naturales': stock(8178597, 'Taza transparente con infusión caliente de hojas verdes', 'Valeria Boltneva'),
  'arroz-mariscos': commons('Arroz con mariscos.JPG', 'Arroz con mariscos preparado al estilo de la costa peruana', 'f/fd'),
  parihuela: commons('Parihuela Peru (cropped).jpg', 'Sopa de pescado y mariscos servida en Lima', null, 'MiguelAlanCS / Wikimedia Commons'),
  'jalea-mixta': commons('Jalea mixta.JPG', 'Jalea de pescado y mariscos crujientes con salsa criolla', 'f/f8'),
  'chicharron-pescado': commons('Chicharrón de pescado.jpg', 'Trozos rebozados y dorados de pescado con guarnición'),
  'sudado-pescado': commons('Sudado de mero. Squalos, Trujillo.jpg', 'Sudado de mero con su caldo de cocción servido en Trujillo'),
  tiradito: commons('Tiradito.jpg', 'Láminas de pescado cubiertas con salsa de tiradito', null, 'Manuel González Olaechea / Wikimedia Commons'),
  'cau-cau': commons('Caucau 2018.jpg', 'Guiso criollo de mondongo y papa cortados en cubos'),
  'choritos-chalaca': commons('Choritos a la chalaca.JPG', 'Mejillones en sus conchas con tomate, cebolla y choclo', 'd/da'),
  'tacu-tacu-bistec': commons('Tacu-tacu con carne apanada y sarsa criolla 10102009.jpg', 'Tacu tacu con carne apanada y salsa criolla, una variante del plato'),
  pachamanca: commons('Pachamanca Peru.JPG', 'Pachamanca peruana con carnes y tubérculos', '9/9d'),
  'cuy-chactado': commons('Cuy chactao.jpg', 'Cuy chactado servido en un restaurante de Arequipa'),
  'caldo-gallina': commons('Caldo de gallina 06092009.jpg', 'Caldo de gallina servido con sus guarniciones'),
  'olluquito-charqui': commons('Olluquito.jpg', 'Olluco en tiras con charqui, un plato de los Andes', null, 'BBCLCD / Wikimedia Commons'),
  'adobo-arequipeno': commons('Adobo Arequipeño (cropped).jpg', 'Adobo de cerdo servido con su salsa'),
  chairo: commons('Sopa de chairo andino.jpg', 'Sopa andina de chairo servida en un cuenco'),
  'papa-rellena': commons('Peru PapasRellenas2.jpg', 'Papas rellenas peruanas con corteza dorada', '3/31'),
  juane: commons('Juane.JPG', 'Juane de gallina y arroz abierto en sus hojas de bijao', 'c/c3'),
  'tacacho-cecina': commons('Tacacho con cecina y chorizo (Lima).JPG', 'Bola de plátano majado servida con cecina y chorizo', '0/0a'),
  inchicapi: commons('Inchicapi, comida típica de la selva peruana.jpg', 'Sopa de gallina y maní de la selva peruana', null, 'Neil Vega Murrieta / Wikimedia Commons'),
  patarashca: commons('Patarashca.jpg', 'Pescado de la Amazonía servido con su envoltura de hojas'),
  'arroz-chaufa': commons('Arroz chaufa simple.JPG', 'Arroz chaufa salteado al estilo chifa', '6/68'),
  'saltado-verduras-pollo': commons('Chicken stir fry (1126049145).jpg', 'Trozos de pollo salteados con verduras'),
  'ensalada-lentejas': stock(6145896, 'Ensalada de lentejas con hierbas y verduras sobre un plato blanco', 'Anna Pyshniuk'),
  'arroz-integral-verduras-huevo': stock(32655065, 'Arroz salteado con verduras y huevo servido en un plato blanco', 'Dave Garcia'),
  'ensalada-pollo-palta': stock(12261078, 'Ensalada de pollo a la plancha con hojas, verduras y huevo', 'René Roa'),
  'tortilla-espinaca': stock(38544360, 'Tortilla de huevo servida con hojas verdes y queso', 'Eddie O.'),
  'ensalada-garbanzos': stock(6750382, 'Ensalada de garbanzos, tomate y pepino vista desde arriba', 'eat kubba'),
  'chips-camote': commons('Papes Lolita - Xips de Moniato.jpg', 'Láminas de camote preparadas como chips'),
  'yogur-semillas': stock(20175008, 'Cuenco de yogur con semillas, kiwi y frutos secos', 'Pervane Mustafa27'),
  'galletas-avena': stock(10688029, 'Galletas de avena y pasas apiladas sobre una tabla', 'Skyler Ewing'),
  'refresco-maracuya': stock(5854663, 'Mitades de maracuyá con su pulpa visible, ingrediente del refresco', 'Michael Kucharski'),
  'jugo-papaya': commons('Papaya juice.JPG', 'Jugo de papaya de color naranja', null, 'Midori / Wikimedia Commons'),
  'batido-platano-avena': stock(18142614, 'Vaso alto de batido con una rodaja de plátano', 'Denys Gromov'),
  'agua-pina': stock(11009200, 'Refresco de piña en vaso con una rodaja fresca', 'Shameel Mukkath'),
  'trucha-frita': commons('Fried trout Trucha frita con papas y arroz (31008005061).jpg', 'Trucha frita acompañada de papas y arroz', null, 'Lucerito Corrales / Wikimedia Commons'),
  'caldo-mote': commons('Mondongo o patasca.jpg', 'Patasca de Ocaña con mote, un tipo de caldo andino', null, 'Nikofabio / Wikimedia Commons'),
  'picante-cocona': commons('Cocona.JPG', 'Coconas enteras y cortadas, fruta con la que se prepara el picante', null, 'Dtarazona / Wikimedia Commons'),
  'estofado-pollo': stock(14146060, 'Estofado de pollo con papas en una sartén', 'Vladimir Srajber'),
  'bistec-encebollado': stock(28503592, 'Bistec con verduras y papas servido en un plato', nano),
  'menestron-peruano': commons('Homemade minestrone.jpg', 'Plato de sopa de verduras y pasta, referencia para el menestrón', null, 'Julie Anne Workman / Wikimedia Commons'),
  'frejoles-arroz': commons("Orez Shu'it rice and beans.jpg", 'Frejoles con salsa y arroz blanco, una presentación similar', null, 'abejschwartz / Wikimedia Commons'),
  'quinua-leche-frutas': commons('Quinoa cuit.JPG', 'Granos de quinua cocidos, la base del desayuno', 'c/ce'),
  'sopa-quinua-verduras': commons('Quinoa soup.jpg', 'Sopa de quinua servida en un tazón', 'b/b9'),
  'gelatina-frutas': commons('Strawberries gelatin.jpg', 'Postre de gelatina con fresas'),
  'escabeche-pescado': commons('Bonito escabeche (tapa).jpg', 'Bonito en escabeche con cebolla y aceitunas, presentación de referencia', null, 'Tamorlan / Wikimedia Commons'),
  'chupe-quinua': commons('Sopa de Quinoa.jpg', 'Sopa de quinua al estilo andino, referencia para el chupe'),
  'ensalada-chonta': commons('Mixed salad with olives and palmitos.jpg', 'Ensalada mixta con palmitos y aceitunas'),
  'cecina-frita': commons('Cocona Cecina Chorizo 05072009.JPG', 'Cocona, cecina amazónica y chorizo juntos en una mesa', '0/0e'),
  inchicucho: commons('Peanuts (24285094049).jpg', 'Cuenco de maní, ingrediente principal del inchicucho', null, 'NIAID / Wikimedia Commons'),
  'tallarines-rojos-pollo': stock(11654230, 'Tallarines en salsa roja de tomate con albahaca', 'adrian vieriu'),
  'pollo-guisado': commons('Chicken with tomato bredie (12567481243).jpg', 'Pollo guisado en salsa, presentación de referencia'),
  'locro-zapallo': commons('Locro de Zapallo (Bolivia).jpg', 'Locro de zapallo servido, en su variante boliviana', null, 'Sheyla Cordova Nuñez / Wikimedia Commons'),
  'sopa-criolla': commons('Sopa de leche.jpg', 'Sopa peruana con leche, referencia visual para la sopa criolla', null, 'Miguel Alan Córdova Silva / Wikimedia Commons'),
  'lentejas-guisadas': commons('Vegan brown lentil soup.jpg', 'Guiso caldoso de lentejas marrones')
};

const units = {
  g: ['g', 'g', 'gramo', 'gramos'], ml: ['ml', 'ml', 'mililitro', 'mililitros'],
  unidad: ['unidad', 'unidades'], taza: ['taza', 'tazas'], cucharada: ['cucharada', 'cucharadas'],
  cucharadita: ['cucharadita', 'cucharaditas'], rama: ['rama', 'ramas'], hoja: ['hoja', 'hojas'],
  diente: ['diente', 'dientes'], rebanada: ['rebanada', 'rebanadas'], tira: ['tira', 'tiras'], trozo: ['trozo', 'trozos']
};

function parseIngredient(item) {
  const [qty, name] = item.split('=').map((part) => part.trim());
  const match = qty.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  let amount = Number(match[1]);
  let unit = Object.keys(units).find((key) => units[key].slice(0, 2).includes(match[2])) || match[2];
  if (unit === 'L') { unit = 'ml'; amount *= 1000; }
  return { amount, unit, name };
}
function ingredientText(item, speaking = false) {
  const { amount, unit, name } = item;
  if (unit === 'ml' && amount >= 1000) return `${number.format(amount / 1000)} ${speaking ? (amount === 1000 ? 'litro' : 'litros') : 'L'} de ${name}`;
  const choices = units[unit] || [unit, unit];
  const singular = amount === 1 || amount < 1;
  const label = (speaking && choices.length === 4 ? choices[singular ? 2 : 3] : choices[singular ? 0 : 1]);
  return `${number.format(amount)} ${label} de ${name}`;
}

// The same local records feed the catalog, the assistant and shopping lists.
const recipes = $('recetario-datos').textContent.trim().split(/\n\s*(?=@)/).map((block, index) => {
  const [head, ingredientLine, stepLine, tip, alternative, nutrition] = block.trim().split('\n').map((line) => line.trim());
  const [id, name, group, types, region, time, serves, level, budget, description] = head.slice(1).split('|');
  const categories = types.split(',');
  const ingredients = ingredientLine.split(';').map(parseIngredient);
  const steps = stepLine.split('|').map((step) => step.trim());
  const aliases = {
    'aji-de-gallina': ['aji de pollo'], 'causa-limena': ['causa', 'causa rellena'],
    ceviche: ['ceviche'], 'papa-a-la-huancaina': ['huancaina', 'papas a la huancaina'],
    'arroz-con-pollo': ['arroz con pollo peruano'], juane: ['juane'], 'tacacho-cecina': ['tacacho'],
    'seco-de-res': ['seco de carne'], 'arroz-chaufa': ['chaufa', 'arroz chaufa'], 'suspiro-limena': ['suspiro limeno', 'suspiro de limena'],
    'sudado-pescado': ['sudado'], 'tiradito': ['tiradito'], 'frejoles-arroz': ['frijoles con arroz'],
    'bistec-encebollado': ['bisteck encebollado']
  }[id] || [];
  const titleKeys = [name, ...aliases].map(normalize);
  const tag = group === 'v' ? 'SAVORA Vital' : group === 'p' ? 'Postres y antojitos' : group === 'b' ? 'Bebidas' : (regions[region] || 'Comida peruana');
  return {
    id, name, group, categories, region, time: +time, serves: +serves, difficulty: level, budget: budget === '1', description,
    ingredients, steps, tip, alternative, nutrition, tag, titleKeys, index, photo: photos[id],
    search: normalize([name, ...aliases, description, ...ingredients.map((item) => item.name), ...categories.map((key) => categoryNames[key]), tag,
      group === 'v' ? 'recetas saludables saludable economica' : '', group === 't' ? 'comida peruana tradicional del peru' : '', regions[region] || ''].join(' '))
  };
});
const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));

function readLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(`savora.${key}`)) ?? fallback; }
  catch { return fallback; }
}
function saveLocal(key, value) {
  try { localStorage.setItem(`savora.${key}`, JSON.stringify(value)); return true; }
  catch { return false; }
}
const storedFavorites = readLocal('favoritos', []);
const favorites = new Set(Array.isArray(storedFavorites) ? storedFavorites.filter((id) => byId.has(id)) : []);
const storedWeek = readLocal('semana', []);
const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const week = days.map((_, index) => Array.isArray(storedWeek) && byId.has(storedWeek[index]) ? storedWeek[index] : '');
const prefs = { size: 100, theme: 'claro', large: false, rate: .9, ...readLocal('ajustes', {}) };
prefs.size = Number.isFinite(prefs.size) ? Math.max(90, Math.min(150, prefs.size)) : 100;
prefs.rate = Number.isFinite(prefs.rate) ? Math.max(.65, Math.min(1.25, prefs.rate)) : .9;
if (!['claro', 'oscuro', 'contraste'].includes(prefs.theme)) prefs.theme = 'claro';

const dialog = $('detalle-receta');
const settings = $('ajustes');
const welcomeText = 'Bienvenido a SAVORA. Una experiencia para todos los sentidos. Explora recetas deliciosas, saludables y tradicionales del Perú. Puedes abrir el recetario, guardar favoritos o cocinar paso a paso con SAVORA. En Accesibilidad, ajusta el tamaño de letra, el contraste y la velocidad de lectura.';
const catalog = { category: 'todas', region: '', visible: 6 };
const openers = new WeakMap();
let activeRecipe = null;
let lastRecipe = null;
let guidedStep = -1;
let shoppingItems = [];
let sectionToRead = '';

function setMediaFallback(img, fallback) {
  img.hidden = true;
  if (fallback) fallback.hidden = false;
}
function recipeMedia(recipe, styles = '', loading = 'lazy') {
  const figure = el('figure', `media ${styles}`.trim());
  const fallback = el('div', 'media-fallback');
  fallback.innerHTML = icon('plate');
  fallback.append(el('span', '', 'Fotografía no disponible'));
  figure.append(fallback);
  if (!recipe.photo) return figure;
  fallback.hidden = true;
  const img = el('img');
  img.alt = recipe.photo.alt;
  img.loading = loading;
  img.decoding = 'async';
  img.width = 960;
  img.height = 600;
  let retried = false;
  img.addEventListener('error', () => {
    if (recipe.photo.full && !retried) {
      retried = true;
      img.src = recipe.photo.full;
    } else {
      setMediaFallback(img, fallback);
    }
  });
  img.src = recipe.photo.src;
  figure.append(img);
  return figure;
}
function recipeMeta(recipe) {
  return [['clock', `${recipe.time} min`], ['people', `${recipe.serves} porciones`], ['level', difficulty[recipe.difficulty]]].map(([symbol, text]) => {
    const meta = el('span');
    meta.innerHTML = icon(symbol);
    meta.append(document.createTextNode(text));
    return meta;
  });
}
function syncSave(node, recipe) {
  const saved = favorites.has(recipe.id);
  node.dataset.save = recipe.id;
  node.setAttribute('aria-pressed', String(saved));
  node.setAttribute('aria-label', `${saved ? 'Quitar de favoritos' : 'Guardar en favoritos'}: ${recipe.name}`);
  node.title = saved ? 'Quitar de favoritos' : 'Guardar en favoritos';
}
function makeCard(recipe, index) {
  const card = el('article', 'recipe-card');
  const media = recipeMedia(recipe, '', index < 3 ? 'eager' : 'lazy');
  const save = button('', 'btn-icon recipe-fav', 'bookmark');
  syncSave(save, recipe);
  const body = el('div', 'recipe-body');
  body.append(el('p', 'recipe-tag', recipe.tag), el('h3', 'recipe-title', recipe.name), el('p', 'recipe-description', recipe.description));
  const meta = el('div', 'recipe-meta');
  meta.append(...recipeMeta(recipe));
  const open = button('Ver receta', 'btn-link recipe-open');
  open.insertAdjacentHTML('beforeend', icon('arrow'));
  open.dataset.recipe = recipe.id;
  open.setAttribute('aria-label', `Ver receta: ${recipe.name}`);
  open.setAttribute('aria-haspopup', 'dialog');
  body.append(meta, open);
  card.append(media, save, body);
  return card;
}

function catalogMatches() {
  const query = normalize($('buscar').value);
  const terms = query.split(' ').filter((word) => word && !['de', 'del', 'y', 'con', 'la', 'el', 'las', 'los'].includes(word));
  const matches = recipes.filter((recipe) => {
    if (catalog.region && recipe.region !== catalog.region) return false;
    if (catalog.category === 'saludables' && recipe.group !== 'v') return false;
    if (catalog.category === 'peruana' && recipe.group !== 't') return false;
    if (filters[catalog.category] && !recipe.categories.includes(filters[catalog.category])) return false;
    return terms.every((term) => recipe.search.includes(term));
  });
  const sort = $('orden').value;
  if (sort === 'nombre') matches.sort((a, b) => collator.compare(a.name, b.name));
  if (sort === 'tiempo') matches.sort((a, b) => a.time - b.time || collator.compare(a.name, b.name));
  if (sort === 'dificultad') matches.sort((a, b) => levels[a.difficulty] - levels[b.difficulty] || a.time - b.time);
  return matches;
}
function renderCatalog(focusAfter) {
  const matches = catalogMatches();
  const grid = $('resultados');
  grid.replaceChildren(...matches.slice(0, catalog.visible).map(makeCard));
  const total = matches.length;
  const scope = catalog.region ? ` en ${regions[catalog.region]}` : '';
  announce('resultados-estado', total === 0 ? `No se encontraron recetas${scope}.` : `${Math.min(total, catalog.visible)} de ${total} ${total === 1 ? 'receta' : 'recetas'}${scope}`);
  $('sin-resultados').hidden = total > 0;
  $('mas-recetas').hidden = total <= catalog.visible;
  $('limpiar-filtros').hidden = catalog.category === 'todas' && !catalog.region && !$('buscar').value && $('orden').value === 'destacadas';
  for (const node of $$('[data-filter]')) node.setAttribute('aria-pressed', String(node.dataset.filter === catalog.category));
  if (typeof focusAfter === 'number') grid.children[focusAfter]?.querySelector('[data-recipe]')?.focus();
}
function setCategory(category, region = '', resetSearch = false) {
  catalog.category = category;
  catalog.region = region;
  catalog.visible = 6;
  if (resetSearch) { $('buscar').value = ''; $('orden').value = 'destacadas'; }
  renderCatalog();
}
function gotoCatalog(category, region = '') {
  setCategory(category, region, true);
  $('titulo-recetas').focus({ preventScroll: true });
  $('recetas').scrollIntoView();
  navState('#recetas');
}

function renderFavorites() {
  const list = $('favoritos-lista');
  list.replaceChildren();
  $('favoritos-mensaje').textContent = favorites.size ? `${favorites.size} ${favorites.size === 1 ? 'receta guardada' : 'recetas guardadas'} en tu colección.` : 'Guarda las recetas que quieras volver a preparar con el icono de marcador.';
  for (const id of favorites) {
    const recipe = byId.get(id);
    const item = el('li');
    const open = button(recipe.name, 'btn-link');
    open.dataset.recipe = id;
    open.setAttribute('aria-haspopup', 'dialog');
    const remove = button('', 'btn-icon', 'close');
    remove.dataset.remove = id;
    remove.setAttribute('aria-label', `Quitar de favoritos: ${recipe.name}`);
    item.append(open, remove);
    list.append(item);
  }
}
function toggleFavorite(recipe, source) {
  const removing = favorites.has(recipe.id);
  const oldPosition = [...$('favoritos-lista').children].indexOf(source.closest('li'));
  if (removing) favorites.delete(recipe.id);
  else favorites.add(recipe.id);
  const persisted = saveLocal('favoritos', [...favorites]);
  for (const node of $$('[data-save]').filter((item) => item.dataset.save === recipe.id)) syncSave(node, recipe);
  renderFavorites();
  const text = `${recipe.name}: ${removing ? 'eliminada de favoritos' : 'guardada en favoritos'}.${persisted ? '' : ' El cambio solo se conservará en esta sesión.'}`;
  announce(dialog.open ? 'detalle-estado' : 'mensaje-global', text);
  if (oldPosition >= 0) {
    const items = $$('#favoritos-lista [data-remove]');
    (items[Math.min(oldPosition, items.length - 1)] || $('titulo-favoritos')).focus();
  }
}

function renderPlan() {
  const sorted = [...recipes].sort((a, b) => collator.compare(a.name, b.name));
  days.forEach((day, index) => {
    const row = el('div', 'plan-day');
    const label = el('label', '', day);
    label.htmlFor = `dia-${index}`;
    const select = el('select', 'field');
    select.id = label.htmlFor;
    select.append(new Option('Sin receta', ''));
    sorted.forEach((recipe) => select.append(new Option(recipe.name, recipe.id)));
    select.value = week[index];
    const open = button('', 'btn-icon', 'plate');
    open.setAttribute('aria-label', `Consultar la receta del ${day.toLowerCase()}`);
    open.setAttribute('aria-haspopup', 'dialog');
    open.title = 'Consultar ingredientes';
    open.dataset.recipe = select.value;
    open.disabled = !select.value;
    select.addEventListener('change', () => {
      week[index] = select.value;
      open.dataset.recipe = select.value;
      open.disabled = !select.value;
      const persisted = saveLocal('semana', week);
      shoppingItems = [];
      if (speech.scope === 'shopping') stopSpeech();
      $('lista-compras').hidden = true;
      $('lista-escuchar').disabled = true;
      announce('lista-estado', `Menú actualizado.${persisted ? '' : ' Se conserva solo en esta sesión.'} Pulsa Generar lista para reunir los ingredientes.`);
    });
    row.append(label, select, open);
    $('plan-dias').append(row);
  });
  if (week.some(Boolean)) announce('lista-estado', 'Menú recuperado. Genera la lista para consultar los ingredientes.');
}
function generateList() {
  const ingredients = new Map();
  for (const id of week.filter(Boolean)) {
    for (const item of byId.get(id).ingredients) {
      const key = `${normalize(item.name)}:${item.unit}`;
      if (ingredients.has(key)) ingredients.get(key).amount += item.amount;
      else ingredients.set(key, { ...item });
    }
  }
  shoppingItems = [...ingredients.values()].sort((a, b) => collator.compare(a.name, b.name));
  const list = $('lista-compras');
  list.replaceChildren(...shoppingItems.map((item) => el('li', '', ingredientText(item))));
  list.hidden = !shoppingItems.length;
  $('lista-escuchar').disabled = !shoppingItems.length;
  announce('lista-estado', shoppingItems.length ? `${shoppingItems.length} ingredientes para ${week.filter(Boolean).length} días. Cantidades según las porciones de cada receta.` : 'Tu semana aún no tiene recetas. Elige al menos una para preparar la lista.');
}

const synth = typeof SpeechSynthesisUtterance === 'function' ? window.speechSynthesis : null;
const speech = { token: 0, state: 'idle', scope: '', utterance: null, last: null };

function refreshSpeechUI() {
  const active = speech.state !== 'idle';
  $('bienvenida').querySelector('span').textContent = active && speech.scope === 'welcome' ? 'Detener bienvenida' : 'Escuchar bienvenida';
  $('lista-parar').hidden = !active || speech.scope !== 'shopping';
  $('respuesta-parar').disabled = !active;
}
function speechStatus(scope, message, problem = false) {
  if (scope === 'savi' && !problem) return;
  const target = { welcome: 'estado-bienvenida', recipe: 'guia-estado', guide: 'guia-estado', settings: 'ajustes-estado', shopping: 'lista-estado', assistant: 'asistente-estado' }[scope] || 'mensaje-global';
  if (target === 'estado-bienvenida') $(target).hidden = !problem;
  announce(target, message);
  if (target === 'estado-bienvenida' && !problem) announce('mensaje-global', message);
}
function stopSpeech() {
  speech.token++;
  if (synth) {
    synth.cancel();
    if (synth.paused) synth.resume();
  }
  speech.state = 'idle';
  speech.scope = '';
  speech.utterance = null;
  refreshSpeechUI();
}
function spokenChunks(line) {
  let text = line.replace(/(\d+)\s*°C/g, '$1 grados Celsius').replace(/(\d+) kcal/g, '$1 kilocalorías').replace(/(\d+) min\b/g, '$1 minutos').trim();
  const chunks = [];
  while (text.length > 175) {
    let cut = text.lastIndexOf('. ', 175) + 1;
    if (cut < 55) cut = text.lastIndexOf(' ', 175);
    if (cut < 1) cut = 175;
    chunks.push(text.slice(0, cut));
    text = text.slice(cut).trim();
  }
  if (text) chunks.push(text);
  return chunks;
}
function speak(lines, scope, completed, onLine) {
  const parts = (Array.isArray(lines) ? lines : [lines]).flatMap((line, index) => line.split('\n').flatMap(spokenChunks).map((text, chunk) => ({ text, index, first: chunk === 0 })));
  stopSpeech();
  if (!parts.length) return false;
  if (!synth) {
    speechStatus(scope, 'Este navegador no ofrece lectura por voz. Puedes leer el contenido en pantalla.', true);
    return false;
  }
  speech.last = { lines, scope, onLine };
  speech.state = 'speaking';
  speech.scope = scope;
  const token = speech.token;
  const voices = synth.getVoices();
  const selected = voices.find((voice) => voice.lang.toLowerCase().replace('_', '-') === 'es-pe')
    || voices.find((voice) => /^es[-_]/i.test(voice.lang) && voice.localService)
    || voices.find((voice) => /^es\b/i.test(voice.lang));
  let index = 0;
  refreshSpeechUI();
  speechStatus(scope, 'Leyendo.');

  // One utterance at a time keeps ingredients and steps distinctly paced.
  function next() {
    if (token !== speech.token) return;
    if (index >= parts.length) {
      speech.utterance = null;
      speech.state = 'idle';
      speech.scope = '';
      refreshSpeechUI();
      speechStatus(scope, 'Lectura finalizada.');
      if (completed) completed();
      return;
    }
    const part = parts[index++];
    if (part.first && onLine) onLine(part.index);
    const message = new SpeechSynthesisUtterance(part.text);
    message.lang = selected?.lang || 'es-PE';
    if (selected) message.voice = selected;
    message.rate = prefs.rate;
    message.onend = next;
    message.onerror = (event) => {
      if (token !== speech.token) return;
      stopSpeech();
      if (!['canceled', 'interrupted'].includes(event.error)) speechStatus(scope, 'No se pudo reproducir la voz. Revisa el audio o usa la versión escrita.', true);
    };
    speech.utterance = message;
    try { synth.speak(message); }
    catch {
      stopSpeech();
      speechStatus(scope, 'La lectura no está disponible. El contenido escrito sigue disponible.', true);
    }
  }
  next();
  return true;
}

function voiceControl(action, statusId = '') {
  const report = (text) => {
    if (statusId) announce(statusId, text);
    else speechStatus(speech.scope, text);
    return text;
  };
  if (action === 'detener') {
    stopSpeech();
    return report('Lectura detenida.');
  }
  if (action === 'pausa' && synth && speech.state !== 'idle') {
    synth.pause();
    speech.state = 'paused';
    return report('Narración en pausa.');
  }
  if (action === 'continuar' && synth && speech.state === 'paused') {
    synth.resume();
    speech.state = 'speaking';
    return report('Narración reanudada.');
  }
  if (action === 'repetir' && speech.last) {
    const last = speech.last;
    speak(last.lines, ['recipe', 'guide'].includes(last.scope) && !dialog.open ? 'settings' : last.scope, null, dialog.open ? last.onLine : null);
    return report('Repitiendo la última lectura.');
  }
  return report(action === 'continuar' ? 'No hay una narración en pausa.' : 'No hay una lectura activa.');
}

function showGuide(open = true, moveFocus = false) {
  $('guia').hidden = !open;
  $('abrir-guia').setAttribute('aria-expanded', String(open));
  if (open && moveFocus) $('guia-titulo').focus();
}
function markStep() {
  $$('#detalle-pasos li').forEach((line, index) => {
    if (index === guidedStep) line.setAttribute('aria-current', 'step');
    else line.removeAttribute('aria-current');
  });
}
function runGuide(action, hear) {
  const recipe = activeRecipe;
  if (!recipe) return 'Abre primero una receta.';
  const startPrompt = 'Cuando estés listo, elige Comenzar preparación.';
  let text = '';
  let lines;
  if (action === 'ingredientes' || (action === 'repetir' && guidedStep < 0)) {
    guidedStep = -1;
    text = `Ingredientes para ${recipe.serves} porciones de ${recipe.name}. ${startPrompt}`;
    lines = [`Ingredientes para ${recipe.serves} porciones de ${recipe.name}.`, ...recipe.ingredients.map((item) => ingredientText(item, true)), '¿Empezamos a cocinar? Elige Comenzar preparación cuando estés listo.'];
  } else if (action === 'detener') {
    stopSpeech();
    guidedStep = -1;
    text = 'Guía detenida. Puedes volver a leer los ingredientes o empezar de nuevo.';
  } else {
    if (action === 'comenzar') guidedStep = 0;
    if (action === 'siguiente') guidedStep = Math.min(recipe.steps.length, guidedStep + 1);
    if (action === 'anterior') guidedStep = Math.max(0, guidedStep - 1);
    if (guidedStep === recipe.steps.length && action === 'repetir') guidedStep--;
    if (guidedStep >= recipe.steps.length) {
      text = '¡Terminaste la receta! Buen provecho. ¿Quieres escuchar de nuevo el último paso? Elige Repetir instrucción.';
    } else {
      text = `Paso ${guidedStep + 1} de ${recipe.steps.length}. ${recipe.steps[guidedStep]}`;
    }
    lines = [text];
  }
  markStep();
  announce('guia-paso', text);
  if (hear && lines) speak(lines, 'guide');
  else {
    if ((speech.scope === 'guide' || speech.scope === 'recipe') && speech.state !== 'idle') stopSpeech();
    announce('guia-estado', '');
  }
  return text;
}

function showModal(modal, source, heading) {
  if (!modal.open) {
    openers.set(modal, source || document.activeElement);
    modal.showModal();
  }
  modal.scrollTop = 0;
  heading.focus({ preventScroll: true });
}
function openRecipe(recipe, source, command = '', hear = false) {
  if (!recipe) return;
  activeRecipe = recipe;
  lastRecipe = recipe;
  guidedStep = -1;
  announce('detalle-titulo', recipe.name);
  announce('detalle-categoria', recipe.tag);
  announce('detalle-descripcion', recipe.description);
  announce('detalle-consejo', recipe.tip);
  announce('detalle-estado', '');
  announce('guia-estado', '');
  announce('guia-paso', `Guía de ${recipe.name}: lee los ingredientes o elige Comenzar preparación.`);
  $('detalle-meta').replaceChildren(...recipeMeta(recipe));
  $('detalle-foto').replaceChildren(recipeMedia(recipe, 'dialog-img', 'eager'));
  $('detalle-ingredientes').replaceChildren(...recipe.ingredients.map((item) => el('li', '', ingredientText(item))));
  $('detalle-pasos').replaceChildren(...recipe.steps.map((step) => el('li', '', step)));
  $('detalle-alternativa').hidden = !recipe.alternative;
  $('detalle-alternativa').textContent = recipe.alternative ? `Alternativa: ${recipe.alternative}` : '';
  $('detalle-nutricion').hidden = !recipe.nutrition;
  announce('detalle-nutri-texto', recipe.nutrition || '');
  $('detalle-credito').hidden = !recipe.photo;
  $('detalle-credito').replaceChildren();
  if (recipe.photo) {
    const credit = el('a', '', `Fotografía: ${recipe.photo.author}. Ver fuente y licencia`);
    credit.href = recipe.photo.source;
    $('detalle-credito').append(credit);
  }
  syncSave($('detalle-guardar'), recipe);
  showGuide(Boolean(command));
  showModal(dialog, source, $('detalle-titulo'));
  if (command) runGuide(command, hear);
}

function readRecipe() {
  if (!activeRecipe) return;
  const recipe = activeRecipe;
  showGuide(true);
  guidedStep = -1;
  markStep();
  announce('guia-paso', 'Lectura completa: presentación, ingredientes y pasos. Para seguir a tu ritmo, usa Comenzar preparación.');
  const firstStepLine = recipe.ingredients.length + 3;
  speak([
    `${recipe.name}. ${recipe.description} ${recipe.time} minutos. ${recipe.serves} porciones. Dificultad ${difficulty[recipe.difficulty]}.`,
    'Ingredientes.', ...recipe.ingredients.map((item) => ingredientText(item, true)),
    'Preparación.', ...recipe.steps.map((step, i) => `Paso ${i + 1}. ${step}`), `Consejo. ${recipe.tip}`
  ], 'recipe', () => announce('guia-paso', 'Terminó la lectura. Puedes repetir la última instrucción o elegir otro paso.'), (line) => {
    const step = line - firstStepLine;
    if (step >= 0 && step < recipe.steps.length) {
      guidedStep = step;
      markStep();
      announce('guia-paso', `Leyendo paso ${step + 1} de ${recipe.steps.length}.`);
    }
  });
}

function applyPrefs(persist = true) {
  document.documentElement.style.fontSize = `${prefs.size}%`;
  document.documentElement.dataset.theme = prefs.theme;
  document.documentElement.dataset.grande = String(prefs.large);
  $('letra-valor').value = `${prefs.size}%`;
  $('letra-menos').disabled = prefs.size <= 90;
  $('letra-mas').disabled = prefs.size >= 150;
  $('tema-oscuro').setAttribute('aria-pressed', String(prefs.theme === 'oscuro'));
  $('tema-contraste').setAttribute('aria-pressed', String(prefs.theme === 'contraste'));
  $('botones-grandes').setAttribute('aria-pressed', String(prefs.large));
  $('velocidad').value = prefs.rate;
  $('velocidad-valor').value = `${number.format(prefs.rate)}×`;
  syncNavigationLayout();
  if (persist && !saveLocal('ajustes', prefs)) announce('ajustes-estado', 'Los ajustes se aplicaron, pero no se pueden conservar al cerrar esta página.');
}
function sectionReadingText() {
  const targetY = Math.min(240, innerHeight * .35);
  const sections = $$('main > section');
  const active = sections.find((section) => {
    const bounds = section.getBoundingClientRect();
    return bounds.top <= targetY && bounds.bottom > targetY;
  }) || sections.find((section) => section.getBoundingClientRect().top > 0) || sections[0];
  if (active.id === 'inicio') return welcomeText;
  return $$('h2, h3, .intro, .region-copy p, .tips-list summary, .tips-list details[open] p', active)
    .map((node) => node.textContent.trim()).join('. ').slice(0, 3200);
}

const commands = {
  'lee los ingredientes': 'ingredientes', 'leer ingredientes': 'ingredientes', ingredientes: 'ingredientes',
  'comenzar preparacion': 'comenzar', 'comenzar la preparacion': 'comenzar', 'empezar preparacion': 'comenzar',
  siguiente: 'siguiente', 'siguiente paso': 'siguiente', 'paso siguiente': 'siguiente',
  anterior: 'anterior', 'paso anterior': 'anterior', repetir: 'repetir', 'repetir paso': 'repetir', 'repetir instruccion': 'repetir',
  pausa: 'pausa', pausar: 'pausa', continuar: 'continuar', reanudar: 'continuar',
  detener: 'detener', 'detener receta': 'detener', 'detener la receta': 'detener', 'detener voz': 'detener',
  'volver al menu': 'menu', 'regresar al menu': 'menu', 'abrir el recetario': 'menu'
};
function cleanQuestion(value) {
  return normalize(value).replace(/^savora\b\s*/, '').replace(/^por favor\s+|\s+por favor$/g, '');
}
function commandFrom(value) {
  const key = cleanQuestion(value);
  return Object.hasOwn(commands, key) ? commands[key] : '';
}
function matchTitle(query) {
  let match = null;
  let longest = 0;
  for (const recipe of recipes) {
    for (const key of recipe.titleKeys) {
      if (key.length > longest && phrase(query, key)) { match = recipe; longest = key.length; }
    }
  }
  return match;
}
const tokenMatches = (a, b) => a === b || `${a}s` === b || `${b}s` === a || `${a}es` === b || `${b}es` === a;
const ingredientStops = new Set('del una con para sin por los las poco mucha cocido cocida cocidos cocidas crudo cruda molida molido limpio limpia picada picado fresca fresco rallado apto apta consumo tostada tostado triturado reducido trozos entero fria frio verde seco seca negra en casa solo tres tengo receta recetas saludable saludables salsa preparar comida cocinar aceite agua sal'.split(' '));
const ingredientTokens = new Map(recipes.map((recipe) => [recipe.id, [...new Set(recipe.ingredients.flatMap(({ name }) => normalize(name).split(' ')))]]));
const vocabulary = [...new Set([...ingredientTokens.values()].flat())].filter((term) => term.length >= 3 && !ingredientStops.has(term));

function suggestions(matches, label) {
  if (!matches.length) return { text: 'No encontré recetas para esa combinación en el recetario. Prueba un solo ingrediente, el nombre de un plato o una categoría como desayunos.' };
  const picks = matches.slice(0, 4);
  return { text: `${label}\n${picks.map((recipe) => `${recipe.name}, ${recipe.time} minutos`).join('\n')}${matches.length > picks.length ? `\nHay ${matches.length} opciones en total.` : ''}`, picks };
}
function answerQuestion(query) {
  if (/^(hola|buenos dias|buenas tardes|buenas noches)( savora)?$/.test(query)) {
    return { text: '¡Hola! Soy SAVORA. Puedes preguntarme por los ingredientes del lomo saltado, pedirme ideas para el desayuno o decir «Quiero preparar arroz con pollo».' };
  }
  if (/^(ayuda|que puedes hacer|como funciona|comandos)$/.test(query)) {
    return { text: 'Busco en el recetario de SAVORA. Puedes preguntar por ingredientes, tiempo, dificultad, porciones o consejos. Para seguir los pasos, di «Quiero preparar» y el nombre del plato.' };
  }
  const direct = matchTitle(query);
  const contextRequest = /^(?:y )?(?:cuanto (?:tiempo )?(?:tarda|demora|toma)(?: en (?:hacerse|prepararse))?|cual es (?:el tiempo|la dificultad)|como se prepara|como lo preparo|que (?:ingredientes (?:lleva|necesito)|lleva)|es dificil|cuantas porciones(?: rinde)?|dame un consejo|alguna alternativa)$/.test(query);
  const recipe = direct || (contextRequest ? lastRecipe : null);
  if (/\b(?:alergia|alergico|alergica|intolerancia|celiaquia)\b/.test(query) || (!recipe && /\bsin\b/.test(query))) {
    return { text: 'Puedo mostrarte las listas de ingredientes y las alternativas registradas, pero no puedo verificar restricciones ni contaminación cruzada. Consulta la ficha y revisa las etiquetas de los productos.', picks: recipe ? [recipe] : [] };
  }
  if (recipe) {
    lastRecipe = recipe;
    const picks = [recipe];
    if (/\b(?:quiero (?:preparar|cocinar|hacer)|guiame|guia para|cocina con savora)\b/.test(query)) {
      return { text: `Abrí Cocina con SAVORA para ${recipe.name}. Primero tienes los ingredientes. Elige Comenzar preparación cuando estés listo.`, picks, open: recipe, action: 'ingredientes' };
    }
    if (/ingredientes?|que necesito|que lleva/.test(query)) return { text: `Ingredientes de ${recipe.name} para ${recipe.serves} porciones:\n${recipe.ingredients.map((item) => ingredientText(item, true)).join('\n')}`, picks };
    if (/cuanto.*(?:tiempo|demora|tarda|toma)|tiempo|minutos|demora|tarda|duracion/.test(query)) return { text: `${recipe.name} toma aproximadamente ${recipe.time} minutos. Rinde ${recipe.serves} porciones.`, picks };
    if (/dificultad|dificil|facil|complicad/.test(query)) return { text: `La dificultad de ${recipe.name} es ${difficulty[recipe.difficulty].toLowerCase()}.`, picks };
    if (/porcion|rinde|para cuantas personas/.test(query)) return { text: `${recipe.name} rinde ${recipe.serves} porciones.`, picks };
    if (/nutricion|caloria|proteina/.test(query)) return { text: recipe.nutrition ? `${recipe.name}: ${recipe.nutrition} Es una estimación.` : `La ficha de ${recipe.name} no incluye una estimación nutricional. Puedo decirte qué ingredientes lleva.`, picks };
    if (/consejo|recomiend|recomendacion|menos azucar|alternativa|sustitu/.test(query)) return { text: `${recipe.name}. ${recipe.tip}${recipe.alternative ? ` Alternativa: ${recipe.alternative}` : ''}`, picks };
    if (/prepar|cocinar|como se hace|como hago|pasos?/.test(query)) return { text: `Así se prepara ${recipe.name}:\n${recipe.steps.map((step, i) => `${i + 1}. ${step}`).join('\n')}`, picks };
    return { text: `${recipe.name}. ${recipe.description} ${recipe.time} minutos, ${recipe.serves} porciones, dificultad ${difficulty[recipe.difficulty].toLowerCase()}.`, picks };
  }
  const wantedRegion = ['costa', 'sierra', 'selva'].find((place) => phrase(query, place) || (place === 'selva' && /amazonia|amazonica/.test(query)));
  const healthy = /saludabl|\bvital\b/.test(query);
  const economical = /presupuesto|economi|barat|ahorr/.test(query);
  const type = /desayuno/.test(query) ? 'd' : /almuerzo/.test(query) ? 'a' : /\bcenas?\b/.test(query) ? 'c' : /postre|antojito|dulce/.test(query) ? 'p' : /\bbebida|jugo|refresco/.test(query) ? 'b' : /snack|merienda/.test(query) ? 's' : '';
  const typical = /comida peruana|platos tradicionales|platos tipicos/.test(query);
  const wanted = [...new Set(query.split(' ').filter((word) => !ingredientStops.has(word) && vocabulary.some((term) => tokenMatches(term, word))))];
  if (wantedRegion || healthy || economical || type || typical || wanted.length) {
    const matches = recipes.filter((item) => (!wantedRegion || item.region === wantedRegion)
      && (!healthy || item.group === 'v') && (!economical || item.budget) && (!typical || item.group === 't')
      && (!type || item.categories.includes(type)) && wanted.every((term) => ingredientTokens.get(item.id).some((word) => tokenMatches(term, word))));
    const label = wantedRegion ? `Recetas de ${regions[wantedRegion]} en el recetario:` : economical ? 'Ideas económicas del recetario:' : 'Estas recetas pueden servirte:';
    return suggestions(matches, label);
  }
  return { text: 'No encontré un plato o una consulta que reconozca. Prueba con «ingredientes de la causa limeña», «recetas con quinua» o «platos de la selva». Solo respondo con información del recetario local.' };
}

let latestAnswer = '';
function chatMessage(text, user = false, picks = []) {
  const log = $('chat');
  const bubble = el('div', user ? 'chat-msg is-user' : 'chat-msg');
  bubble.append(el('strong', '', user ? 'Tú' : 'SAVORA'), el('p', '', text));
  if (picks.length) {
    const actions = el('div', 'controls chat-tools');
    for (const recipe of picks) {
      const open = button(picks.length === 1 ? 'Ver receta' : recipe.name, 'btn-outline');
      open.dataset.recipe = recipe.id;
      open.setAttribute('aria-label', `Ver receta: ${recipe.name}`);
      open.setAttribute('aria-haspopup', 'dialog');
      actions.append(open);
      if (picks.length === 1) {
        const guide = button('Cocina con SAVORA', 'btn-outline');
        guide.dataset.recipe = recipe.id;
        guide.dataset.cook = 'ingredientes';
        guide.setAttribute('aria-label', `Cocina con SAVORA: ${recipe.name}`);
        guide.setAttribute('aria-haspopup', 'dialog');
        actions.append(guide);
      }
    }
    bubble.append(actions);
  }
  log.append(bubble);
  log.scrollTop = log.scrollHeight;
  if (!user) {
    latestAnswer = text;
    $('respuesta-oir').disabled = false;
  }
}

function returnToMenu() {
  stopListening();
  stopSpeech();
  if (dialog.open) { openers.delete(dialog); dialog.close(); }
  gotoCatalog('todas');
}
function askAssistant(text, viaVoice, source) {
  text = text.trim().slice(0, 260);
  if (!text) { announce('asistente-estado', 'Escribe una pregunta o activa el micrófono.'); return; }
  chatMessage(text, true);
  const action = commandFrom(text);
  if (action === 'menu') {
    chatMessage('Volvemos al recetario.');
    returnToMenu();
    return;
  }
  if (['pausa', 'continuar', 'detener'].includes(action)) {
    chatMessage(voiceControl(action, 'asistente-estado'));
    return;
  }
  if (action) {
    if (lastRecipe) {
      const recipe = lastRecipe;
      chatMessage(`Guía de ${recipe.name}. Puedes usar el comando o el botón correspondiente en la ficha.`, false, [recipe]);
      openRecipe(recipe, source, action, viaVoice);
    } else {
      const reply = 'Primero dime el nombre de un plato: por ejemplo, «Quiero preparar una causa limeña».';
      chatMessage(reply);
      if (viaVoice) speak(reply, 'assistant');
    }
    return;
  }
  const reply = answerQuestion(cleanQuestion(text));
  chatMessage(reply.text, false, reply.picks);
  if (reply.open) openRecipe(reply.open, source, reply.action, viaVoice);
  else if (viaVoice) speak(reply.text, 'assistant');
  else announce('asistente-estado', '');
}
function askGuide(text, viaVoice) {
  const action = commandFrom(text);
  if (action === 'menu') returnToMenu();
  else if (action === 'pausa' || action === 'continuar') voiceControl(action, 'guia-estado');
  else if (action) runGuide(action, viaVoice);
  else {
    const help = 'Puedes decir o escribir: leer ingredientes, comenzar preparación, siguiente, anterior, repetir, pausa, continuar, detener o volver al menú.';
    announce('guia-estado', help);
    if (viaVoice && speech.state === 'idle') speak(help, 'guide', () => announce('guia-estado', help));
  }
}

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let microphone = null;
function micUI(node, active) {
  node.setAttribute('aria-pressed', String(active));
  node.querySelector('span').textContent = active ? 'Dejar de escuchar' : node.id === 'hablar' ? 'Hablar con SAVORA' : 'Hablar';
}
function stopListening() {
  if (!microphone) return;
  const session = microphone;
  microphone = null;
  micUI(session.node, false);
  announce(session.status, 'Micrófono apagado.');
  try { session.api.abort(); } catch { /* Already closed by the browser. */ }
}
function listen(node, status, fallback, onQuestion) {
  if (microphone) {
    const same = microphone.node === node;
    stopListening();
    if (same) { announce(status, 'Micrófono detenido. Puedes escribir o activarlo de nuevo.'); return; }
  }
  if (!Recognition) {
    announce(status, 'El reconocimiento de voz no está disponible en este navegador. Escribe tu consulta o usa los botones.');
    fallback.focus();
    return;
  }
  if (synth && speech.state === 'speaking') {
    synth.pause();
    speech.state = 'paused';
  }
  let api;
  try { api = new Recognition(); }
  catch {
    announce(status, 'No se pudo activar el micrófono. Puedes escribir.');
    fallback.focus();
    return;
  }
  const session = { api, node, status };
  microphone = session;
  let heard = '';
  api.lang = 'es-PE';
  api.continuous = false;
  api.interimResults = false;
  api.maxAlternatives = 1;
  api.onstart = () => {
    if (microphone === session) announce(status, 'Escuchando. Di tu pregunta o comando.');
  };
  api.onresult = (event) => {
    if (microphone !== session) return;
    heard = Array.from(event.results).filter((result) => result.isFinal).map((result) => result[0].transcript).join(' ').trim();
    announce(status, 'Procesando la consulta…');
  };
  api.onerror = (event) => {
    if (microphone !== session) return;
    stopListening();
    const errors = {
      'not-allowed': 'No hay permiso para usar el micrófono.', 'service-not-allowed': 'El navegador no permite el servicio de reconocimiento.',
      'audio-capture': 'No se encontró un micrófono disponible.', network: 'El navegador no pudo conectarse a su servicio de voz.',
      'no-speech': 'No se detectaron palabras.'
    };
    announce(status, `${errors[event.error] || 'No se pudo reconocer la voz.'} Puedes escribir o volver a intentarlo.`);
    if (document.activeElement === node && ['not-allowed', 'service-not-allowed', 'audio-capture'].includes(event.error)) fallback.focus();
  };
  api.onend = () => {
    if (microphone !== session) return;
    microphone = null;
    micUI(node, false);
    if (heard) {
      announce(status, 'Micrófono apagado. Puedes activarlo para otra consulta.');
      onQuestion(heard);
    } else announce(status, 'No se detectó una consulta. Puedes escribir o probar otra vez.');
  };
  try {
    micUI(node, true);
    announce(status, 'Activando micrófono…');
    api.start();
  } catch {
    stopListening();
    announce(status, 'No se pudo iniciar el micrófono. Puedes escribir tu consulta.');
    fallback.focus();
  }
}

// Keep keyboard focus with the action that opened each native dialog.
for (const modal of [dialog, settings]) {
  modal.addEventListener('close', () => {
    if (modal === dialog) {
      stopListening();
      if (['recipe', 'guide'].includes(speech.scope)) stopSpeech();
      activeRecipe = null;
    }
    const source = openers.get(modal);
    openers.delete(modal);
    if (source?.isConnected) source.focus({ preventScroll: true });
    else if (source) $('titulo-recetas').focus({ preventScroll: true });
  });
  modal.addEventListener('click', (event) => {
    if (event.target !== modal) return;
    const bounds = modal.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) modal.close();
  });
}
const menu = $('menu');
const menuButton = $('menu-boton');
function syncNavigationLayout() {
  const header = menu.closest('header');
  const compact = innerWidth <= Math.max(960, 970 * prefs.size / 100 + (prefs.large ? 40 : 0));
  if (header.classList.contains('compact') !== compact) {
    header.classList.toggle('compact', compact);
    setMenu(false);
  }
}
function setMenu(expanded) {
  menu.classList.toggle('is-open', expanded);
  menuButton.setAttribute('aria-expanded', String(expanded));
  menuButton.setAttribute('aria-label', expanded ? 'Cerrar menú' : 'Abrir menú');
  menuButton.innerHTML = icon(expanded ? 'close' : 'menu');
}
function navState(href) {
  for (const link of $$('a', menu)) {
    if (link.getAttribute('href') === href) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
menu.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); menuButton.focus(); }
});
menuButton.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });
window.addEventListener('hashchange', () => navState(location.hash || '#inicio'));
window.addEventListener('resize', syncNavigationLayout, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) stopListening(); });

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  if (!event.target.closest('.site-header') && menu.classList.contains('is-open')) setMenu(false);
  const target = event.target.closest('button, a');
  if (!target || target.disabled) return;
  if (target.dataset.close) $(target.dataset.close).close();
  if (target.dataset.recipe) openRecipe(byId.get(target.dataset.recipe), target, target.dataset.cook);
  if (target.dataset.save) toggleFavorite(byId.get(target.dataset.save), target);
  if (target.dataset.remove) toggleFavorite(byId.get(target.dataset.remove), target);
  if (target.dataset.filter) setCategory(target.dataset.filter);
  if (target.dataset.guide) runGuide(target.dataset.guide, true);
  if (target.dataset.voice) voiceControl(target.dataset.voice, target.closest('#ajustes') ? 'ajustes-estado' : 'guia-estado');
  if (target.dataset.jumpFilter || target.dataset.region) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    gotoCatalog(target.dataset.jumpFilter || 'peruana', target.dataset.region || '');
  }
  if (menu.contains(target) && target.matches('a')) {
    const hash = target.getAttribute('href');
    if (menu.classList.contains('is-open') && !event.metaKey && !event.ctrlKey) {
      setMenu(false);
      const heading = $(hash.slice(1))?.querySelector('h1, h2');
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    }
    navState(hash);
  }
});

$('busqueda').addEventListener('submit', (event) => { event.preventDefault(); catalog.visible = 6; renderCatalog(); });
$('buscar').addEventListener('input', () => { catalog.visible = 6; renderCatalog(); });
$('orden').addEventListener('change', () => { catalog.visible = 6; renderCatalog(); });
$('limpiar-filtros').addEventListener('click', () => { setCategory('todas', '', true); $('buscar').focus(); });
$('mas-recetas').addEventListener('click', () => { const firstNew = catalog.visible; catalog.visible += 6; renderCatalog(firstNew); });

$('escuchar-receta').addEventListener('click', readRecipe);
$('abrir-guia').addEventListener('click', () => {
  const show = $('guia').hidden;
  if (!show) {
    stopListening();
    if (['recipe', 'guide'].includes(speech.scope)) stopSpeech();
  }
  showGuide(show, show);
});
$('bienvenida').addEventListener('click', () => {
  if (speech.scope === 'welcome') voiceControl('detener', 'mensaje-global');
  else speak(welcomeText, 'welcome');
});
$('lista-generar').addEventListener('click', generateList);
$('lista-escuchar').addEventListener('click', () => {
  if (shoppingItems.length) speak(['Lista de compras.', ...shoppingItems.map((item) => ingredientText(item, true))], 'shopping');
});
$('lista-parar').addEventListener('click', () => { voiceControl('detener', 'lista-estado'); $('lista-escuchar').focus(); });
$('plan-dias').addEventListener('submit', (event) => event.preventDefault());

$('chat-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = $('pregunta');
  const text = input.value;
  input.value = '';
  stopListening();
  input.focus();
  askAssistant(text, false, input);
});
$('respuesta-oir').addEventListener('click', () => { if (latestAnswer) speak(latestAnswer, 'assistant'); });
$('respuesta-parar').addEventListener('click', () => {
  voiceControl('detener', 'asistente-estado');
  ($('respuesta-oir').disabled ? $('pregunta') : $('respuesta-oir')).focus();
});
$('hablar').addEventListener('click', (event) => {
  const node = event.currentTarget;
  listen(node, 'asistente-estado', $('pregunta'), (text) => askAssistant(text, true, node));
});
$('guia-hablar').addEventListener('click', (event) => listen(event.currentTarget, 'guia-estado', $('guia-comando'), (text) => askGuide(text, true)));
$('guia-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = $('guia-comando');
  const text = input.value;
  input.value = '';
  stopListening();
  input.focus();
  askGuide(text, false);
});

$('ajustes-abrir').addEventListener('click', (event) => {
  stopListening();
  sectionToRead = sectionReadingText();
  announce('ajustes-estado', speech.state === 'speaking' ? 'Hay una narración en curso.' : speech.state === 'paused' ? 'Hay una narración en pausa.' : '');
  showModal(settings, event.currentTarget, $('ajustes-titulo'));
});
$('letra-menos').addEventListener('click', () => {
  prefs.size = Math.max(90, prefs.size - 10); applyPrefs();
  if ($('letra-menos').disabled) $('letra-mas').focus();
});
$('letra-mas').addEventListener('click', () => {
  prefs.size = Math.min(150, prefs.size + 10); applyPrefs();
  if ($('letra-mas').disabled) $('letra-menos').focus();
});
$('tema-oscuro').addEventListener('click', () => { prefs.theme = prefs.theme === 'oscuro' ? 'claro' : 'oscuro'; applyPrefs(); });
$('tema-contraste').addEventListener('click', () => { prefs.theme = prefs.theme === 'contraste' ? 'claro' : 'contraste'; applyPrefs(); });
$('botones-grandes').addEventListener('click', () => { prefs.large = !prefs.large; applyPrefs(); });
$('velocidad').addEventListener('input', (event) => { prefs.rate = Number(event.target.value); applyPrefs(); });
$('leer-seccion').addEventListener('click', () => {
  if (sectionToRead) speak(sectionToRead, 'settings');
  else announce('ajustes-estado', 'No hay texto para leer en esta sección.');
});
$('ajustes-restablecer').addEventListener('click', () => {
  Object.assign(prefs, { size: 100, theme: 'claro', large: false, rate: .9 });
  announce('ajustes-estado', 'Ajustes restablecidos.');
  applyPrefs();
});

for (const img of $$('main img')) {
  const failed = () => setMediaFallback(img, img.closest('.media')?.querySelector('.media-fallback'));
  img.addEventListener('error', failed, { once: true });
  if (img.complete && img.naturalWidth === 0) failed();
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('entered'); observer.unobserve(entry.target); }
  }, { threshold: .08 });
  $$('.reveal').forEach((node) => observer.observe(node));
}
applyPrefs(false);
navState(location.hash || '#inicio');
renderCatalog();
renderFavorites();
renderPlan();
