<?php
/**
 * Coaching application form: settings, storage (custom post type), REST endpoint, e-mail.
 *
 * Everything an editor needs lives under  Applications ▸ Form settings  (recipient, packages, goals,
 * thank-you copy) so no code is needed to change what the form offers.
 *
 * @package jsp-theme
 */

defined( 'ABSPATH' ) || exit;

const JSP_FORM_OPTION = 'jsp_form_settings';

/** Default form settings. */
function jsp_form_defaults(): array {
	return array(
		'recipient' => get_option( 'admin_email' ),
		'packages'  => "Starter | £49 | Self-starters needing direction\nPro | £99 | Training + nutrition, weekly check-ins\nElite | £149 | 24/7 WhatsApp, video check-ins\nElite Plus | £199 | Daily accountability, 1-on-1",
		'goals'     => "Weight loss\nWeight gain / muscle\nStrength training\nGeneral fitness\nAthlete performance\nOther",
		'thanks'    => 'Thanks, {name}.',
		'success'   => 'Luke reviews every application personally and replies by email.',
	);
}

/** Saved settings merged over defaults. */
function jsp_form_settings(): array {
	$saved = get_option( JSP_FORM_OPTION, array() );
	return wp_parse_args( is_array( $saved ) ? array_filter( $saved, static fn( $v ) => '' !== $v && null !== $v ) : array(), jsp_form_defaults() );
}

/** Split a textarea into trimmed non-empty lines. */
function jsp_lines( string $text ): array {
	return array_values( array_filter( array_map( 'trim', preg_split( '/\R/', $text ) ) ) );
}

/** Packages as [ name, price, blurb, value ]. */
function jsp_form_packages(): array {
	$out = array();
	foreach ( jsp_lines( jsp_form_settings()['packages'] ) as $line ) {
		$p      = array_map( 'trim', explode( '|', $line ) );
		$name   = $p[0] ?? '';
		$price  = $p[1] ?? '';
		$blurb  = $p[2] ?? '';
		if ( '' === $name ) {
			continue;
		}
		$out[] = array(
			'name'  => $name,
			'price' => $price,
			'blurb' => $blurb,
			'value' => $price ? "{$name} ({$price})" : $name,
		);
	}
	return $out;
}

/* ───────────── Custom post type: stored applications ───────────── */

add_action(
	'init',
	static function () {
		register_post_type(
			'jsp_application',
			array(
				'labels'          => array(
					'name'          => __( 'Applications', 'jsp-theme' ),
					'singular_name' => __( 'Application', 'jsp-theme' ),
					'menu_name'     => __( 'Applications', 'jsp-theme' ),
					'search_items'  => __( 'Search applications', 'jsp-theme' ),
					'not_found'     => __( 'No applications yet.', 'jsp-theme' ),
					'all_items'     => __( 'All applications', 'jsp-theme' ),
				),
				'public'          => false,
				'show_ui'         => true,
				'show_in_menu'    => true,
				'show_in_rest'    => false,
				'menu_icon'       => 'dashicons-clipboard',
				'menu_position'   => 26,
				'supports'        => array( 'title' ),
				'capability_type' => 'post',
				'capabilities'    => array( 'create_posts' => 'do_not_allow' ),
				'map_meta_cap'    => true,
				'rewrite'         => false,
				'has_archive'     => false,
			)
		);
	}
);

const JSP_APP_FIELDS = array(
	'name'       => 'Name',
	'email'      => 'Email',
	'age'        => 'Age',
	'gender'     => 'Gender',
	'goal'       => 'Primary goal',
	'current'    => 'Current weight',
	'target'     => 'Target weight',
	'experience' => 'Training experience & routine',
	'injuries'   => 'Injuries / health conditions',
	'pkg'        => 'Package of interest',
);

add_action(
	'add_meta_boxes',
	static function () {
		add_meta_box(
			'jsp_application_details',
			__( 'Application details', 'jsp-theme' ),
			static function ( WP_Post $post ) {
				echo '<table class="widefat striped"><tbody>';
				foreach ( JSP_APP_FIELDS as $key => $label ) {
					$val = get_post_meta( $post->ID, "_jsp_{$key}", true );
					printf( '<tr><th style="width:220px">%s</th><td>%s</td></tr>', esc_html( $label ), nl2br( esc_html( (string) $val ) ) );
				}
				echo '</tbody></table>';
			},
			'jsp_application',
			'normal',
			'high'
		);
	}
);

add_filter(
	'manage_jsp_application_posts_columns',
	static fn( $cols ) => array(
		'cb'        => $cols['cb'] ?? '',
		'title'     => __( 'Applicant', 'jsp-theme' ),
		'jsp_email' => __( 'Email', 'jsp-theme' ),
		'jsp_goal'  => __( 'Goal', 'jsp-theme' ),
		'jsp_pkg'   => __( 'Package', 'jsp-theme' ),
		'date'      => __( 'Received', 'jsp-theme' ),
	)
);
add_action(
	'manage_jsp_application_posts_custom_column',
	static function ( $col, $id ) {
		$map = array( 'jsp_email' => 'email', 'jsp_goal' => 'goal', 'jsp_pkg' => 'pkg' );
		if ( isset( $map[ $col ] ) ) {
			echo esc_html( (string) get_post_meta( $id, '_jsp_' . $map[ $col ], true ) );
		}
	},
	10,
	2
);

/* ───────────── Settings page ───────────── */

add_action(
	'admin_menu',
	static function () {
		add_submenu_page( 'edit.php?post_type=jsp_application', __( 'Form settings', 'jsp-theme' ), __( 'Form settings', 'jsp-theme' ), 'manage_options', 'jsp-form-settings', 'jsp_render_form_settings' );
	}
);

add_action(
	'admin_init',
	static function () {
		register_setting(
			'jsp_form',
			JSP_FORM_OPTION,
			array(
				'type'              => 'array',
				'sanitize_callback' => static function ( $in ) {
					$in = is_array( $in ) ? $in : array();
					return array(
						'recipient' => sanitize_email( $in['recipient'] ?? '' ),
						'packages'  => sanitize_textarea_field( $in['packages'] ?? '' ),
						'goals'     => sanitize_textarea_field( $in['goals'] ?? '' ),
						'thanks'    => sanitize_text_field( $in['thanks'] ?? '' ),
						'success'   => sanitize_text_field( $in['success'] ?? '' ),
					);
				},
			)
		);
	}
);

function jsp_render_form_settings(): void {
	$s = jsp_form_settings();
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Application form settings', 'jsp-theme' ); ?></h1>
		<form method="post" action="options.php">
			<?php settings_fields( 'jsp_form' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="jsp-recipient"><?php esc_html_e( 'Send applications to', 'jsp-theme' ); ?></label></th>
					<td><input id="jsp-recipient" class="regular-text" type="email" name="<?php echo esc_attr( JSP_FORM_OPTION ); ?>[recipient]" value="<?php echo esc_attr( $s['recipient'] ); ?>">
					<p class="description"><?php esc_html_e( 'Every application is also saved under Applications, so nothing is lost if an email fails to send.', 'jsp-theme' ); ?></p></td>
				</tr>
				<tr>
					<th scope="row"><label for="jsp-packages"><?php esc_html_e( 'Packages in the form', 'jsp-theme' ); ?></label></th>
					<td><textarea id="jsp-packages" class="large-text code" rows="6" name="<?php echo esc_attr( JSP_FORM_OPTION ); ?>[packages]"><?php echo esc_textarea( $s['packages'] ); ?></textarea>
					<p class="description"><?php esc_html_e( 'One per line: Name | Price | Short description. The Name must match the heading on the package card so “Choose …” pre-selects it.', 'jsp-theme' ); ?></p></td>
				</tr>
				<tr>
					<th scope="row"><label for="jsp-goals"><?php esc_html_e( 'Goal options', 'jsp-theme' ); ?></label></th>
					<td><textarea id="jsp-goals" class="large-text" rows="6" name="<?php echo esc_attr( JSP_FORM_OPTION ); ?>[goals]"><?php echo esc_textarea( $s['goals'] ); ?></textarea>
					<p class="description"><?php esc_html_e( 'One per line.', 'jsp-theme' ); ?></p></td>
				</tr>
				<tr>
					<th scope="row"><label for="jsp-thanks"><?php esc_html_e( 'Thank-you heading', 'jsp-theme' ); ?></label></th>
					<td><input id="jsp-thanks" class="regular-text" type="text" name="<?php echo esc_attr( JSP_FORM_OPTION ); ?>[thanks]" value="<?php echo esc_attr( $s['thanks'] ); ?>">
					<p class="description"><?php esc_html_e( '{name} is replaced with the applicant’s first name.', 'jsp-theme' ); ?></p></td>
				</tr>
				<tr>
					<th scope="row"><label for="jsp-success"><?php esc_html_e( 'Thank-you message', 'jsp-theme' ); ?></label></th>
					<td><input id="jsp-success" class="large-text" type="text" name="<?php echo esc_attr( JSP_FORM_OPTION ); ?>[success]" value="<?php echo esc_attr( $s['success'] ); ?>"></td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}

/* ───────────── REST endpoint ───────────── */

add_action(
	'rest_api_init',
	static function () {
		register_rest_route(
			'jsp/v1',
			'/application',
			array(
				'methods'             => 'POST',
				'callback'            => 'jsp_handle_application',
				'permission_callback' => '__return_true',
			)
		);
	}
);

function jsp_handle_application( WP_REST_Request $req ) {
	$in = $req->get_json_params();
	$in = is_array( $in ) ? $in : array();

	// Honeypot: bots fill the hidden field. Pretend success so they learn nothing.
	if ( ! empty( $in['website'] ) ) {
		return rest_ensure_response( array( 'ok' => true ) );
	}
	// Humans need a few seconds to get through three steps.
	if ( (int) ( $in['t'] ?? 0 ) < 3000 ) {
		return new WP_Error( 'jsp_too_fast', __( 'Please take a moment to complete the form and try again.', 'jsp-theme' ), array( 'status' => 400 ) );
	}
	// Light rate limit: 5 per hour per IP.
	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : 'x';
	$key = 'jsp_app_' . md5( $ip );
	$n   = (int) get_transient( $key );
	if ( $n >= 5 ) {
		return new WP_Error( 'jsp_rate', __( 'Too many applications from this connection. Please try again later.', 'jsp-theme' ), array( 'status' => 429 ) );
	}

	$clean = array();
	foreach ( array_keys( JSP_APP_FIELDS ) as $k ) {
		$v           = $in[ $k ] ?? '';
		$clean[ $k ] = in_array( $k, array( 'experience', 'injuries' ), true )
			? sanitize_textarea_field( mb_substr( (string) $v, 0, 2000 ) )
			: sanitize_text_field( mb_substr( (string) $v, 0, 200 ) );
	}
	$clean['email'] = sanitize_email( $clean['email'] );

	if ( '' === $clean['name'] ) {
		return new WP_Error( 'jsp_name', __( 'Please add your name.', 'jsp-theme' ), array( 'status' => 400 ) );
	}
	if ( ! is_email( $clean['email'] ) ) {
		return new WP_Error( 'jsp_email', __( 'Please add a valid email address.', 'jsp-theme' ), array( 'status' => 400 ) );
	}
	if ( ! in_array( $clean['goal'], jsp_lines( jsp_form_settings()['goals'] ), true ) ) {
		return new WP_Error( 'jsp_goal', __( 'Choose your primary goal.', 'jsp-theme' ), array( 'status' => 400 ) );
	}
	if ( ! in_array( $clean['pkg'], wp_list_pluck( jsp_form_packages(), 'value' ), true ) ) {
		return new WP_Error( 'jsp_pkg', __( 'Choose a package.', 'jsp-theme' ), array( 'status' => 400 ) );
	}

	set_transient( $key, $n + 1, HOUR_IN_SECONDS );

	$id = wp_insert_post(
		array(
			'post_type'   => 'jsp_application',
			'post_status' => 'private',
			'post_title'  => sprintf( '%s — %s', $clean['name'], $clean['pkg'] ),
		)
	);
	if ( $id && ! is_wp_error( $id ) ) {
		foreach ( $clean as $k => $v ) {
			update_post_meta( $id, "_jsp_{$k}", $v );
		}
	}

	$body = '';
	foreach ( JSP_APP_FIELDS as $k => $label ) {
		$body .= $label . ': ' . ( '' !== $clean[ $k ] ? $clean[ $k ] : '—' ) . "\n\n";
	}
	$to   = jsp_form_settings()['recipient'];
	$name = preg_replace( '/[\r\n]+/', ' ', $clean['name'] );
	wp_mail(
		$to,
		sprintf( '[%s] New coaching application: %s', wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ), $name ),
		$body,
		array( 'Reply-To: ' . $clean['email'] )
	);

	return rest_ensure_response( array( 'ok' => true ) );
}
