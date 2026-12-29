'use client'
import type { ReactNode } from 'react'

/** The menu of a phone. Escape closes it and comes back to its button. */
export function Menu({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <details
      className="entete__menu"
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.currentTarget.open = false
        event.currentTarget.querySelector('summary')?.focus()
      }}
    >
      <summary>
        {icon}
        Menu
      </summary>
      <nav aria-label="Menu">{children}</nav>
    </details>
  )
}
