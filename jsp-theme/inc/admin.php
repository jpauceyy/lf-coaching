<?php
/**
 * Branded login screen and wp-admin skin (uses the same tokens as the front end).
 *
 * @package jsp-theme
 */

defined( 'ABSPATH' ) || exit;

/** Load the brand stylesheet on the login screen and in wp-admin. */
function jsp_brand_styles(): void {
	$file = get_theme_file_path( 'assets/css/admin.css' );
	$ver  = file_exists( $file ) ? (string) filemtime( $file ) : '1';
	wp_enqueue_style( 'jsp-admin', get_theme_file_uri( 'assets/css/admin.css' ), array(), $ver );
	wp_add_inline_style( 'jsp-admin', '@font-face{font-family:Anton;font-weight:400;src:url(' . esc_url( get_theme_file_uri( 'assets/fonts/anton-latin-400-normal.woff2' ) ) . ') format("woff2")}@font-face{font-family:"Inter Tight";font-weight:400 600;src:url(' . esc_url( get_theme_file_uri( 'assets/fonts/inter-tight-latin-500-normal.woff2' ) ) . ') format("woff2")}@font-face{font-family:"JetBrains Mono";font-weight:500;src:url(' . esc_url( get_theme_file_uri( 'assets/fonts/jetbrains-mono-latin-500-normal.woff2' ) ) . ') format("woff2")}' );
}
add_action( 'login_enqueue_scripts', 'jsp_brand_styles' );
add_action( 'admin_enqueue_scripts', 'jsp_brand_styles' );

add_filter( 'login_headerurl', static fn() => home_url( '/' ) );
add_filter( 'login_headertext', static fn() => get_bloginfo( 'name' ) );

/** Logo mark above the login form (inline SVG as a CSS mask, so it takes the brand red). */
add_action(
	'login_head',
	static function () {
		$svg = "data:image/svg+xml;utf8," . rawurlencode( '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 80"><path d="M 0 0 L 0 60 L 20 60 L 20 80 L 30 70 L 30 40 L 40 40 L 50 30 L 30 30 L 30 20 L 50 20 L 60 10 L 20 10 L 20 50 L 10 50 L 10 10 Z"/></svg>' );
		echo '<style>.login h1 a{-webkit-mask:url("' . $svg . '") center/contain no-repeat;mask:url("' . $svg . '") center/contain no-repeat}</style>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput
	}
);

/** Block editor canvas: the Home page is the front page, which has no visible post title on the site, so hide it while editing. */
add_action(
	'enqueue_block_assets',
	static function () {
		if ( ! is_admin() ) {
			return;
		}
		$post = get_post();
		if ( $post && 'page' === $post->post_type && (int) get_option( 'page_on_front' ) === (int) $post->ID ) {
			wp_register_style( 'jsp-editor-front', false, array(), '1' );
			wp_enqueue_style( 'jsp-editor-front' );
			wp_add_inline_style( 'jsp-editor-front', '.editor-visual-editor__post-title-wrapper{display:none!important}' );
		}
	}
);
