import { audience, faq, offers, steps } from './content'
import { SiteControls } from './site-controls'
import { TrainLink } from './train-link'
import styles from './page.module.css'

export default function DykeLifterPage() {
  return (
    <div id="dykelifter-top">
      <a className={styles.skipLink} href="#tresc">Przejdź do treści</a>
      <SiteControls />
      <div className={styles.frame}>
        <main id="tresc" tabIndex={-1}>
          <section className={styles.hero} aria-labelledby="dyke-lifter">
            <p className={styles.label}>buduj siłę, nie stereotypy</p>
            <h1 id="dyke-lifter">Dyke Lifter</h1>
            <p className={styles.tagline}>trening siłowy<br />dla wszystkich</p>
            <div className={styles.heroBottom}>
              <div className={styles.heroCopy}>
                <p>chcesz zrobić pierwsze podciągnięcie, zbudować większe bicepsy albo po prostu wiedzieć, co robić na siłowni? jesteś w dobrym miejscu.</p>
                <p>przestrzeń dla osób LGBTQ+ i neuroróżnorodnych. bez stereotypów, obowiązkowego ważenia i zdjęć sylwetki.</p>
              </div>
              <div className={styles.heroAction}>
                <TrainLink id="hero-train" />
              </div>
            </div>
          </section>

          <section id="pierwsze-kroki" className={`${styles.section} ${styles.steps}`}>
            <h2 className={styles.sectionTitle}>pierwsze kroki</h2>
            <div className={styles.process}>
              <ol role="list">
                {steps.map((step, index) => (
                  <li key={step}><span aria-hidden="true" className={styles.label}>0{index + 1}</span>{step}</li>
                ))}
              </ol>
              <p>*bez obowiązkowych wideorozmów → kontakt może odbywać się tylko pisemnie.</p>
            </div>
          </section>

          <section id="oferta" className={`${styles.section} ${styles.offer}`}>
            <h2 className={styles.sectionTitle}>oferta</h2>
            <div className={styles.cards}>
              {offers.map(({ label, title, description }) => (
                <article className={styles.card} key={label}>
                  <p className={styles.label}>{label}</p>
                  <h3>{title.map((line, index) => <span key={line}>{index > 0 && ' '}{line}</span>)}</h3>
                  <p className={styles.offerDescription}>{description}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="dla-kogo" className={`${styles.section} ${styles.audience}`}>
            <h2 className={styles.sectionTitle}>dla kogo</h2>
            <p className={styles.audienceIntro}>dla wszystkich, którzy chcą poczuć się komfortowo na siłowni, nie czuć oceny i zwiększyć swoją pewność siebie</p>
            <div className={styles.audienceGrid}>
              {audience.map(([title, description], index) => (
                <article key={title}>
                  <h3>0{index + 1} / {title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="faq" className={`${styles.section} ${styles.faq}`}>
            <h2 className={styles.sectionTitle}>faq</h2>
            <div className={styles.faqGrid}>
              {[faq.slice(0, 4), faq.slice(4)].map((column) => (
                <div className={styles.faqColumn} key={column[0][0]}>
                  {column.map(([question, answer]) => (
                    <details className={styles.faqItem} key={question}>
                      <summary>
                        <h3>{question}</h3>
                        <span className={styles.faqIcon} aria-hidden="true" />
                      </summary>
                      <div className={styles.faqAnswer}><p>{answer}</p></div>
                    </details>
                  ))}
                </div>
              ))}
            </div>
          </section>

          <section id="kontakt" className={`${styles.section} ${styles.contact}`}>
            <h2 className={styles.sectionTitle}>zacznij po swojemu!</h2>
            <div className={styles.contactBody}>
              <p>pierwszy krok to krótki formularz kontaktowy Hevy Coach. resztę ustalimy indywidualnie.</p>
              <TrainLink id="contact-train" />
            </div>
          </section>
        </main>
        <footer className={styles.footer}><p className={styles.label}>dyke lifter</p></footer>
      </div>
    </div>
  )
}
