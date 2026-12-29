import 'react'

declare module 'react' {
  interface LinkHTMLAttributes<T> {
    /** React 19 puts a style sheet in the head, in the order of its precedence. */
    precedence?: string
  }
}
