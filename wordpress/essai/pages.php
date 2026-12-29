<?php
// Avec l'extension : une page faite de nos compositions, telles qu'on les insère dans l'éditeur.
if (!get_page_by_path('accueil-essai')) {
	$compositions = WP_Block_Patterns_Registry::get_instance();
	$contenu = '';
	foreach (array('ouverture-bergeronnette', 'cartes') as $nom) {
		$contenu .= $compositions->get_registered("balade-ecologique/$nom")['content'] . "\n\n";
	}
	$page = wp_insert_post(array('post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'Accueil', 'post_name' => 'accueil-essai', 'post_content' => $contenu));
	update_option('show_on_front', 'page');
	update_option('page_on_front', $page);
}
flush_rewrite_rules();
