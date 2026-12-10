<?php
/**
 * Brand block: header logo link or the footer brand lock-up.
 *
 * @package jsp-theme
 */

defined( 'ABSPATH' ) || exit;

$variant = $attributes['variant'] ?? 'logo';
$home    = esc_url( home_url( '/' ) );

if ( 'footer' === $variant ) {
	echo '<a class="lf-brand" href="' . $home . '">' . jsp_logo_svg() . '<span class="lf-brand-text"><span class="lf-brand-name">Luke Fenners</span><span class="lf-brand-sub" style="display:block">LF Coaching</span></span></a>'; // phpcs:ignore WordPress.Security.EscapeOutput
} else {
	echo '<a class="lf-logo-link" href="' . $home . '" aria-label="' . esc_attr__( 'LF Coaching, home', 'jsp-theme' ) . '">' . jsp_logo_svg() . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput
}
