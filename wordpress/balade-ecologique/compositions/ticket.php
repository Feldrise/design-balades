<?php defined('ABSPATH') || exit; ?>
<!-- wp:group {"className":"bel-ticket","templateLock":"contentOnly","layout":{"type":"default"}} -->
<div class="wp-block-group bel-ticket"><!-- wp:group {"className":"bel-ticket__haut","layout":{"type":"default"}} -->
<div class="wp-block-group bel-ticket__haut"><!-- wp:heading {"level":3,"className":"bel-ticket__date"} -->
<h3 class="wp-block-heading bel-ticket__date">Samedi 23 janvier, 14h</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><strong>Le titre de la balade</strong></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Le lieu, avec le nom du guide</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:group {"className":"bel-ticket__souche","layout":{"type":"default"}} -->
<div class="wp-block-group bel-ticket__souche"><!-- wp:group {"className":"bel-ticket__ligne","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between"}} -->
<div class="wp-block-group bel-ticket__ligne"><!-- wp:paragraph -->
<p>Adulte</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><strong>30 €</strong></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button {"className":"is-style-jaune"} -->
<div class="wp-block-button is-style-jaune"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url(\BaladeEcologique\RESERVER); ?>">Réserver</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
