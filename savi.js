/* Savi: guía de cocina por VOZ para personas ciegas. Conversa, lee ingredientes y pasos uno a uno y escucha después de cada respuesta. Usa script.js (cargar después). */
(() => {
  'use strict';
  const greeting = '¡Hola! Soy Savi, tu guía de cocina peruana. Voy a conversar contigo y a leerte las recetas. Si el navegador te pide permiso para el micrófono, acéptalo. ¿Qué plato quieres preparar hoy? Puedes decir ceviche, lomo saltado o causa limeña.';
  const keys = 'Atajos de teclado: Enter para el siguiente paso, R para repetir, A para el paso anterior, Espacio para pausar o continuar, M para hablar y Escape para detener.';
  const starters = ['ceviche', 'lomo-saltado', 'causa-limena', 'arroz-con-pollo', 'aji-de-gallina'].map((id) => byId.get(id)).filter(Boolean);
  const root = el('aside', 'savi');
  root.setAttribute('aria-label', 'Savi, tu guía de cocina por voz');
  root.innerHTML = `
    <div class="savi-panel" id="savi-panel">
      <button class="savi-min" id="savi-min" type="button" aria-label="Minimizar a Savi">&times;</button>
      <p class="savi-bubble" id="savi-texto"></p>
      <div class="savi-chips" id="savi-chips"></div>
      <form class="savi-form" id="savi-form">
        <label class="sr-only" for="savi-input">Escribe a Savi qué plato quieres</label>
        <input class="field" id="savi-input" placeholder="Escribe un plato…" maxlength="120" autocomplete="off" required>
        <button class="savi-send" type="submit">Enviar</button>
      </form>
      <div class="savi-row">
        <button class="savi-mic" id="savi-mic" type="button" aria-pressed="false"><span>Hablar con Savi</span></button>
        <button class="savi-voz" id="savi-voz" type="button">Escuchar saludo</button>
      </div>
      <p class="savi-estado" id="savi-estado" role="status" aria-live="polite"></p>
    </div>
    <button class="savi-avatar" id="savi-avatar" type="button" aria-expanded="true" aria-controls="savi-panel" aria-label="Savi, guía de cocina. Abrir o cerrar">
      <svg viewBox="0 0 100 110" aria-hidden="true">
        <path d="M16 110c0-22 15-32 34-32s34 10 34 32z" fill="#40523b"/><path d="M37 80l13 13 13-13z" fill="#c8502a"/>
        <ellipse cx="50" cy="60" rx="25" ry="26" fill="#f2c9a0"/>
        <g fill="#fff" stroke="#e6dccb" stroke-width="2"><circle cx="33" cy="27" r="13"/><circle cx="50" cy="20" r="15"/><circle cx="67" cy="27" r="13"/><rect x="31" y="30" width="38" height="14" rx="3"/></g>
        <circle cx="35" cy="66" r="4.5" fill="#f19b8a" opacity=".6"/><circle cx="65" cy="66" r="4.5" fill="#f19b8a" opacity=".6"/>
        <g class="savi-ojos" fill="#2b1d12"><ellipse cx="41" cy="58" rx="3" ry="4"/><ellipse cx="59" cy="58" rx="3" ry="4"/></g>
        <ellipse class="savi-boca" cx="50" cy="72" rx="7" ry="2.6" fill="#7a2f2f"/>
      </svg>
    </button>`;
  document.body.append(root);

  const mic = $('savi-mic'), bubble = $('savi-texto'), input = $('savi-input'), estado = $('savi-estado');
  let recipe = null, step = -1, voiceMode = false, greeted = false, rec = null, silent = 0, splash = null;

  const status = (text) => { estado.textContent = text; };
  const say = (lines, done) => {
    const list = Array.isArray(lines) ? lines : [lines];
    bubble.textContent = list.join('\n');
    speak(list, 'savi', done);
  };
  // Savi habla y, al terminar, escucha: así la conversación sigue sola.
  const ask = (lines) => say(lines, voiceMode ? listen_ : null);

  function stopRec() {
    if (!rec) return;
    const api = rec; rec = null;
    mic.setAttribute('aria-pressed', 'false');
    try { api.abort(); } catch { /* ya cerrado */ }
  }
  function listen_() {
    stopRec();
    if (!Recognition) {
      status('Tu navegador no entiende la voz. Escribe, o usa las teclas.');
      return;
    }
    let api, heard = '', problem = '';
    try { api = new Recognition(); } catch { status('No se pudo activar el micrófono.'); return; }
    rec = api;
    api.lang = 'es-PE'; api.continuous = false; api.interimResults = false;
    mic.setAttribute('aria-pressed', 'true');
    status('Te escucho…');
    api.onresult = (event) => { heard = [...event.results].filter((r) => r.isFinal).map((r) => r[0].transcript).join(' ').trim(); };
    api.onerror = (event) => { problem = event.error; };
    api.onend = () => {
      if (rec !== api) return;
      rec = null;
      mic.setAttribute('aria-pressed', 'false');
      if (heard) { silent = 0; status(''); handle(heard); return; }
      if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(problem)) {
        voiceMode = false;
        say(`No tengo acceso al micrófono. Puedes escribir el plato, o usar las teclas. ${keys}`);
        return;
      }
      if (++silent < 3) say(recipe ? 'Sigo aquí. Di siguiente, repetir, anterior o detener.' : '¿Qué plato quieres preparar? Puedes decir ceviche, lomo saltado o causa limeña.', listen_);
      else { silent = 0; voiceMode = false; status('Pulsa cualquier tecla o toca la pantalla para hablar de nuevo.'); }
    };
    try { api.start(); } catch { rec = null; status('No se pudo iniciar el micrófono.'); }
  }

  function showChips(list) {
    $('savi-chips').replaceChildren(...list.slice(0, 5).map((r) => {
      const chip = button(r.name, ''); chip.className = '';
      chip.addEventListener('click', () => { stopRec(); startRecipe(r); });
      return chip;
    }));
  }
  const level = () => difficulty[recipe.difficulty].toLowerCase();
  const ingredientLines = () => ['Ingredientes.', ...recipe.ingredients.map((item) => ingredientText(item, true))];
  function startRecipe(r) {
    recipe = r; step = -1; silent = 0;
    showChips([r]);
    ask([`¡Perfecto! Vamos con ${r.name}. Rinde ${r.serves} porciones, toma ${r.time} minutos y su dificultad es ${level()}.`, ...ingredientLines(),
      'Cuando tengas todo listo, di siguiente para empezar con el primer paso. Si prefieres, di leer todo y te leo la receta de corrido, o repetir para escuchar de nuevo los ingredientes.']);
  }
  function readStep() {
    const n = recipe.steps.length;
    ask([`Paso ${step + 1} de ${n}. ${recipe.steps[step]}`, step < n - 1 ? 'Di siguiente cuando estés listo, repetir o anterior.' : 'Es el último paso. Di siguiente cuando termines.']);
  }
  function finish() {
    const r = recipe; recipe = null; step = -1;
    showChips(starters);
    ask([`¡Terminamos ${r.name}! ${r.tip} Buen provecho.`, '¿Quieres preparar otro plato? Dime cuál, o di detener para terminar.']);
  }
  function next() {
    if (!recipe) { ask('Primero dime qué plato quieres preparar.'); return; }
    step++;
    if (step >= recipe.steps.length) finish(); else readStep();
  }
  function prev() {
    if (!recipe) { ask('Primero dime qué plato quieres preparar.'); return; }
    step = Math.max(0, step - 1); readStep();
  }
  function again() {
    if (!recipe) { ask(greeting); return; }
    if (step < 0) ask(ingredientLines().concat('Di siguiente para empezar.')); else readStep();
  }
  function readAll() {
    ask([`${recipe.name}.`, ...ingredientLines(), 'Preparación.', ...recipe.steps.map((s, i) => `Paso ${i + 1}. ${s}`), `Consejo. ${recipe.tip}`, '¿Quieres que repita algo o preparamos otro plato?']);
    step = recipe.steps.length - 1;
  }
  function stopAll() {
    voiceMode = false; stopRec(); stopSpeech();
    say('De acuerdo, me quedo en silencio. Para volver a hablar conmigo, pulsa la tecla M o toca el botón Hablar con Savi.');
  }

  function handle(text) {
    text = text.trim().slice(0, 200);
    if (!text) return;
    const q = cleanQuestion(text).replace(/^savi\b\s*/, '');
    if (/^(detener|detente|parar|para|basta|salir|adios|chao|terminar|nada mas)\b/.test(q)) return stopAll();
    if (/\b(otro plato|otra receta|cambiar de plato|cambiar plato|menu)\b/.test(q)) { recipe = null; step = -1; showChips(starters); return ask('Claro. ¿Qué otro plato quieres preparar?'); }
    if (/\b(ayuda|que puedo decir|comandos)\b/.test(q)) return ask(`Puedes decirme el nombre de un plato, o decir siguiente, repetir, anterior, ingredientes, leer todo, otro plato y detener. ${keys}`);
    const dish = matchTitle(q);
    if (dish && (!recipe || dish !== recipe)) return startRecipe(dish);
    if (recipe) {
      if (/\b(leer todo|lee todo|de corrido|completa|receta completa)\b/.test(q)) return readAll();
      if (/\b(ingredientes?)\b/.test(q)) { step = -1; return again(); }
      if (/\b(repetir|repite|otra vez|de nuevo|no entendi)\b/.test(q)) return again();
      if (/\b(anterior|atras|regresa|retrocede)\b/.test(q)) return prev();
      if (/^(siguiente|sigue|seguir|continua|continuar|listo|lista|ya|si|dale|ok|adelante|empezar|empecemos|comenzar|vamos)\b/.test(q)) return next();
    }
    const reply = answerQuestion(q);
    if (reply.picks && reply.picks.length === 1 && reply.open) return startRecipe(reply.open);
    showChips(reply.picks && reply.picks.length ? reply.picks : starters);
    const tail = recipe ? ' ¿Seguimos con la receta? Di siguiente.' : reply.picks && reply.picks.length > 1 ? ' ¿Cuál quieres preparar?' : ' ¿Qué plato quieres preparar?';
    ask(reply.text.split('\n').concat(tail));
  }

  function greet() {
    greeted = true; voiceMode = true; silent = 0;
    stopRec();
    say(greeting, Recognition ? listen_ : () => { status('Escribe el plato y pulsa Enter.'); input.focus(); });
  }

  // Pantalla de bienvenida: cualquier tecla o toque inicia la conversación (el navegador exige un gesto para activar la voz).
  function welcomeSplash() {
    try { if (sessionStorage.getItem('savi-visto')) return; } catch { /* sin almacenamiento */ }
    splash = el('div', 'savi-splash');
    splash.setAttribute('role', 'dialog'); splash.setAttribute('aria-modal', 'true');
    splash.setAttribute('aria-labelledby', 'savi-splash-t'); splash.setAttribute('aria-describedby', 'savi-splash-d');
    splash.innerHTML = `
      <div class="savi-splash-card">
        <div class="savi-splash-av"></div>
        <h2 id="savi-splash-t">¡Hola! Soy Savi</h2>
        <p id="savi-splash-d">Tu guía de cocina peruana por voz. Toca la pantalla o pulsa cualquier tecla y conversamos: me dices el plato y te leo la receta.</p>
        <button class="savi-go" type="button">Hablar con Savi</button>
        <button class="savi-skip" type="button">Ahora no</button>
      </div>`;
    splash.querySelector('.savi-splash-av').append($('savi-avatar').querySelector('svg').cloneNode(true));
    document.body.append(splash);
    const close = (talk) => {
      try { sessionStorage.setItem('savi-visto', '1'); } catch { /* ignorar */ }
      splash.remove(); splash = null;
      removeEventListener('keydown', onKey, true);
      $('savi-panel').hidden = false;
      $('savi-avatar').setAttribute('aria-expanded', 'true');
      if (talk) greet(); else greeted = true;
    };
    const onKey = (event) => {
      if (!splash || ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(event.key)) return;
      event.preventDefault(); event.stopPropagation();
      close(event.key !== 'Escape');
    };
    addEventListener('keydown', onKey, true);
    splash.addEventListener('click', (event) => close(!event.target.closest('.savi-skip')));
    splash.querySelector('.savi-go').focus();
  }

  // Atajos de teclado para quien no puede usar el micrófono.
  addEventListener('keydown', (event) => {
    if (splash || event.ctrlKey || event.metaKey || event.altKey) return;
    const t = event.target;
    if (/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName) || t.isContentEditable) return;
    const action = { ' ': 'pause', enter: 'next', r: 'again', a: 'prev', m: 'mic', escape: 'stop' }[event.key.toLowerCase()];
    if (!action) return;
    event.preventDefault();
    if (action === 'pause') { voiceControl(speech.state === 'paused' ? 'continuar' : 'pausa', 'savi-estado'); return; }
    stopRec(); stopSpeech();
    if (action === 'stop') return stopAll();
    voiceMode = true;
    ({ next, prev, again, mic: listen_ })[action]();
  });

  $('savi-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value; input.value = ''; greeted = true;
    stopRec(); handle(text);
  });
  mic.addEventListener('click', () => {
    greeted = true;
    if (rec) { stopRec(); voiceMode = false; status('Micrófono apagado.'); return; }
    stopSpeech(); voiceMode = true; listen_();
  });
  $('savi-voz').addEventListener('click', greet);
  $('savi-min').addEventListener('click', () => $('savi-avatar').click());
  $('savi-avatar').addEventListener('click', (event) => {
    const panel = $('savi-panel');
    panel.hidden = !panel.hidden;
    event.currentTarget.setAttribute('aria-expanded', String(!panel.hidden));
    if (panel.hidden) { stopRec(); stopSpeech(); voiceMode = false; }
  });

  // Si no hubo bienvenida (ya se vio en esta sesión), el primer toque o tecla activa a Savi.
  const firstGesture = (event) => {
    if (greeted || splash || root.contains(event.target) || ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(event.key)) return;
    removeEventListener('pointerdown', firstGesture, true);
    removeEventListener('keydown', firstGesture, true);
    greet();
  };
  addEventListener('pointerdown', firstGesture, true);
  addEventListener('keydown', firstGesture, true);

  bubble.textContent = '¡Hola! Soy Savi. Toca la pantalla o pulsa cualquier tecla y conversamos.';
  showChips(starters);
  setInterval(() => {
    const talking = speech.state === 'speaking' && speech.scope === 'savi';
    root.classList.toggle('is-talking', talking);
    if (splash) splash.classList.toggle('is-talking', talking);
  }, 150);
  welcomeSplash();
})();
