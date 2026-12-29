<?php
/**
 * Plugin Name: Balade EcoLogique
 * Description: Le design system de Balade EcoLogique dans WordPress : couleurs, polices et tailles, sur le site et dans l'éditeur, avec des compositions prêtes à remplir.
 * Version: 1.0
 * Requires at least: 6.6
 * Requires PHP: 7.4
 * Author: Balade EcoLogique
 *
 * Écrite dans github.com/Feldrise/design-balades, dossier wordpress/. Les fichiers reglages.json et elements.css sont générés :
 * une valeur se change dans ce dépôt, pas ici.
 */

namespace BaladeEcologique;

defined('ABSPATH') || exit;

const RESERVER = 'https://balades.baladeecologique.com/balades';
const COMPOSITIONS = array(
	'ouverture-cerf'          => 'Scène d’ouverture, le cerf',
	'ouverture-bergeronnette' => 'Scène d’ouverture, la bergeronnette',
	'ouverture-chanterelle'   => 'Scène d’ouverture, la chanterelle',
	'bouton'                  => 'Bouton jaune, l’action de la page',
	'ticket'                  => 'Ticket, une balade à annoncer',
	'cartes'                  => 'Trois cartes',
);

function fichier(string $nom): string {
	return (string) file_get_contents(__DIR__ . '/' . $nom);
}

function reglages(): array {
	static $reglages = null;
	return $reglages ??= json_decode(fichier('reglages.json'), true)['settings'];
}

/* ---- L'éditeur : nos choix, et seulement les nôtres ---- */

add_filter(
	'wp_theme_json_data_theme',
	function ($theme) {
		$nos = reglages();
		$non = false;
		return $theme->update_with(
			array(
				'version'  => 3,
				'settings' => array(
					'appearanceTools' => $non,
					'color'           => array(
						'palette'          => $nos['color']['palette'],
						'gradients'        => array(),
						'duotone'          => array(),
						'custom'           => $non,
						'customGradient'   => $non,
						'customDuotone'    => $non,
						'defaultPalette'   => $non,
						'defaultGradients' => $non,
						'defaultDuotone'   => $non,
					),
					'typography'      => array(
						'fontFamilies'     => $nos['typography']['fontFamilies'],
						'fontSizes'        => $nos['typography']['fontSizes'],
						'customFontSize'   => $non,
						'defaultFontSizes' => $non,
						'fluid'            => $non,
						'dropCap'          => $non,
						'fontStyle'        => $non,
						'fontWeight'       => $non,
						'letterSpacing'    => $non,
						'lineHeight'       => $non,
						'textColumns'      => $non,
						'textDecoration'   => $non,
						'textTransform'    => $non,
						'writingMode'      => $non,
						'textIndent'               => $non,
						'textShadow'               => $non,
						'defaultTextShadowPresets' => $non,
						'textShadowPresets'        => array(),
					),
					'spacing'         => array(
						'spacingSizes'        => $nos['spacing']['spacingSizes'],
						'customSpacingSize'   => $non,
						'defaultSpacingSizes' => $non,
						'padding'             => $non,
						'margin'              => $non,
						'blockGap'            => $non,
						'units'               => array('px'),
					),
					'border'          => array('color' => $non, 'radius' => $non, 'style' => $non, 'width' => $non),
					'shadow'          => array('defaultPresets' => $non, 'presets' => array()),
					'background'      => array('backgroundImage' => $non, 'backgroundSize' => $non, 'backgroundClip' => $non, 'gradient' => $non),
					'dimensions'      => array('aspectRatio' => $non, 'minHeight' => $non),
					'layout'          => $nos['layout'],
					// Ces blocs rouvrent des choix pour eux seuls : on les referme là aussi.
					'blocks'          => array(
						'core/button'    => array(
							'border'     => array('color' => $non, 'radius' => $non, 'style' => $non, 'width' => $non),
							'color'      => array('text' => $non, 'background' => $non),
							'dimensions' => array('width' => $non),
							'typography' => array('fontSizes' => array(), 'fontFamilies' => array()),
						),
						'core/pullquote' => array('border' => array('color' => $non, 'radius' => $non, 'style' => $non, 'width' => $non)),
						'core/icon'      => array('dimensions' => array('width' => $non)),
					),
				),
			)
		);
	},
	20
);

// Le thème annonce ses propres couleurs et tailles d'une façon plus ancienne : elles ne doivent pas revenir par là.
add_action(
	'after_setup_theme',
	function () {
		foreach (array('editor-color-palette', 'editor-gradient-presets', 'editor-font-sizes', 'custom-line-height', 'custom-spacing', 'custom-units', 'core-block-patterns') as $choix) {
			remove_theme_support($choix);
		}
		add_theme_support('disable-custom-colors');
		add_theme_support('disable-custom-gradients');
		add_theme_support('disable-custom-font-sizes');
	},
	99
);

add_filter(
	'block_editor_settings_all',
	function (array $reglages, $contexte): array {
		// Le même texte de style que sur la page publiée, dans le même ordre.
		$article = 'post' === ($contexte->post->post_type ?? '') ? fichier('editeur-article.css') : '';
		foreach (array(fichier('theme.css'), fichier('editeur.css') . $article, fichier('contenu.css'), fichier('elements.css'), fichier('compositions.css')) as $style) {
			$reglages['styles'][] = array(
				'css'     => $style,
				'baseURL' => plugins_url('elements.css', __FILE__),
			);
		}
		$reglages['enableOpenverseMediaCategory'] = false;
		// Le code d'une page n'est pas une façon de la mettre en forme.
		$reglages['fontLibraryEnabled'] = false;
		return $reglages;
	},
	99,
	2
);

// Les styles du thème pour l'éditeur portent ses polices et ses tailles : les nôtres les remplacent.
add_action(
	'enqueue_block_editor_assets',
	function () {
		foreach (array('astra-block-editor-styles', 'astra-google-fonts') as $style) {
			wp_dequeue_style($style);
			wp_deregister_style($style);
		}
	},
	999
);

add_filter('should_load_remote_block_patterns', '__return_false');

// Un bouton est blanc à contour vert, ou jaune. Les autres styles de WordPress s'en vont.
add_filter(
	'block_type_metadata',
	function (array $bloc): array {
		$styles = array(
			'core/button'    => array(
				array('name' => 'fill', 'label' => 'Blanc à contour vert', 'isDefault' => true),
				array('name' => 'jaune', 'label' => 'Jaune, « à vous » : un seul par page'),
			),
			'core/image'     => array(),
			'core/quote'     => array(),
			'core/separator' => array(),
			'core/table'     => array(),
		);
		if (isset($styles[$bloc['name'] ?? ''])) {
			$bloc['styles'] = $styles[$bloc['name']];
		}
		// « Ajuster le texte » choisit une taille qui n'est pas dans la liste.
		unset($bloc['supports']['typography']['fitText']);
		return $bloc;
	}
);

/** Le contenu d'une composition, écrit par son fichier. Dans une fonction : ses variables n'en sortent pas. */
function composition(string $nom): string {
	$scene  = 0 === strpos($nom, 'ouverture-') ? substr($nom, strlen('ouverture-')) : '';
	$images = plugins_url('images', __FILE__);
	ob_start();
	include __DIR__ . '/compositions/' . ($scene ? 'ouverture' : $nom) . '.php';
	return trim((string) ob_get_clean());
}

add_action(
	'init',
	function () {
		register_block_pattern_category('balade-ecologique', array('label' => 'Balade EcoLogique'));
		foreach (COMPOSITIONS as $nom => $titre) {
			register_block_pattern(
				"balade-ecologique/$nom",
				array(
					'title'         => $titre,
					'categories'    => array('balade-ecologique'),
					'content'       => composition($nom),
					'viewportWidth' => 'bouton' === $nom ? 500 : ('ticket' === $nom ? 600 : 1160),
				)
			);
		}
	}
);

/* ---- Le site ---- */

add_action(
	'wp_enqueue_scripts',
	function () {
		// Les polices viennent d'ici, pas de Google.
		wp_dequeue_style('astra-google-fonts');
		wp_deregister_style('astra-google-fonts');
		$adresse = fn(string $nom) => plugins_url($nom, __FILE__);
		$version = (string) filemtime(__DIR__ . '/elements.css');
		$apres = wp_style_is('astra-theme-css', 'registered') ? array('astra-theme-css') : array();
		wp_enqueue_style('bel-theme', $adresse('theme.css'), $apres, $version);
		wp_enqueue_style('bel-site', $adresse('site.css'), array('bel-theme'), $version);
		wp_add_inline_style('bel-site', ".entry-content {\n" . fichier('contenu.css') . "\n}");
		wp_enqueue_style('bel-elements', $adresse('elements.css'), array('bel-site'), $version);
		wp_enqueue_style('bel-compositions', $adresse('compositions.css'), array('bel-elements'), $version);
	},
	99
);

// Le thème demande ses polices à Google avant même ses styles.
add_filter('wp_resource_hints', fn(array $adresses) => array_filter($adresses, fn($adresse) => !is_string($adresse) || false === strpos($adresse, 'fonts.googleapis.com')));

/** Une page qui commence par une Scène d'ouverture : la Scène porte le titre et prend toute la largeur. */
function a_une_ouverture(): bool {
	return is_singular() && false !== strpos((string) get_post_field('post_content', get_queried_object_id()), 'bel-ouverture');
}
add_filter('body_class', fn(array $classes) => a_une_ouverture() ? array_merge($classes, array('bel-avec-ouverture')) : $classes);
add_filter('astra_page_layout', fn($place) => a_une_ouverture() ? 'no-sidebar' : $place);
add_filter('astra_the_title_enabled', fn($montre) => a_une_ouverture() ? false : $montre);

/** « Réserver », en blanc, à la fin du menu principal, sur un grand écran comme dans le menu d'un téléphone. */
function avec_reserver(string $menu): string {
	if (false !== strpos($menu, 'bel-reserver')) {
		return $menu;
	}
	return $menu . '<li class="menu-item bel-reserver"><a class="menu-link" href="' . esc_url(RESERVER) . '">Réserver</a></li>';
}
add_filter('wp_nav_menu_items', fn($menu, $options) => in_array($options->theme_location ?? '', array('primary', 'mobile_menu'), true) ? avec_reserver($menu) : $menu, 10, 2);
// Sans menu choisi pour les téléphones, le thème y met la liste des pages.
add_filter(
	'wp_page_menu',
	function ($menu, $options) {
		$fin = strrpos($menu, '</ul>');
		return in_array($options['theme_location'] ?? '', array('primary', 'mobile_menu'), true) && false !== $fin ? avec_reserver(substr($menu, 0, $fin)) . substr($menu, $fin) : $menu;
	},
	10,
	2
);
