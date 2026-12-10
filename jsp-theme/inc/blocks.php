<?php
/**
 * Editable section blocks (src/blocks → build/blocks).
 *
 * Each home-page section is one server-rendered block whose text, links, images and lists are edited
 * in place in the block editor. tools/gen-blocks.mjs builds them from the rendered markup in
 * tools/legacy-html, so the front-end HTML and classes are exactly what the CSS/JS expect.
 *
 * @package jsp-theme
 */

defined( 'ABSPATH' ) || exit;

/** Inline-formatting allow-list for editable text fields. */
function jsp_kses( $html ): string {
	return wp_kses(
		(string) $html,
		array(
			'em'     => array(), 'strong' => array(), 'b' => array(), 'i' => array(), 'br' => array(), 'u' => array(),
			'sup'    => array(), 'sub' => array(), 'code' => array(), 'small' => array(),
			'mark'   => array( 'style' => true, 'class' => true ),
			'span'   => array( 'class' => true, 'style' => true ),
			'a'      => array( 'href' => true, 'target' => true, 'rel' => true ),
		)
	);
}

/** Link URL: "#anchor" becomes home/#anchor when not on the front page. */
function jsp_url( $url ): string {
	$url = str_replace( 'HOME_URL/', home_url( '/' ), (string) $url );
	if ( 0 === strpos( $url, '#checkout-' ) ) { // package buttons: Stripe link when set, otherwise the application form
		$url = function_exists( 'jsp_checkout_link' ) ? ( jsp_checkout_link( substr( $url, 10 ) ) ?: '#apply' ) : '#apply';
	}
	if ( '' !== $url && '#' === $url[0] && ! is_front_page() ) {
		$url = home_url( '/' ) . $url;
	}
	return esc_url( $url );
}

/** Image field value ({id,url,alt}); 'THEME:/path' points at a file shipped with the theme. */
function jsp_img_src( $img ): string {
	$url = is_array( $img ) ? (string) ( $img['url'] ?? '' ) : '';
	if ( 0 === strpos( $url, 'THEME:' ) ) {
		return untrailingslashit( get_template_directory_uri() ) . substr( $url, 6 );
	}
	return $url;
}

/** Block comment that inserts one section block, e.g. jsp_block( 'hero' ). */
function jsp_block( string $name ): string {
	return '<!-- wp:jsp/' . $name . " /-->\n";
}

add_action(
	'init',
	static function () {
		foreach ( glob( get_template_directory() . '/build/blocks/*/block.json' ) ?: array() as $file ) {
			register_block_type( dirname( $file ) );
		}
	}
);

add_filter(
	'block_categories_all',
	static function ( $cats ) {
		array_unshift( $cats, array( 'slug' => 'jsp-theme', 'title' => __( 'LF Coaching sections', 'jsp-theme' ) ) );
		return $cats;
	}
);

add_action(
	'enqueue_block_editor_assets',
	static function () {
		wp_register_script( 'jsp-editor-vars', '', array(), '1', false );
		wp_enqueue_script( 'jsp-editor-vars' );
		wp_add_inline_script( 'jsp-editor-vars', 'window.jspTheme=' . wp_json_encode( untrailingslashit( get_template_directory_uri() ) ) . ';' );
	}
);
