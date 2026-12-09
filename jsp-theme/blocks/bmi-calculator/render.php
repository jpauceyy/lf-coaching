<?php
/**
 * BMI calculator block (server-rendered; behaviour in src/js/apply.js).
 *
 * @package jsp-theme
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="lf-bmi lf-rv" role="group" aria-labelledby="lf-bmi-h">
	<h3 id="lf-bmi-h"><?php esc_html_e( 'Quick BMI calculator', 'jsp-theme' ); ?></h3>
	<p class="lf-bmi-lead"><?php esc_html_e( 'Get a quick baseline before applying.', 'jsp-theme' ); ?></p>
	<div class="lf-two">
		<div class="lf-f"><label for="lf-bh"><?php esc_html_e( 'Height (cm)', 'jsp-theme' ); ?></label><input id="lf-bh" data-bmi="height" type="number" inputmode="decimal" min="100" max="250" placeholder="180"></div>
		<div class="lf-f"><label for="lf-bw"><?php esc_html_e( 'Weight (kg)', 'jsp-theme' ); ?></label><input id="lf-bw" data-bmi="weight" type="number" inputmode="decimal" min="30" max="300" placeholder="82"></div>
	</div>
	<div class="lf-bmi-out" aria-live="polite"><b data-bmi="value" style="color:#4a4a50">00.0</b><span class="lf-lab" data-bmi="category"><?php esc_html_e( 'Enter height and weight', 'jsp-theme' ); ?></span></div>
	<div class="lf-scale" aria-hidden="true"><i data-bmi="marker"></i></div>
	<div class="lf-scale-l lf-lab" aria-hidden="true"><span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>
	<p class="lf-note"><?php esc_html_e( 'BMI is a rough guide only. It doesn’t account for muscle mass, so we’ll look at the full picture together.', 'jsp-theme' ); ?></p>
</div>
