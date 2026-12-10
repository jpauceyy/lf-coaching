<?php
/**
 * Coaching application block (server-rendered; behaviour in src/js/apply.js, handler in inc/forms.php).
 *
 * @package jsp-theme
 */

defined( 'ABSPATH' ) || exit;

// Ninja Forms takes over when a form has been created for the site (tools/create-ninja-form.php sets jsp_ninja_form_id).
$jsp_nf = (int) get_option( 'jsp_ninja_form_id' );
if ( $jsp_nf && function_exists( 'Ninja_Forms' ) ) {
	if ( defined( 'REST_REQUEST' ) && REST_REQUEST ) { // block editor preview: Ninja Forms renders with JavaScript
		echo '<div class="lf-nf-note"><span class="lf-lab">' . esc_html__( 'Application form', 'jsp-theme' ) . '</span><p>' . esc_html__( 'The Ninja Forms application form shows here on the live page. Edit its fields under Ninja Forms in the admin menu.', 'jsp-theme' ) . '</p></div>';
		return;
	}
	echo '<div class="lf-nf-wrap">' . do_shortcode( '[ninja_forms id="' . $jsp_nf . '"]' ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput
	return;
}

$jsp_s        = jsp_form_settings();
$jsp_goals    = jsp_lines( $jsp_s['goals'] );
$jsp_packages = jsp_form_packages();
?>
<div class="lf-app" data-endpoint="<?php echo esc_url( rest_url( 'jsp/v1/application' ) ); ?>" data-thanks="<?php echo esc_attr( $jsp_s['thanks'] ); ?>" data-success="<?php echo esc_attr( $jsp_s['success'] ); ?>" data-steps="<?php echo esc_attr( 'About you|Your goals|Package' ); ?>">
	<div class="lf-stp-h"><span class="lf-lab" data-step-label aria-live="polite"><?php esc_html_e( 'Step 1 of 3 · About you', 'jsp-theme' ); ?></span><span class="lf-pbar" aria-hidden="true"><i data-pbar></i></span></div>

	<form novalidate>
		<div class="lf-hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>

		<fieldset class="lf-st" data-st="1"><legend class="lf-sr"><?php esc_html_e( 'About you', 'jsp-theme' ); ?></legend>
			<div class="lf-f"><label for="lf-nm"><?php esc_html_e( 'Full name', 'jsp-theme' ); ?></label><input id="lf-nm" type="text" name="name" autocomplete="name" required><span class="lf-err" aria-live="polite"></span></div>
			<div class="lf-f"><label for="lf-em"><?php esc_html_e( 'Email address', 'jsp-theme' ); ?></label><input id="lf-em" type="email" name="email" autocomplete="email" required><span class="lf-err" aria-live="polite"></span></div>
			<div class="lf-f"><label for="lf-ag"><?php esc_html_e( 'Age', 'jsp-theme' ); ?></label><input id="lf-ag" type="number" name="age" inputmode="numeric" min="16" max="99"></div>
			<div class="lf-f"><label for="lf-gd"><?php esc_html_e( 'Gender', 'jsp-theme' ); ?></label><select id="lf-gd" name="gender"><option value=""><?php esc_html_e( 'Select…', 'jsp-theme' ); ?></option><option><?php esc_html_e( 'Male', 'jsp-theme' ); ?></option><option><?php esc_html_e( 'Female', 'jsp-theme' ); ?></option><option><?php esc_html_e( 'Other', 'jsp-theme' ); ?></option></select></div>
			<div class="lf-nav-st full"><span></span><button class="lf-btn lf-btn-p" type="button" data-go="2"><?php esc_html_e( 'Next: your goals', 'jsp-theme' ); ?> <span aria-hidden="true">→</span></button></div>
		</fieldset>

		<fieldset class="lf-st" data-st="2" hidden><legend class="lf-sr"><?php esc_html_e( 'Your goals', 'jsp-theme' ); ?></legend>
			<fieldset class="lf-f lf-goals full"><legend><?php esc_html_e( 'Primary goal', 'jsp-theme' ); ?></legend>
				<div>
					<?php foreach ( $jsp_goals as $jsp_i => $jsp_goal ) : ?>
						<input type="radio" name="goal" id="lf-g<?php echo (int) $jsp_i; ?>" value="<?php echo esc_attr( $jsp_goal ); ?>"><label class="g" for="lf-g<?php echo (int) $jsp_i; ?>"><?php echo esc_html( $jsp_goal ); ?></label>
					<?php endforeach; ?>
				</div>
				<span class="lf-err" aria-live="polite"></span>
			</fieldset>
			<div class="lf-f"><label for="lf-cw"><?php esc_html_e( 'Current weight (kg/lbs)', 'jsp-theme' ); ?></label><input id="lf-cw" type="text" name="current"></div>
			<div class="lf-f"><label for="lf-tw"><?php esc_html_e( 'Target weight (kg/lbs)', 'jsp-theme' ); ?></label><input id="lf-tw" type="text" name="target"></div>
			<div class="lf-f full"><label for="lf-ex"><?php esc_html_e( 'Training experience and current routine', 'jsp-theme' ); ?></label><textarea id="lf-ex" name="experience"></textarea></div>
			<div class="lf-f full"><label for="lf-inj"><?php esc_html_e( 'Injuries or health conditions', 'jsp-theme' ); ?></label><textarea id="lf-inj" name="injuries"></textarea></div>
			<div class="lf-nav-st full"><button class="lf-btn lf-btn-g" type="button" data-go="1"><span aria-hidden="true">←</span> <?php esc_html_e( 'Back', 'jsp-theme' ); ?></button><button class="lf-btn lf-btn-p" type="button" data-go="3"><?php esc_html_e( 'Next: package', 'jsp-theme' ); ?> <span aria-hidden="true">→</span></button></div>
		</fieldset>

		<fieldset class="lf-st" data-st="3" hidden><legend class="lf-sr"><?php esc_html_e( 'Package of interest', 'jsp-theme' ); ?></legend>
			<fieldset class="lf-f full"><legend><?php esc_html_e( 'Package of interest', 'jsp-theme' ); ?></legend>
				<div class="lf-pk-grid">
					<?php foreach ( $jsp_packages as $jsp_i => $jsp_pkg ) : ?>
						<input type="radio" name="pkg" id="lf-k<?php echo (int) $jsp_i; ?>" value="<?php echo esc_attr( $jsp_pkg['value'] ); ?>" data-name="<?php echo esc_attr( strtolower( $jsp_pkg['name'] ) ); ?>"><label for="lf-k<?php echo (int) $jsp_i; ?>"><b><?php echo esc_html( $jsp_pkg['name'] ); ?></b><?php if ( $jsp_pkg['price'] ) : ?><em><?php echo esc_html( $jsp_pkg['price'] ); ?> / month</em><?php endif; ?><span><?php echo esc_html( $jsp_pkg['blurb'] ); ?></span></label>
					<?php endforeach; ?>
				</div>
				<span class="lf-err" aria-live="polite"></span>
			</fieldset>
			<p class="full lf-sub-note"><?php echo esc_html( $jsp_s['success'] ); ?></p>
			<p class="full lf-err" data-form-error role="alert"></p>
			<div class="lf-nav-st full"><button class="lf-btn lf-btn-g" type="button" data-go="2"><span aria-hidden="true">←</span> <?php esc_html_e( 'Back', 'jsp-theme' ); ?></button><button class="lf-btn lf-btn-p" type="submit"><?php esc_html_e( 'Get my plan', 'jsp-theme' ); ?> <span aria-hidden="true">→</span></button></div>
		</fieldset>
	</form>

	<div class="lf-done" tabindex="-1" aria-live="polite">
		<span class="lf-lab"><?php esc_html_e( 'Application received', 'jsp-theme' ); ?></span>
		<h3 data-done-h><?php esc_html_e( 'Thanks.', 'jsp-theme' ); ?></h3>
		<p data-done-p></p>
		<button class="lf-btn lf-btn-g" type="button" data-again><?php esc_html_e( 'Submit another application', 'jsp-theme' ); ?></button>
	</div>
</div>
