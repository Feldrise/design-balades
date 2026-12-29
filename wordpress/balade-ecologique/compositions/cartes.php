<?php
defined('ABSPATH') || exit;
$cartes = array(
	array('cynorrhodons', 'Cynorrhodons sur un églantier', 'Les balades', 'Champignons, oiseaux, plantes sauvages, à Rennes et en Brocéliande.'),
	array('guide-vera', 'Vera Lorenzetti en forêt, un champignon à la main', 'Les guides', 'Vera Lorenzetti, Valentin Legendre et Val Fortina vous racontent leur façon de regarder le vivant.'),
	array('cerf-lisiere', 'Cerf élaphe dans un pré, devant une lisière d’automne', 'Pour les groupes', 'Écoles, entreprises, centres de loisirs : balades, ateliers et conférences sur devis.'),
);
?>
<!-- wp:columns {"className":"bel-cartes","templateLock":"contentOnly"} -->
<div class="wp-block-columns bel-cartes"><?php foreach ($cartes as list($photo, $texte, $titre, $phrase)) : ?><!-- wp:column -->
<div class="wp-block-column"><!-- wp:group {"className":"bel-guide","layout":{"type":"default"}} -->
<div class="wp-block-group bel-guide"><!-- wp:image -->
<figure class="wp-block-image"><img src="<?php echo esc_url("$images/$photo.webp"); ?>" alt="<?php echo esc_attr($texte); ?>"/></figure>
<!-- /wp:image -->

<!-- wp:group {"className":"bel-guide__texte","layout":{"type":"default"}} -->
<div class="wp-block-group bel-guide__texte"><!-- wp:heading -->
<h2 class="wp-block-heading"><?php echo esc_html($titre); ?></h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php echo esc_html($phrase); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:column --><?php endforeach; ?></div>
<!-- /wp:columns -->
