import { joinUrl } from './content'
import styles from './page.module.css'

export function TrainLink({ id, className = styles.cta }: {
  id?: string
  className?: string
}) {
  return (
    <a id={id} className={className} href={joinUrl} target="_blank" rel="noopener noreferrer">
      trenuj ze mną
      <svg aria-hidden="true" viewBox="0 0 28 16" width="28" height="16">
        <path fill="currentColor" d="M0 6h16V2a2 2 0 0 1 3-1.6l8 6a2 2 0 0 1 0 3.2l-8 6A2 2 0 0 1 16 14v-4H0z" />
      </svg>
    </a>
  )
}
