<?php
/**
 * JSP Theme — LF Coaching block theme.
 *
 * Front-end CSS is Tailwind CSS v4 (src/css → assets/css), JS is bundled with esbuild (src/js → assets/js).
 * Run `npm install && npm run build` after changing anything in /src. See README.md.
 *
 * @package jsp-theme
 */

defined( 'ABSPATH' ) || exit;

if ( version_compare( $GLOBALS['wp_version'] ?? '0', '6.7', '<' ) ) {
	add_action(
		'admin_notices',
		static function () {
			echo '<div class="notice notice-error"><p>' . esc_html__( 'JSP Theme needs WordPress 6.7 or newer.', 'jsp-theme' ) . '</p></div>';
		}
	);
}

require_once __DIR__ . '/inc/markup.php';
require_once __DIR__ . '/inc/sections.php';
require_once __DIR__ . '/inc/blocks.php';
require_once __DIR__ . '/inc/setup.php';
require_once __DIR__ . '/inc/forms.php';
require_once __DIR__ . '/inc/checkout.php';
require_once __DIR__ . '/inc/admin.php';
