<?php
/**
 * Package checkout through Stripe Checkout (Payment Links).
 *
 * Each package's "Choose …" button goes to a Stripe-hosted subscription checkout. The links are created in the Stripe
 * dashboard and pasted under  Applications ▸ Checkout . Until a link is set, the button falls back to the application
 * form, so the site never has a dead button. No card details ever touch this site: Stripe hosts the payment page.
 *
 * @package jsp-theme
 */

defined( 'ABSPATH' ) || exit;

const JSP_CHECKOUT_OPTION = 'jsp_checkout_links';

/** Packages with a saved Stripe link: [ slug => url ]. Lines look like  Starter | https://buy.stripe.com/… */
function jsp_checkout_links(): array {
	$out = array();
	foreach ( preg_split( '/\R/', (string) get_option( JSP_CHECKOUT_OPTION, '' ) ) as $line ) {
		$p = array_map( 'trim', explode( '|', $line, 2 ) );
		if ( 2 !== count( $p ) || '' === $p[0] ) {
			continue;
		}
		$url = jsp_checkout_clean_url( $p[1] );
		if ( $url ) {
			$out[ sanitize_title( $p[0] ) ] = $url;
		}
	}
	return $out;
}

/** Only https links on stripe.com are accepted (Payment Links / Checkout). */
function jsp_checkout_clean_url( string $url ): string {
	$url  = esc_url_raw( trim( $url ), array( 'https' ) );
	$host = (string) wp_parse_url( $url, PHP_URL_HOST );
	return ( $url && preg_match( '/(^|\.)stripe\.com$/i', $host ) ) ? $url : '';
}

/** Link for a package slug (e.g. "starter", "elite-plus"), or '' when none is set. */
function jsp_checkout_link( string $slug ): string {
	$links = jsp_checkout_links();
	return $links[ sanitize_title( $slug ) ] ?? '';
}

/* ───────────── Settings page: Applications ▸ Checkout ───────────── */

add_action(
	'admin_menu',
	static function () {
		add_submenu_page( 'edit.php?post_type=jsp_application', __( 'Checkout', 'jsp-theme' ), __( 'Checkout', 'jsp-theme' ), 'manage_options', 'jsp-checkout', 'jsp_render_checkout_settings' );
	}
);

add_action(
	'admin_init',
	static function () {
		register_setting(
			'jsp_checkout',
			JSP_CHECKOUT_OPTION,
			array(
				'type'              => 'string',
				'sanitize_callback' => static function ( $in ) {
					$lines = array();
					foreach ( preg_split( '/\R/', (string) $in ) as $line ) {
						$p = array_map( 'trim', explode( '|', $line, 2 ) );
						if ( 2 === count( $p ) && '' !== $p[0] && jsp_checkout_clean_url( $p[1] ) ) {
							$lines[] = sanitize_text_field( $p[0] ) . ' | ' . jsp_checkout_clean_url( $p[1] );
						}
					}
					return implode( "\n", $lines );
				},
			)
		);
	}
);

function jsp_render_checkout_settings(): void {
	$value = (string) get_option( JSP_CHECKOUT_OPTION, '' );
	$thanks = get_page_by_path( 'thank-you' );
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Package checkout (Stripe)', 'jsp-theme' ); ?></h1>
		<p><?php esc_html_e( 'Each package button sends visitors to a Stripe-hosted subscription checkout. Create one recurring Payment Link per package in your Stripe dashboard, then paste the links below. Stripe handles the card details, receipts and cancellations.', 'jsp-theme' ); ?></p>
		<form method="post" action="options.php">
			<?php settings_fields( 'jsp_checkout' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="jsp-links"><?php esc_html_e( 'Payment links', 'jsp-theme' ); ?></label></th>
					<td><textarea id="jsp-links" class="large-text code" rows="6" name="<?php echo esc_attr( JSP_CHECKOUT_OPTION ); ?>" placeholder="Starter | https://buy.stripe.com/test_…"><?php echo esc_textarea( $value ); ?></textarea>
					<p class="description"><?php esc_html_e( 'One per line: Package name | Payment Link. The name must match the package heading (Starter, Pro, Elite, Elite Plus). Only https://buy.stripe.com links are accepted. A package with no link sends visitors to the application form instead.', 'jsp-theme' ); ?></p></td>
				</tr>
				<tr>
					<th scope="row"><?php esc_html_e( 'After payment', 'jsp-theme' ); ?></th>
					<td>
						<p><?php esc_html_e( 'In Stripe, set each Payment Link’s confirmation page to:', 'jsp-theme' ); ?></p>
						<p><code><?php echo esc_html( $thanks ? get_permalink( $thanks ) : home_url( '/thank-you/' ) ); ?></code> <?php echo $thanks ? '' : esc_html__( '(the page is created when the theme is activated)', 'jsp-theme' ); ?></p>
					</td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}

/* ───────────── "Thank you" page shown after Stripe redirects back ───────────── */

function jsp_create_thank_you_page(): void {
	if ( get_page_by_path( 'thank-you' ) || get_option( 'jsp_thank_you_created' ) ) {
		return;
	}
	$h = static function ( string $inner, array $o = array() ): string {
		return jsp_group( $inner, array_merge( array( 'class' => 'lf-section lf-thanks' ), $o ) );
	};
	$content = jsp_group(
		jsp_p( 'Payment received', 'lf-lab' )
		. jsp_heading( 1, 'You’re<br><em>in.</em>', 'lf-disp' )
		. jsp_p( 'Thanks for choosing LF Coaching. A receipt is on its way to your inbox, and I’ll be in touch within one working day to get you started.', 'lf-lead' )
		. jsp_buttons( array( array( 'text' => 'Back to the site', 'url' => home_url( '/' ) ) ) ),
		array( 'tag' => 'section', 'align' => 'full', 'class' => 'lf-section lf-thanks' )
	);
	$id = wp_insert_post(
		array(
			'post_type'    => 'page',
			'post_status'  => 'publish',
			'post_title'   => 'Payment received',
			'post_name'    => 'thank-you',
			'post_content' => $content,
			'meta_input'   => array( '_wp_page_template' => 'page-full' ),
		)
	);
	if ( $id && ! is_wp_error( $id ) ) {
		update_option( 'jsp_thank_you_created', 1 );
	}
}
add_action( 'after_switch_theme', 'jsp_create_thank_you_page' );
add_action( 'admin_init', 'jsp_create_thank_you_page' );
