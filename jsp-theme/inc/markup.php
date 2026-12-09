<?php
/**
 * Block-markup helpers.
 *
 * Every section of the home page is generated from these tiny functions so the serialized
 * blocks are always canonical (what Gutenberg itself would save). That keeps the editor from
 * flagging "This block contains unexpected or invalid content".
 *
 * @package jsp-theme
 */

defined( 'ABSPATH' ) || exit;

/** URL of a file inside /assets. */
function jsp_asset( string $path ): string {
	return esc_url( get_theme_file_uri( 'assets/' . ltrim( $path, '/' ) ) );
}

/** Home URL with an optional #anchor, e.g. jsp_home( '#apply' ). */
function jsp_home( string $hash = '' ): string {
	return esc_url( home_url( '/' . $hash ) );
}

/** Serialize block-comment attributes. */
function jsp_attrs( array $a ): string {
	if ( ! $a ) {
		return '';
	}
	$json = wp_json_encode( $a, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
	// Same escaping WordPress applies when serializing block attributes.
	$json = str_replace( array( '--', '<', '>', '&' ), array( '--', '<', '>', '&' ), $json );
	return ' ' . $json;
}

/** Build a `class="…"` string from parts, skipping blanks. */
function jsp_class( string ...$parts ): string {
	$parts = array_values( array_filter( array_map( 'trim', $parts ) ) );
	return $parts ? ' class="' . esc_attr( implode( ' ', $parts ) ) . '"' : '';
}

/**
 * core/group.
 *
 * @param string $inner Already-serialized inner blocks.
 * @param array  $o     class, tag, anchor, align.
 */
function jsp_group( string $inner, array $o = array() ): string {
	$tag   = $o['tag'] ?? 'div';
	$attrs = array();
	if ( 'div' !== $tag ) {
		$attrs['tagName'] = $tag;
	}
	if ( ! empty( $o['anchor'] ) ) {
		$attrs['anchor'] = $o['anchor'];
	}
	if ( ! empty( $o['align'] ) ) {
		$attrs['align'] = $o['align'];
	}
	if ( ! empty( $o['class'] ) ) {
		$attrs['className'] = $o['class'];
	}
	$id = ! empty( $o['anchor'] ) ? ' id="' . esc_attr( $o['anchor'] ) . '"' : '';
	$cl = jsp_class( 'wp-block-group', ! empty( $o['align'] ) ? 'align' . $o['align'] : '', $o['class'] ?? '' );
	return "<!-- wp:group" . jsp_attrs( $attrs ) . " -->\n<{$tag}{$id}{$cl}>{$inner}</{$tag}>\n<!-- /wp:group -->\n";
}

/** core/heading. $html may contain <br>, <em>, <strong>. */
function jsp_heading( int $level, string $html, string $class = '' ): string {
	$attrs = array();
	if ( 2 !== $level ) {
		$attrs['level'] = $level;
	}
	if ( $class ) {
		$attrs['className'] = $class;
	}
	$cl = jsp_class( 'wp-block-heading', $class );
	return "<!-- wp:heading" . jsp_attrs( $attrs ) . " -->\n<h{$level}{$cl}>{$html}</h{$level}>\n<!-- /wp:heading -->\n";
}

/** core/paragraph. */
function jsp_p( string $html, string $class = '' ): string {
	$attrs = $class ? array( 'className' => $class ) : array();
	return "<!-- wp:paragraph" . jsp_attrs( $attrs ) . " -->\n<p" . jsp_class( $class ) . ">{$html}</p>\n<!-- /wp:paragraph -->\n";
}

/**
 * core/list. $items = array of strings or [ 'html' => …, 'class' => … ].
 */
function jsp_list( array $items, string $class = '', bool $ordered = false ): string {
	$attrs = array();
	if ( $ordered ) {
		$attrs['ordered'] = true;
	}
	if ( $class ) {
		$attrs['className'] = $class;
	}
	$tag   = $ordered ? 'ol' : 'ul';
	$inner = '';
	foreach ( $items as $item ) {
		$html = is_array( $item ) ? $item['html'] : $item;
		$cls  = is_array( $item ) ? ( $item['class'] ?? '' ) : '';
		$a    = $cls ? array( 'className' => $cls ) : array();
		$inner .= "<!-- wp:list-item" . jsp_attrs( $a ) . " -->\n<li" . jsp_class( $cls ) . ">{$html}</li>\n<!-- /wp:list-item -->\n";
	}
	return "<!-- wp:list" . jsp_attrs( $attrs ) . " -->\n<{$tag}" . jsp_class( 'wp-block-list', $class ) . ">{$inner}</{$tag}>\n<!-- /wp:list -->\n";
}

/**
 * core/buttons with one or more core/button children.
 *
 * @param array  $buttons [ [ 'text' => , 'url' => , 'style' => ghost|outline|'' , 'blank' => bool ], … ]
 * @param string $class   Extra class on the wrapper.
 */
function jsp_buttons( array $buttons, string $class = '' ): string {
	$inner = '';
	foreach ( $buttons as $b ) {
		$a = array();
		if ( ! empty( $b['style'] ) ) {
			$a['className'] = 'is-style-' . $b['style'];
		}
		$extra = '';
		if ( ! empty( $b['blank'] ) ) {
			$a['linkTarget'] = '_blank';
			$a['rel']        = 'noreferrer noopener';
			$extra           = ' target="_blank" rel="noreferrer noopener"';
		}
		$inner .= "<!-- wp:button" . jsp_attrs( $a ) . " -->\n<div" . jsp_class( 'wp-block-button', ! empty( $b['style'] ) ? 'is-style-' . $b['style'] : '' ) . '><a class="wp-block-button__link wp-element-button" href="' . esc_url( $b['url'] ) . '"' . $extra . '>' . $b['text'] . "</a></div>\n<!-- /wp:button -->\n";
	}
	$attrs = $class ? array( 'className' => $class ) : array();
	return "<!-- wp:buttons" . jsp_attrs( $attrs ) . " -->\n<div" . jsp_class( 'wp-block-buttons', $class ) . ">{$inner}</div>\n<!-- /wp:buttons -->\n";
}

/** core/image (full size, no link). */
function jsp_image( string $src, string $alt, string $caption = '', string $class = '' ): string {
	$attrs = array(
		'sizeSlug'        => 'full',
		'linkDestination' => 'none',
	);
	if ( $class ) {
		$attrs['className'] = $class;
	}
	$cap = $caption ? '<figcaption class="wp-element-caption">' . $caption . '</figcaption>' : '';
	return "<!-- wp:image" . jsp_attrs( $attrs ) . " -->\n<figure" . jsp_class( 'wp-block-image', 'size-full', $class ) . '><img src="' . esc_url( $src ) . '" alt="' . esc_attr( $alt ) . '"/>' . $cap . "</figure>\n<!-- /wp:image -->\n";
}

/** core/video (theme.js strips the controls and scrubs it with scroll). */
function jsp_video( string $src, string $poster ): string {
	return "<!-- wp:video -->\n<figure class=\"wp-block-video\"><video controls poster=\"" . esc_url( $poster ) . '" src="' . esc_url( $src ) . "\"></video></figure>\n<!-- /wp:video -->\n";
}

/** core/quote with a single paragraph and a citation. */
function jsp_quote( string $text, string $cite, string $class = '' ): string {
	$attrs = $class ? array( 'className' => $class ) : array();
	return "<!-- wp:quote" . jsp_attrs( $attrs ) . " -->\n<blockquote" . jsp_class( 'wp-block-quote', $class ) . ">\n<!-- wp:paragraph -->\n<p>{$text}</p>\n<!-- /wp:paragraph -->\n<cite>{$cite}</cite></blockquote>\n<!-- /wp:quote -->\n";
}

/** core/html. */
function jsp_html( string $html ): string {
	return "<!-- wp:html -->\n{$html}\n<!-- /wp:html -->\n";
}

/** The LF mark. */
function jsp_logo_svg( string $class = 'lf-logo' ): string {
	return '<svg class="' . esc_attr( $class ) . '" viewBox="0 0 60 80" aria-hidden="true" focusable="false"><path d="M 0 0 L 0 60 L 20 60 L 20 80 L 30 70 L 30 40 L 40 40 L 50 30 L 30 30 L 30 20 L 50 20 L 60 10 L 20 10 L 20 50 L 10 50 L 10 10 Z" fill="currentColor"/></svg>';
}
