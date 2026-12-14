import { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';

const href = (url) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

export default forwardRef(function ProfileCard({ card }, ref) {
  return (
    <article ref={ref} className={`card ${card.theme}`}>
      <div className="avatar">
        {card.avatar ? <img src={card.avatar} alt="" /> : (card.name || '?')[0].toUpperCase()}
      </div>
      <h2>{card.name || 'Your name'}</h2>
      <p><strong>{card.title || 'Your role'}</strong></p>
      {card.location && <p>{card.location}</p>}
      {card.bio && <p>{card.bio}</p>}
      <ul>{(card.skills || '').split(',').filter((s) => s.trim()).map((s, i) => <li key={i}>{s.trim()}</li>)}</ul>
      <nav>
        {card.email && <a href={`mailto:${card.email}`}>Email</a>}
        {[['website', 'Website'], ['github', 'GitHub'], ['linkedin', 'LinkedIn']].map(([key, label]) =>
          card[key] && <a key={key} href={href(card[key])} target="_blank" rel="noreferrer">{label}</a>)}
      </nav>
      {card.slug && <QRCodeSVG value={`${location.origin}/c/${card.slug}`} size={80} marginSize={2} />}
    </article>
  );
});
