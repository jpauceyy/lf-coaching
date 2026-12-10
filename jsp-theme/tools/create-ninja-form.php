<?php
/**
 * Dev tool: (re)creates the "Coaching application" Ninja Form and stores its id in the option
 * jsp_ninja_form_id. The Apply section's form block then renders it instead of the built-in form.
 *
 * Run:  wp eval-file wp-content/themes/jsp-theme/tools/create-ninja-form.php
 */
if ( ! function_exists( 'Ninja_Forms' ) ) {
	WP_CLI::error( 'Ninja Forms is not active.' );
}

$settings = function_exists( 'jsp_form_settings' ) ? jsp_form_settings() : array( 'recipient' => get_option( 'admin_email' ), 'goals' => '', 'packages' => '' );

// Remove a previous copy.
$old = (int) get_option( 'jsp_ninja_form_id' );
if ( $old ) {
	$f = Ninja_Forms()->form( $old )->get();
	if ( $f ) {
		$f->delete();
	}
}

$form = Ninja_Forms()->form()->get();
$form->update_settings(
	array(
		'title'                     => 'Coaching application',
		'show_title'                => 0,
		'clear_complete'            => 1,
		'hide_complete'             => 1,
		'wrapper_class'             => 'lf-nf',
		'success_message'           => '',
		'allow_public_link'         => 0,
		'default_label_pos'         => 'above',
	)
)->save();
$fid = (int) $form->get_id();

$order = 0;
$add   = static function ( string $type, array $s ) use ( $fid, &$order ): void {
	$field = Ninja_Forms()->form( $fid )->field()->get();
	$field->update_settings(
		array_merge(
			array(
				'type'      => $type,
				'label_pos' => 'above',
				'order'     => ++$order,
			),
			$s
		)
	)->save();
};

$opts = static function ( array $labels ): array {
	$out = array();
	foreach ( array_values( $labels ) as $i => $label ) {
		$out[] = array( 'label' => $label, 'value' => $label, 'calc' => '', 'selected' => 0, 'order' => $i );
	}
	return $out;
};

$goals = array_values( array_filter( array_map( 'trim', preg_split( '/\R/', (string) $settings['goals'] ) ) ) );
if ( ! $goals ) {
	$goals = array( 'Weight loss', 'Weight gain / muscle', 'Strength training', 'General fitness', 'Athlete performance', 'Other' );
}
$packages = array();
foreach ( array_values( array_filter( array_map( 'trim', preg_split( '/\R/', (string) $settings['packages'] ) ) ) ) as $line ) {
	$p = array_map( 'trim', explode( '|', $line ) );
	if ( '' !== ( $p[0] ?? '' ) ) {
		$packages[] = $p[0] . ( ! empty( $p[1] ) ? ' (' . $p[1] . ' / month)' : '' );
	}
}
if ( ! $packages ) {
	$packages = array( 'Starter (£49 / month)', 'Pro (£99 / month)', 'Elite (£149 / month)', 'Elite Plus (£199 / month)' );
}

$add( 'textbox', array( 'label' => 'Full name', 'key' => 'name', 'required' => 1, 'container_class' => 'lf-half' ) );
$add( 'email', array( 'label' => 'Email address', 'key' => 'email', 'required' => 1, 'container_class' => 'lf-half' ) );
$add( 'number', array( 'label' => 'Age', 'key' => 'age', 'num_min' => 16, 'num_max' => 99, 'container_class' => 'lf-half' ) );
$add( 'listselect', array( 'label' => 'Gender', 'key' => 'gender', 'options' => array_merge( array( array( 'label' => 'Select…', 'value' => '', 'calc' => '', 'selected' => 1, 'order' => 0 ) ), $opts( array( 'Male', 'Female', 'Other' ) ) ), 'container_class' => 'lf-half' ) );
$add( 'listradio', array( 'label' => 'Primary goal', 'key' => 'goal', 'required' => 1, 'options' => $opts( $goals ), 'container_class' => 'lf-goals' ) );
$add( 'textbox', array( 'label' => 'Current weight (kg/lbs)', 'key' => 'current', 'container_class' => 'lf-half' ) );
$add( 'textbox', array( 'label' => 'Target weight (kg/lbs)', 'key' => 'target', 'container_class' => 'lf-half' ) );
$add( 'textarea', array( 'label' => 'Training experience and current routine', 'key' => 'experience' ) );
$add( 'textarea', array( 'label' => 'Injuries or health conditions', 'key' => 'injuries' ) );
$add( 'listradio', array( 'label' => 'Package of interest', 'key' => 'package', 'required' => 1, 'options' => $opts( $packages ), 'container_class' => 'lf-packages' ) );
$add( 'submit', array( 'label' => 'Get my plan →', 'key' => 'submit', 'processing_label' => 'Sending…' ) );

// Actions: store the entry, e-mail the coach, show the thank-you message.
$action = static function ( array $s ) use ( $fid ): void {
	$a = Ninja_Forms()->form( $fid )->action()->get();
	$a->update_settings( $s )->save();
};
$action( array( 'type' => 'save', 'label' => 'Store submission', 'active' => 1 ) );
$action(
	array(
		'type'         => 'email',
		'label'        => 'Email the coach',
		'active'       => 1,
		'to'           => $settings['recipient'],
		'subject'      => 'New coaching application: {field:name}',
		'email_message' => '{fields_table}',
		'reply_to'     => '{field:email}',
		'email_format' => 'html',
	)
);
$action(
	array(
		'type'            => 'successmessage',
		'label'           => 'Thank you',
		'active'          => 1,
		'success_msg'     => '<span class="lf-lab">Application received</span><h3>Thanks, {field:name}.</h3><p>' . esc_html( $settings['success'] ?? 'Luke reviews every application personally and replies by email.' ) . '</p>',
	)
);

update_option( 'jsp_ninja_form_id', $fid );
WP_CLI::success( "Ninja Form #{$fid} created." );
