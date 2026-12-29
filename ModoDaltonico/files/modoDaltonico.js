/*
 * Modo Daltónico - lógica del cliente.
 * CSP: sin código inline; la configuración llega por data-config del <script>.
 * Persistencia: localStorage (md_active, md_mode), sincronizada entre pestañas.
 */
(function modoDaltonico(window, document) {
  'use strict';

  var KEY_ACTIVE = 'md_active';
  var KEY_MODE = 'md_mode';
  var MODES = ['protanopia', 'deuteranopia', 'tritanopia'];
  var SVG_NS = 'http://www.w3.org/2000/svg';

  /* Matrices de daltonización: I + E·(I − S). Filas suman 1 (neutros intactos). */
  var MATRICES = {
    protanopia: '1 0 0 0 0  -0.2549 1.2549 0 0 0  0.3031 -0.5451 1.2420 0 0  0 0 0 1 0',
    deuteranopia: '1 0 0 0 0  -0.4375 1.4375 0 0 0  0.2625 -0.5625 1.3000 0 0  0 0 0 1 0',
    tritanopia: '1 0 0 0 0  0.0350 1.5320 -0.5670 0 0  0.0350 -0.5100 1.4750 0 0  0 0 0 1 0',
  };

  var root = document.documentElement;
  var script = document.currentScript || document.getElementById('md-config-script');
  var config;
  var state;
  var ui = {};

  /* ---------- Configuración ---------- */

  function readConfig() {
    var parsed = {};
    if (window.ModoDaltonicoConfig && typeof window.ModoDaltonicoConfig === 'object') {
      return window.ModoDaltonicoConfig;
    }
    try {
      parsed = JSON.parse((script && script.getAttribute('data-config')) || '{}');
    } catch (e) {
      parsed = {};
    }
    return parsed;
  }

  function validMode(mode) {
    return MODES.indexOf(mode) !== -1 ? mode : MODES[0];
  }

  function str(key, fallback) {
    return (config.strings && config.strings[key]) || fallback;
  }

  /* ---------- Almacenamiento seguro ---------- */

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      /* Modo privado o cuota: se mantiene el estado en memoria. */
    }
  }

  function loadState() {
    var storedActive = storageGet(KEY_ACTIVE);
    var storedMode = storageGet(KEY_MODE);
    var result = {
      active: storedActive === null ? Boolean(config.initialActive) : storedActive === '1',
      mode: validMode(storedMode || config.contrastType),
    };
    if (storedActive === null) {
      storageSet(KEY_ACTIVE, result.active ? '1' : '0');
    }
    if (storedMode === null) {
      storageSet(KEY_MODE, result.mode);
    }
    return result;
  }

  /* ---------- Aplicación visual ---------- */

  function applyClasses() {
    MODES.forEach(function removeMode(mode) {
      root.classList.remove('md-' + mode);
    });
    root.classList.toggle('md-active', state.active);
    root.classList.add('md-' + state.mode);
  }

  function supportsSvgFilters() {
    return typeof document.createElementNS === 'function'
      && typeof window.SVGFEColorMatrixElement !== 'undefined';
  }

  function injectFilters() {
    var svg;
    var defs;
    if (!supportsSvgFilters()) {
      root.classList.add('md-no-svg');
      return;
    }
    svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'md-svg-defs');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    defs = document.createElementNS(SVG_NS, 'defs');
    Object.keys(MATRICES).forEach(function addFilter(mode) {
      var filter = document.createElementNS(SVG_NS, 'filter');
      var matrix = document.createElementNS(SVG_NS, 'feColorMatrix');
      filter.setAttribute('id', 'md-filter-' + mode);
      filter.setAttribute('color-interpolation-filters', 'sRGB');
      matrix.setAttribute('type', 'matrix');
      matrix.setAttribute('values', MATRICES[mode]);
      filter.appendChild(matrix);
      defs.appendChild(filter);
    });
    svg.appendChild(defs);
    document.body.appendChild(svg);
  }

  function updateUi() {
    var label;
    if (!ui.button) {
      return;
    }
    label = state.active ? config.activeLabel : config.inactiveLabel;
    ui.button.setAttribute('aria-pressed', state.active ? 'true' : 'false');
    ui.button.textContent = label || (state.active ? 'ON' : 'OFF');
    ui.button.title = (state.active ? str('desactivar', '') : str('activar', '')) + ' - ' + str('ayuda', '');
    ui.select.value = state.mode;
    ui.badge.textContent = str('indicador', '') + ': ' + str(state.mode, state.mode);
    ui.badge.setAttribute('aria-hidden', state.active ? 'false' : 'true');
  }

  function render() {
    applyClasses();
    updateUi();
  }

  /* ---------- Servidor (opcional, sin persistencia) ---------- */

  function notifyServer() {
    var body;
    if (!config.toggleUrl || !config.token || typeof window.fetch !== 'function') {
      return;
    }
    body = new URLSearchParams();
    body.append('activo', state.active ? 'on' : 'off');
    body.append('plugin_ModoDaltonico_toggle_token', config.token);
    window.fetch(config.toggleUrl, {
      method: 'POST',
      credentials: 'same-origin',
      body: body,
    }).then(function parse(response) {
      return response.json();
    }).then(function update(data) {
      if (data && data.token) {
        config.token = data.token;
      }
    }).catch(function ignore() {
      /* El estado visual ya está aplicado; el servidor es informativo. */
    });
  }

  /* ---------- Acciones públicas ---------- */

  function toggleActive() {
    state.active = !state.active;
    storageSet(KEY_ACTIVE, state.active ? '1' : '0');
    render();
    notifyServer();
  }

  function setMode(mode) {
    state.mode = validMode(mode);
    storageSet(KEY_MODE, state.mode);
    render();
  }

  /* ---------- Widget ---------- */

  function buildWidget() {
    var widget = document.createElement('div');
    var selectLabel = document.createElement('label');
    var group = str('grupo', 'Modo Daltónico');

    widget.className = 'md-widget';
    widget.setAttribute('role', 'region');
    widget.setAttribute('aria-label', group);

    ui.button = document.createElement('button');
    ui.button.type = 'button';
    ui.button.className = 'md-toggle';
    ui.button.id = 'md-toggle';

    ui.select = document.createElement('select');
    ui.select.className = 'md-select';
    ui.select.id = 'md-select';
    MODES.forEach(function addOption(mode) {
      var option = document.createElement('option');
      option.value = mode;
      option.textContent = str(mode, mode);
      ui.select.appendChild(option);
    });

    selectLabel.className = 'md-sr-only';
    selectLabel.setAttribute('for', 'md-select');
    selectLabel.textContent = str('selector', 'Mode');

    ui.badge = document.createElement('span');
    ui.badge.className = 'md-badge';
    ui.badge.setAttribute('role', 'status');
    ui.badge.setAttribute('aria-live', 'polite');

    widget.appendChild(ui.button);
    widget.appendChild(selectLabel);
    widget.appendChild(ui.select);
    widget.appendChild(ui.badge);
    document.body.appendChild(widget);

    ui.button.addEventListener('click', toggleActive);
    ui.select.addEventListener('change', function onChange(event) {
      setMode(event.target.value);
    });
  }

  function onStorage(event) {
    if (event.key === KEY_ACTIVE && event.newValue !== null) {
      state.active = event.newValue === '1';
      render();
    } else if (event.key === KEY_MODE && event.newValue !== null) {
      state.mode = validMode(event.newValue);
      render();
    }
  }

  function cssLoaded() {
    var value = window.getComputedStyle(root).getPropertyValue('--md-loaded');
    return String(value).trim() === '1';
  }

  function onReady() {
    try {
      if (!cssLoaded()) {
        /* Fallback seguro (CNF3): sin CSS no se aplica nada. */
        root.classList.remove('md-active');
        return;
      }
      injectFilters();
      buildWidget();
      root.classList.add('md-ready');
      render();
      window.addEventListener('storage', onStorage);
    } catch (e) {
      root.classList.remove('md-active', 'md-ready');
    }
  }

  /* ---------- Arranque ---------- */

  try {
    config = readConfig();
    window.ModoDaltonicoConfig = config;
    state = loadState();
    applyClasses(); /* temprano, evita parpadeo */
  } catch (e) {
    return;
  }

  window.ModoDaltonico = {
    toggleActive: toggleActive,
    setMode: setMode,
    getState: function getState() {
      return { active: state.active, mode: state.mode };
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
}(window, document));
