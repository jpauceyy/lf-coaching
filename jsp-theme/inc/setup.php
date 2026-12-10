<?php
/**
 * Theme setup, assets, block styles, pattern category, splash loader and first-run content.
 *
 * @package jsp-theme
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'after_setup_theme',
	static function () {
		load_theme_textdomain( 'jsp-theme', get_template_directory() . '/languages' );
		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'responsive-embeds' );
		add_theme_support( 'editor-styles' );
		add_theme_support( 'html5', array( 'style', 'script', 'search-form', 'gallery', 'caption' ) );
		// Same tokens + components as the front end, minus the browser reset.
		add_editor_style( 'assets/css/editor.css' );
	}
);

/** Front-end assets. The files are compiled by `npm run build` (Tailwind CSS v4 + esbuild). */
add_action(
	'wp_enqueue_scripts',
	static function () {
		$css = get_theme_file_path( 'assets/css/theme.css' );
		$js  = get_theme_file_path( 'assets/js/theme.js' );
		wp_enqueue_style( 'jsp-theme', get_theme_file_uri( 'assets/css/theme.css' ), array(), file_exists( $css ) ? (string) filemtime( $css ) : wp_get_theme()->get( 'Version' ) );
		wp_enqueue_script( 'jsp-theme', get_theme_file_uri( 'assets/js/theme.js' ), array(), file_exists( $js ) ? (string) filemtime( $js ) : wp_get_theme()->get( 'Version' ), array( 'in_footer' => true, 'strategy' => 'defer' ) );
	}
);

/** Is the splash loader wanted on this request? Front page with the hero on it, once per session. */
function jsp_has_splash(): bool {
	if ( ! is_front_page() || is_admin() ) {
		return false;
	}
	$id = get_queried_object_id();
	if ( ! $id || ! str_contains( (string) get_post_field( 'post_content', $id ), 'lf-hero-wrap' ) ) {
		return false;
	}
	return (bool) apply_filters( 'jsp_theme_splash', true );
}

/** `js` class (arms reveal animations) and `pre` class (splash visible) are set before first paint. */
add_action(
	'wp_head',
	static function () {
		$pre = jsp_has_splash()
			? "if(!matchMedia('(prefers-reduced-motion: reduce)').matches){try{if(!sessionStorage.getItem('lfSplash'))r.classList.add('pre')}catch(e){r.classList.add('pre')}}"
			: '';
		echo '<script>(function(r){r.classList.add("js");' . $pre . '})(document.documentElement)</script>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput
		if ( is_front_page() ) {
			foreach ( array( 'anton-latin-400-normal', 'archivo-latin-wdth-normal', 'inter-tight-latin-400-normal' ) as $font ) {
				printf( '<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n", esc_url( get_theme_file_uri( "assets/fonts/{$font}.woff2" ) ) );
			}
		}
	},
	1
);

add_action(
	'wp_body_open',
	static function () {
		if ( ! jsp_has_splash() ) {
			return;
		}
		?>
		<div class="lf-splash-red" id="lfSplashRed" aria-hidden="true"></div>
		<div class="lf-splash" id="lfSplash" aria-hidden="true">
			<div class="lf-splash-in">
				<?php echo jsp_logo_svg(); // phpcs:ignore WordPress.Security.EscapeOutput ?>
				<span class="lf-lab"><?php echo esc_html( get_bloginfo( 'name' ) ); ?> · <?php esc_html_e( 'Online coaching', 'jsp-theme' ); ?></span>
				<svg class="lf-splash-fig" id="lfSplashFig"></svg>
				<div class="lf-splash-row"><span class="lf-lab" id="lfSplashPh">Setup</span><b id="lfSplashPct">0</b></div>
				<div class="lf-splash-bar"><i id="lfSplashBar"></i></div>
			</div>
		</div>
		<?php
	}
);

/* ───────────── Editor niceties: block styles + pattern category ───────────── */

add_action(
	'init',
	static function () {
		register_block_style( 'core/button', array( 'name' => 'ghost', 'label' => __( 'Ghost (graphite)', 'jsp-theme' ) ) );
		register_block_style( 'core/group', array( 'name' => 'light', 'label' => __( 'Light section', 'jsp-theme' ) ) );
		register_block_style( 'core/group', array( 'name' => 'graphite', 'label' => __( 'Graphite section', 'jsp-theme' ) ) );
		register_block_style( 'core/group', array( 'name' => 'red', 'label' => __( 'Red section', 'jsp-theme' ) ) );
	}
);

add_action(
	'init',
	static function () {
		register_block_pattern_category( 'jsp-theme', array( 'label' => __( 'JSP Theme — LF Coaching', 'jsp-theme' ) ) );
	},
	5
);

/** Custom blocks (application form, BMI calculator): server-rendered, auto-registered in the editor (WP 6.7+). */
add_action(
	'init',
	static function () {
		foreach ( array( 'application-form', 'bmi-calculator' ) as $block ) {
			register_block_type( get_theme_file_path( "blocks/{$block}" ) );
		}
	}
);

/* ───────────── First run: build the Home page and make it the front page ───────────── */

/**
 * On activation, create a "Home" page from the home pattern and set it as the static front page —
 * but only when the site has no static front page yet, so an existing setup is never overwritten.
 */
function jsp_create_home_page(): void {
	if ( 'page' === get_option( 'show_on_front' ) && (int) get_option( 'page_on_front' ) ) {
		return;
	}
	$existing = get_page_by_path( 'home' );
	$id       = $existing ? $existing->ID : wp_insert_post(
		array(
			'post_type'    => 'page',
			'post_status'  => 'publish',
			'post_title'   => 'Home',
			'post_name'    => 'home',
			'post_content' => jsp_home_content(),
		)
	);
	if ( $id && ! is_wp_error( $id ) ) {
		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', (int) $id );
	}
}
add_action( 'after_switch_theme', 'jsp_create_home_page' );

/** Favicon: the LF logo mark (used on the site, wp-admin and the login screen unless a Site Icon is set in the Customizer). */
function jsp_favicon(): void {
	if ( function_exists( 'has_site_icon' ) && has_site_icon() ) {
		return;
	}
	printf( '<link rel="icon" type="image/svg+xml" href="%s">' . "\n", esc_url( get_theme_file_uri( 'assets/img/favicon.svg' ) ) );
}
add_action( 'wp_head', 'jsp_favicon', 1 );
add_action( 'admin_head', 'jsp_favicon', 1 );
add_action( 'login_head', 'jsp_favicon', 1 );
