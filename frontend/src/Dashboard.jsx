import { useEffect, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { api } from './api';
import ProfileCard from './ProfileCard';

const blank = { name: '', title: '', bio: '', location: '', email: '', website: '', github: '', linkedin: '', skills: '', avatar: '', theme: 'ink' };
const labels = { name: 'Name', title: 'Role', location: 'Location', email: 'Email', website: 'Website', github: 'GitHub URL', linkedin: 'LinkedIn URL', skills: 'Skills (comma separated)', bio: 'Short bio' };

export default function Dashboard() {
  const [cards, setCards] = useState([]);
  const [card, setCard] = useState(blank);
  const [note, setNote] = useState('');
  const ref = useRef(null);
  const set = (key, value) => setCard((c) => ({ ...c, [key]: value }));
  const run = async (task) => { try { setNote(''); await task(); } catch (e) { setNote(e.message); } };
  const load = async () => setCards(await api('/cards'));
  useEffect(() => { run(load); }, []);

  const save = (e) => {
    e.preventDefault();
    run(async () => {
      const saved = await api(card._id ? `/cards/${card._id}` : '/cards', card._id ? 'PUT' : 'POST', card);
      setCard(saved); await load(); setNote('Card saved');
    });
  };
  const remove = () => confirm('Delete this card?') && run(async () => {
    await api(`/cards/${card._id}`, 'DELETE'); setCard(blank); await load(); setNote('Card deleted');
  });
  const upload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    run(async () => {
      const bitmap = await createImageBitmap(file);
      const side = Math.min(bitmap.width, bitmap.height);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 256;
      canvas.getContext('2d').drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
      set('avatar', canvas.toDataURL('image/jpeg', 0.85));
    });
  };
  const download = () => run(async () => {
    const link = document.createElement('a');
    link.href = await toPng(ref.current, { pixelRatio: 2 });
    link.download = 'profile-card.png';
    link.click();
  });
  const share = () => run(async () => {
    await navigator.clipboard.writeText(`${location.origin}/c/${card.slug}`); setNote('Link copied');
  });

  return (
    <main className="studio">
      <form className="panel" onSubmit={save}>
        <select value={card._id || ''} onChange={(e) => setCard(cards.find((c) => c._id === e.target.value) || blank)}>
          <option value="">New card</option>
          {cards.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.views} views)</option>)}
        </select>
        {Object.entries(labels).map(([key, label]) => (
          <label key={key}>{label}
            <input value={card[key]} required={key === 'name'} type={key === 'email' ? 'email' : 'text'}
              maxLength={['bio', 'skills', 'website', 'github', 'linkedin'].includes(key) ? 200 : 60}
              onChange={(e) => set(key, e.target.value)} />
          </label>
        ))}
        <label>Photo<input type="file" accept="image/*" onChange={upload} /></label>
        <label>Theme
          <select value={card.theme} onChange={(e) => set('theme', e.target.value)}>
            <option value="ink">Ink</option><option value="coral">Coral</option><option value="mint">Mint</option>
          </select>
        </label>
        <button>Save card</button>
      </form>
      <section className="preview">
        <ProfileCard ref={ref} card={card} />
        <div className="actions">
          <button onClick={download}>Download PNG</button>
          {card._id && <><button onClick={share}>Copy link</button><button onClick={remove}>Delete card</button></>}
        </div>
        <p role="status">{note}</p>
      </section>
    </main>
  );
}
