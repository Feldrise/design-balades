<?php
// Avant l'extension : les réglages de la vitrine relevés sur ses pages publiques, et un article écrit comme les anciens.
$reglages = get_option('astra-settings', array());
$reglages['site-content-layout'] = 'content-boxed-container';
$reglages['site-sidebar-layout'] = 'right-sidebar';
$reglages['body-font-family'] = "'Lora', serif";
$reglages['headings-font-family'] = "'Lato', sans-serif";
$reglages['headings-font-weight'] = '700';
$reglages['link-color'] = '#5aba84';
$reglages['theme-color'] = '#5aba84';
$reglages['display-site-title-responsive'] = array('desktop' => false, 'tablet' => false, 'mobile' => false);
$reglages['display-site-title'] = false;
update_option('astra-settings', $reglages);
update_option('permalink_structure', '/%postname%/');
update_option('blogdescription', '');

require_once ABSPATH . 'wp-admin/includes/image.php';
$photo = wp_upload_bits('cerf.webp', null, file_get_contents(WP_PLUGIN_DIR . '/balade-ecologique/images/cerf-lisiere.webp'));
$logo = wp_upload_bits('logo.webp', null, file_get_contents('/essai/logo.webp'));
$image = wp_insert_attachment(array('post_mime_type' => 'image/webp', 'post_title' => 'logo', 'post_status' => 'inherit'), $logo['file']);
wp_update_attachment_metadata($image, wp_generate_attachment_metadata($image, $logo['file']));
set_theme_mod('custom_logo', $image);

$ancien = <<<HTML
<!-- wp:spacer {"height":"20px"} --><div style="height:20px" aria-hidden="true" class="wp-block-spacer"></div><!-- /wp:spacer -->
<!-- wp:paragraph --><p>Un article écrit avant l’extension. Le <em>cerf élaphe</em> se tient souvent en lisière, à la tombée du jour. Voir <a href="#">le programme</a>.</p><!-- /wp:paragraph -->
<!-- wp:image {"sizeSlug":"large"} --><figure class="wp-block-image size-large"><img src="{$photo['url']}" alt="Cerf élaphe dans un pré"/><figcaption class="wp-element-caption">Un cerf élaphe, en lisière.</figcaption></figure><!-- /wp:image -->
<!-- wp:heading --><h2 class="wp-block-heading">Où le chercher ?</h2><!-- /wp:heading -->
<!-- wp:paragraph {"textColor":"ast-global-color-0"} --><p class="has-ast-global-color-0-color has-text-color">Un paragraphe dans la couleur du thème.</p><!-- /wp:paragraph -->
<!-- wp:paragraph {"textColor":"vivid-red","fontSize":"large"} --><p class="has-vivid-red-color has-text-color has-large-font-size">Un paragraphe dans une couleur et une taille de WordPress.</p><!-- /wp:paragraph -->
<!-- wp:paragraph {"style":{"color":{"text":"#1d4ed8","background":"#fef3c7"},"typography":{"fontSize":"22px"}}} --><p class="has-text-color has-background" style="color:#1d4ed8;background-color:#fef3c7;font-size:22px">Un paragraphe dans des couleurs et une taille choisies à la main.</p><!-- /wp:paragraph -->
<!-- wp:heading {"level":4} --><h4 class="wp-block-heading">Ce qu’il mange</h4><!-- /wp:heading -->
<!-- wp:list --><ul class="wp-block-list"><!-- wp:list-item --><li>De l’herbe</li><!-- /wp:list-item --><!-- wp:list-item --><li>Des écorces</li><!-- /wp:list-item --></ul><!-- /wp:list -->
<!-- wp:quote --><blockquote class="wp-block-quote"><!-- wp:paragraph --><p>On l’entend avant de le voir.</p><!-- /wp:paragraph --><cite>Un carnet de terrain</cite></blockquote><!-- /wp:quote -->
<!-- wp:table --><figure class="wp-block-table"><table><tbody><tr><td>Mâle</td><td>Cerf</td></tr><tr><td>Femelle</td><td>Biche</td></tr></tbody></table></figure><!-- /wp:table -->
<!-- wp:buttons --><div class="wp-block-buttons"><!-- wp:button {"style":{"color":{"background":"#5aba84"}}} --><div class="wp-block-button"><a class="wp-block-button__link has-background wp-element-button" href="#" style="background-color:#5aba84">Voir le programme</a></div><!-- /wp:button --></div><!-- /wp:buttons -->
<p>Un reste de l’ancien éditeur, sans bloc, <strong>en gras</strong>.</p>
HTML;
$article = wp_insert_post(array('post_title' => 'Le cerf, à la tombée du jour', 'post_name' => 'ancien-article', 'post_status' => 'publish', 'post_content' => $ancien, 'post_date' => '2024-10-12 10:00:00'));

$ids = array();
foreach (array('Programme', 'Qui sommes-nous ?', 'Contact') as $titre) {
	$ids[$titre] = wp_insert_post(array('post_type' => 'page', 'post_status' => 'publish', 'post_title' => $titre, 'post_content' => '<!-- wp:paragraph --><p>Une page d’essai.</p><!-- /wp:paragraph -->'));
}
$menu = wp_create_nav_menu('Principal');
foreach ($ids as $titre => $id) {
	wp_update_nav_menu_item($menu, 0, array('menu-item-title' => $titre, 'menu-item-object' => 'page', 'menu-item-object-id' => $id, 'menu-item-type' => 'post_type', 'menu-item-status' => 'publish'));
}
$lieux = get_theme_mod('nav_menu_locations', array());
$lieux['primary'] = $menu;
$lieux['footer_menu'] = $menu;
set_theme_mod('nav_menu_locations', $lieux);
