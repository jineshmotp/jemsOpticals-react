import BlurText from './reactbits/BlurText'

/** A heading that comes into focus when its part of the page arrives (React Bits BlurText). */
export function FocusTitle({ text, active, as: Tag = 'h2' }: { text: string; active: boolean; as?: 'h1' | 'h2' }) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return <Tag className="focus-still">{text}</Tag>
  return (
    <div className="focus-title">
      <Tag className="sr">{text}</Tag>
      <div aria-hidden="true">
        {active ? <BlurText text={text} animateBy="words" direction="bottom" effect="focus" delay={35} stepDuration={0.16} trigger="load" /> : <p className="focus-wait">{text}</p>}
      </div>
    </div>
  )
}
