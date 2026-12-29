<?php
/**
 * Modo Daltónico - Plugin de accesibilidad de color para MantisBT.
 *
 * Aplica filtros de corrección de color (daltonización) sobre la interfaz
 * sin modificar directamente los colores de los elementos.
 *
 * @package ModoDaltonico
 * @license GPL-2.0-or-later
 */

class ModoDaltonicoPlugin extends MantisPlugin
{
	/** Modos de contraste admitidos. */
	public static $modes = array( 'protanopia', 'deuteranopia', 'tritanopia' );

	/**
	 * Metadatos del plugin.
	 */
	public function register() {
		$this->name = plugin_lang_get( 'nombre' );
		$this->description = plugin_lang_get( 'descripcion' );
		$this->page = 'config';

		$this->version = '1.0.0';
		$this->requires = array(
			'MantisCore' => '2.0.0',
		);

		$this->author = 'Equipo Modo Daltónico';
		$this->contact = '';
		$this->url = '';
	}

	/**
	 * Valores por defecto de configuración global.
	 *
	 * - enabled: el plugin aplica recursos (RF6, Activar por defecto).
	 * - default_active: estado inicial del modo si el navegador no tiene preferencia.
	 * - contrast_type: modo de contraste inicial.
	 */
	public function config() {
		return array(
			'enabled' => ON,
			'default_active' => OFF,
			'contrast_type' => 'protanopia',
		);
	}

	/**
	 * Este plugin no declara eventos propios.
	 */
	public function events() {
		return array();
	}

	/**
	 * Enganches a eventos del núcleo.
	 */
	public function hooks() {
		return array(
			'EVENT_LAYOUT_RESOURCES' => 'resources',
			'EVENT_MENU_MAIN' => 'menu_main',
		);
	}

	/**
	 * Instalación: nada que crear (sin tablas). Siempre correcta.
	 */
	public function install() {
		return true;
	}

	/**
	 * Desinstalación: elimina la configuración guardada.
	 */
	public function uninstall() {
		foreach( array_keys( $this->config() ) as $t_key ) {
			plugin_config_delete( $t_key );
		}
	}

	/**
	 * EVENT_LAYOUT_RESOURCES: inserta CSS y JS (CSP: sin script inline).
	 * La configuración se pasa vía atributo data-config del <script>.
	 *
	 * @return string
	 */
	public function resources() {
		if( plugin_config_get( 'enabled' ) != ON ) {
			return '';
		}

		$t_mode = plugin_config_get( 'contrast_type' );
		if( !in_array( $t_mode, self::$modes, true ) ) {
			$t_mode = 'protanopia';
		}

		$t_config = array(
			'initialActive' => plugin_config_get( 'default_active' ) == ON,
			'contrastType' => $t_mode,
			'toggleUrl' => plugin_page( 'toggle' ),
			'token' => auth_is_user_authenticated()
				? form_security_token( 'plugin_ModoDaltonico_toggle' )
				: '',
			'activeLabel' => plugin_lang_get( 'modo_activo' ),
			'inactiveLabel' => plugin_lang_get( 'modo_inactivo' ),
			'strings' => array(
				'indicador' => plugin_lang_get( 'indicador_activo' ),
				'activar' => plugin_lang_get( 'activar' ),
				'desactivar' => plugin_lang_get( 'desactivar' ),
				'protanopia' => plugin_lang_get( 'protanopia' ),
				'deuteranopia' => plugin_lang_get( 'deuteranopia' ),
				'tritanopia' => plugin_lang_get( 'tritanopia' ),
				'selector' => plugin_lang_get( 'selector_modo' ),
				'ayuda' => plugin_lang_get( 'ayuda_boton' ),
				'grupo' => plugin_lang_get( 'nombre' ),
			),
		);

		return '<link rel="stylesheet" type="text/css" href="'
			. string_attribute( plugin_file( 'modoDaltonico.css' ) ) . '" />' . "\n"
			. '<script type="text/javascript" id="md-config-script" src="'
			. string_attribute( plugin_file( 'modoDaltonico.js' ) ) . '" data-config="'
			. string_attribute( json_encode( $t_config ) ) . '"></script>' . "\n";
	}

	/**
	 * EVENT_MENU_MAIN: enlace a la configuración para administradores.
	 *
	 * @return array
	 */
	public function menu_main() {
		return array(
			array(
				'title' => plugin_lang_get( 'configuracion' ),
				'access_level' => config_get( 'manage_plugin_threshold' ),
				'url' => plugin_page( 'config' ),
				'icon' => 'fa-eye',
			),
		);
	}
}
