<?php
/**
 * Dev tool: renders every home section to plain HTML (tools/legacy-html/NN-name.html).
 * tools/gen-blocks.mjs turns those files into the editable section blocks in src/blocks.
 * Run:  wp eval-file wp-content/themes/jsp-theme/tools/dump-sections.php
 */
$sections = array( 'hero', 'lift', 'mission', 'packages', 'benefits', 'method', 'process', 'results', 'about', 'apply', 'final', 'footer' );
$out      = __DIR__ . '/legacy-html';
$theme    = untrailingslashit( get_template_directory_uri() );
foreach ( $sections as $i => $name ) {
	$markup = 'footer' === $name ? jsp_section_footer( 'footer' ) : call_user_func( 'jsp_section_' . $name );
	// Custom form blocks stay server-rendered: leave a marker the generator turns into a placeholder.
	$markup = preg_replace( '#<!-- wp:jsp/([a-z-]+) /-->#', '<!-- wp:html --><div class="jsp-embed" data-jsp-block="$1"></div><!-- /wp:html -->', $markup );
	$html   = do_blocks( $markup );
	$html   = str_replace( $theme, 'THEME_URI', $html );
	$html   = str_replace( '© ' . gmdate( 'Y' ), '© {YEAR}', $html ); // year stays current at render time
	$html   = str_replace( trailingslashit( home_url() ), 'HOME_URL/', $html ); // resolved at render time by jsp_url()
	file_put_contents( sprintf( '%s/%02d-%s.html', $out, $i + 1, $name ), trim( $html ) . "\n" );
	echo $name, ' ', strlen( $html ), "\n";
}
