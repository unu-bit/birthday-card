import styles from './Cutout.module.css'

// Letters cut from coloured felt. Screen readers get the plain text.
export const Cutout = ({ text }: { text: string }) => (
  <span className={styles.row}>
    <span className={styles.plain}>{text}</span>
    {text.split(' ').map((word, w) => (
      <span key={w} className={styles.word} aria-hidden="true">
        {[...word].map((letter, i) => <span key={i} className={styles.letter}>{letter}</span>)}
      </span>
    ))}
  </span>
)
