import type { ReactNode } from 'react'

interface SectionProps {
  id?: string
  children: ReactNode
  className?: string
  containerClassName?: string
}

export default function Section({ id, children, className = '', containerClassName = '' }: SectionProps) {
  return (
    <section id={id} className={`section ${className}`}>
      <div className={`container ${containerClassName}`}>{children}</div>
    </section>
  )
}