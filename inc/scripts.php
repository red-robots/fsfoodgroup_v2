<?php
/**
 * Enqueue scripts and styles.
 */
function bellaworks_scripts() {
	wp_enqueue_style( 'bellaworks-style', 
		get_stylesheet_uri(),
		array(),
		'1.34'
		);

	wp_deregister_script('jquery');
		wp_register_script('jquery', 'https://ajax.googleapis.com/ajax/libs/jquery/1.10.2/jquery.min.js', false, '1.10.2', true);
		wp_enqueue_script('jquery');

	

	wp_enqueue_script( 
			'bellaworks-blocks', 
			get_template_directory_uri() . '/assets/js/vendors.js', 
			array(), '20120206', 
			true 
		);
	wp_enqueue_script( 
			'bellaworks-masonary', 
			get_template_directory_uri() . '/assets/js/vendors/masonary.js', 
			array(), '20120206', 
			true 
		);

	wp_enqueue_script( 
			'bellaworks-custom', 
			get_template_directory_uri() . '/assets/js/custom.js', 
			array(), '20120206', 
			true 
		);

	// Accessibility fixes (header menus, mobile menu, new-tab notices). No build step.
	wp_enqueue_style( 'bellaworks-a11y',
		get_template_directory_uri() . '/assets/css/a11y.css',
		array( 'bellaworks-style' ),
		'1.0'
	);
	wp_enqueue_script(
		'bellaworks-a11y',
		get_template_directory_uri() . '/assets/js/a11y.js',
		array( 'jquery', 'bellaworks-custom' ), '1.0',
		true
	);


	if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
		wp_enqueue_script( 'comment-reply' );
	}
}
add_action( 'wp_enqueue_scripts', 'bellaworks_scripts' );