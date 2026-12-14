import { ArrowUp } from 'lucide-react'

const highlights = [
  {
    number: '01',
    title: 'Proof she already had',
    description: 'Years on payroll and paying side clients who already trusted her work.',
  },
  {
    number: '02',
    title: 'What was missing',
    description: 'Her skill was never the problem. Her offer was missing.',
  },
  {
    number: '03',
    title: 'What we are building',
    description: 'A full system: a page, videos and ads, so new students can find her.',
  },
]

export default function CaseStudySection() {
  return (
    <section className="case-study section-pad" id="example" aria-labelledby="case-study-title">
      <div className="section-kicker">
        A REAL EXAMPLE <span>04 / 06</span>
      </div>
      <div className="case-study-intro">
        <div>
          <p className="case-study-label">ANONYMIZED CLIENT STORY</p>
          <h2 id="case-study-title">Her skill was never the problem. Her offer was missing.</h2>
        </div>
        <p className="case-study-summary">
          An accountant has been on payroll for years. She is good, she is tired of her job, and she already has paying
          side clients. We are building her a full system: a page, videos and ads, so new students can find her.
        </p>
      </div>
      <div className="case-study-steps">
        {highlights.map((item) => (
          <article className="case-study-step" key={item.number}>
            <span>{item.number}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
      <div className="case-study-footer">
        <p>Start with the same first step: turn your proof into a one-page offer.</p>
        <a href="#workbook-form">
          Get the free workbook <ArrowUp size={15} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
