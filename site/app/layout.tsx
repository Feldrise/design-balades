import './site.css'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { at } from '../lib/address.ts'

export const metadata: Metadata = {
  title: { default: 'Le design system de Balade EcoLogique', template: '%s, design system de Balade EcoLogique' },
  description: 'À quoi ressemble Balade EcoLogique, de l’app à l’affiche : identité, éléments, mots, et fichiers à télécharger.',
  icons: { icon: at('/assets/logo/icone.png') },
}

export const viewport = { width: 'device-width', initialScale: 1, colorScheme: 'light' }

export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="stylesheet" href={at('/composants/tout.css')} precedence="high" />
        <link rel="preload" as="font" type="font/woff2" href={at('/assets/polices/ZillaSlab-Bold.woff2')} crossOrigin="" />
      </head>
      <body className="bel">{children}</body>
    </html>
  )
}
