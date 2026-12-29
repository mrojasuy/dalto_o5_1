<?php
/**
 * Modo Daltónico - Handler AJAX del botón flotante.
 *
 * Recibe POST activo=on|off con token CSRF y responde JSON.
 * No persiste nada en el servidor: el estado vive en localStorage (RF8).
 * Devuelve un token nuevo porque form_security_purge() invalida el usado.
 */

require_api( 'authentication_api.php' );
require_api( 'form_api.php' );
require_api( 'gpc_api.php' );

header( 'Content-Type: application/json; charset=utf-8' );
header( 'Cache-Control: no-store' );

$t_ok = false;
$t_active = null;
$t_token = '';

if( auth_is_user_authenticated()
	&& $_SERVER['REQUEST_METHOD'] === 'POST'
	&& form_security_validate( 'plugin_ModoDaltonico_toggle' )
) {
	$t_value = strtolower( gpc_get_string( 'activo', '' ) );
	if( $t_value === 'on' || $t_value === 'off' ) {
		$t_ok = true;
		$t_active = $t_value === 'on';
	}
	form_security_purge( 'plugin_ModoDaltonico_toggle' );
	$t_token = form_security_token( 'plugin_ModoDaltonico_toggle' );
}

echo json_encode( array(
	'ok' => $t_ok,
	'active' => $t_active,
	'token' => $t_token,
) );
