/* Six real screens held like a hand of cards. The one a question points at
   rises out of the hand. */
const CARDS = ['portal', 'invoice', 'devportal', 'kb', 'ai', 'mwd'];

export default function Fan({ lit }) {
  return (
    <div className={`ask-fan ${lit ? 'has' : ''}`} aria-hidden="true">
      {CARDS.map((c, i) => (
        <div key={c} className={c === lit ? 'card on' : 'card'} style={{ '--i': i - (CARDS.length - 1) / 2 }}>
          <img src={`/thumbs/${c}.webp`} alt="" loading="lazy" />
        </div>
      ))}
    </div>
  );
}
