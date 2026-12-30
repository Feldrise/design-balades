<?php defined('ABSPATH') || exit; ?>
<!-- wp:group {"className":"bel-haut","templateLock":"contentOnly","layout":{"type":"default"}} -->
<div class="wp-block-group bel-haut"><!-- wp:columns {"verticalAlignment":"bottom","className":"bel-ouverture"} -->
<div class="wp-block-columns are-vertically-aligned-bottom bel-ouverture"><!-- wp:column {"verticalAlignment":"center","width":"58%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:58%"><!-- wp:heading {"level":1} -->
<h1 class="wp-block-heading">Rencontrez la biodiversité qui vous entoure</h1>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Dites en deux phrases ce qu’on trouve ici, et pour qui.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button {"className":"is-style-jaune"} -->
<div class="wp-block-button is-style-jaune"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url(\BaladeEcologique\RESERVER); ?>">Voir le programme</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"bottom","width":"42%"} -->
<div class="wp-block-column is-vertically-aligned-bottom" style="flex-basis:42%"><!-- wp:image -->
<figure class="wp-block-image"><img src="<?php echo esc_url("$images/scene-$scene.webp"); ?>" alt=""/></figure>
<!-- /wp:image --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
