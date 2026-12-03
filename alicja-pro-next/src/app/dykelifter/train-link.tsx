import { joinUrl } from './content'
import styles from './page.module.css'

export function TrainArrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 19 19 5M8 5h11v11" />
    </svg>
  )
}

export function TrainLink({ id, className = '' }: { id?: string; className?: string }) {
  return (
    <a id={id} className={`${styles.cta} ${className}`} href={joinUrl} target="_blank" rel="noopener noreferrer">
      <span>trenuj ze mną</span>
      <span className={styles.ctaIcon}><TrainArrow /></span>
    </a>
  )
}
