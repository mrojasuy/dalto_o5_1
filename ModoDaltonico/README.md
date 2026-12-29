# Modo Daltónico — Plugin para MantisBT 2.x

## Español

### Instalación
1. Copie la carpeta `ModoDaltonico/` en `<mantis>/plugins/` (el nombre de carpeta debe ser exactamente `ModoDaltonico`).
2. Entre como administrador → **Administración → Complementos (Manage Plugins)**.
3. En *Complementos disponibles*, pulse **Instalar** junto a "Modo Daltónico".

### Configuración
- En *Complementos instalados*, haga clic en el nombre **Modo Daltónico**, o use la entrada **Modo Daltónico** del menú principal (visible para administradores).
- Opciones:
  | Clave | Valores | Por defecto | Uso |
  |---|---|---|---|
  | `enabled` | Activar / Desactivar | Activar (`ON`) | Carga o no el botón y los filtros (RF6). |
  | `default_active` | Activado / Desactivado | Desactivado (`OFF`) | Estado inicial si el navegador no tiene preferencia. |
  | `contrast_type` | protanopia / deuteranopia / tritanopia | protanopia | Filtro inicial. |

### Uso
- Abajo a la derecha aparece un **botón flotante**: púlselo para encender/apagar el modo (`aria-pressed` refleja el estado).
- El **combo** junto al botón cambia el tipo (Protanopia, Deuteranopia, Tritanopia); el cambio se aplica al instante.
- Con el modo activo se muestra el indicador **◉ Activo: <tipo>**.
- La preferencia se guarda en `localStorage` (`md_active`, `md_mode`) y se sincroniza entre pestañas y sesiones; no usa cookies ni el servidor.
- Los textos se muestran en español o inglés según el idioma del usuario en MantisBT.

### Cómo funciona
Se aplica un filtro SVG `feColorMatrix` de daltonización a los hijos de `<body>`, sin cambiar los colores de los elementos. Las matrices conservan blancos, negros y grises, así que el texto sobre fondos neutros mantiene su contraste. Se reserva espacio al final de la página para que el botón no tape contenido. Si el CSS o el JS no cargan, la página se queda como está (fallback seguro). Los estilos del widget usan variables CSS (`--md-*`) para adaptarlos a cualquier tema.

### Compatibilidad
MantisBT 2.0 o superior; últimas versiones de Google Chrome, Safari y Microsoft Edge. Cumple CSP: no hay JavaScript inline.

---

## English

### Installation
1. Copy the `ModoDaltonico/` folder into `<mantis>/plugins/` (the folder name must be exactly `ModoDaltonico`).
2. Log in as administrator → **Manage → Manage Plugins**.
3. Under *Available Plugins*, click **Install** next to "Color Blind Mode".

### Configuration
Click the plugin name **Color Blind Mode** in *Installed Plugins*, or use the **Color Blind Mode** main menu entry (administrators). Options: plugin status (Enable by default), default activation (Disabled by default) and default contrast type (protanopia by default).

### Usage
- A **floating button** in the bottom-right corner turns the mode on and off.
- The **dropdown** next to it switches between Protanopia, Deuteranopia and Tritanopia; changes apply immediately.
- While active, the **◉ Active: <type>** indicator is shown.
- The preference is stored in `localStorage` and kept across tabs and browser sessions.
- Texts follow the user's MantisBT language (English or Spanish).

### Compatibility
MantisBT 2.0+; latest Google Chrome, Safari and Microsoft Edge. CSP compliant (no inline JavaScript).

---

## Archivos / Files
| Ruta | Contenido |
|---|---|
| `ModoDaltonico.php` | Clase `ModoDaltonicoPlugin`: `register()`, `config()`, `events()`, `hooks()`, `install()`, `uninstall()`; hooks `EVENT_LAYOUT_RESOURCES` (CSS/JS + configuración en `data-config`) y `EVENT_MENU_MAIN`. |
| `pages/config.php` | Formulario de configuración global con CSRF (`plugin_ModoDaltonico_config`). |
| `pages/toggle.php` | Handler AJAX del botón: POST `activo=on|off` + CSRF, responde `{ok, active, token}`; no persiste en servidor. |
| `files/modoDaltonico.css` | Filtros por modo, widget flotante, indicador y variables `--md-*`. |
| `files/modoDaltonico.js` | Lee `window.ModoDaltonicoConfig`, aplica estado, `toggleActive()`, `localStorage`, filtros SVG. |
| `lang/strings_english.txt`, `lang/strings_spanish.txt` | Textos con prefijo `$s_plugin_ModoDaltonico_*`. |
