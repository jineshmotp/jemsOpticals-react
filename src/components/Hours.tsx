import { indiaDay, shop, testStatus } from '../data/shop'

/** Eye test hours with today marked. */
export function Hours() {
  const now = testStatus()
  const today = indiaDay() === 0 ? 1 : 0
  return (
    <div className="hrs">
      <p className="status" data-open={now.open || undefined}>{now.text}</p>
      <dl className="hours">
        {shop.testHoursText.map((h, i) => <div key={h.days} data-today={i === today || undefined}><dt>{h.days}</dt><dd>{h.time}</dd></div>)}
      </dl>
    </div>
  )
}
