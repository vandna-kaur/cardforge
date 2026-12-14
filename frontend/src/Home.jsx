import { Link } from 'react-router-dom';
import ProfileCard from './ProfileCard';

const people = [
  { name: 'Asha Verma', title: 'Full stack developer', location: 'Jalandhar', skills: 'React, Node, MongoDB', theme: 'coral' },
  { name: 'Kabir Singh', title: 'UI designer', location: 'Delhi', skills: 'Figma, CSS, Branding', theme: 'ink' },
  { name: 'Meera Nair', title: 'Data analyst', location: 'Kochi', skills: 'Python, SQL, Excel', theme: 'mint' },
];
const features = [
  ['👀', 'Live preview', 'See every change as you type.'],
  ['🎨', 'Three themes', 'Pick Ink, Coral or Mint to match your style.'],
  ['📱', 'QR code', 'Saved cards get a code people can scan.'],
  ['🔗', 'Share link', 'Send one link instead of five profiles.'],
  ['🖼️', 'PNG download', 'Add your card to a portfolio or post.'],
  ['🔒', 'Private account', 'Only you can edit or delete your cards.'],
];
const steps = [
  ['Create an account', 'Sign up with your name, email and a password.'],
  ['Fill in your profile', 'Add your role, skills, links and photo.'],
  ['Share your card', 'Copy the link or download the image.'],
];
const faqs = [
  ['Can I make more than one card?', 'Yes. Make one for jobs, one for freelancing and one for events.'],
  ['Who can see my card?', 'Anyone who has its share link. Only you can change it.'],
  ['Which photos work?', 'Common image files such as JPG and PNG. The photo is cropped to a square.'],
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div>
          <h1>Your work, on one card.</h1>
          <p>Build a profile card in minutes, then share it with a link or QR code.</p>
          <Link className="button sun" to="/dashboard">Create your card</Link>
          <p className="jump"><a href="#themes">Themes</a><a href="#features">Features</a><a href="#how">How it works</a><a href="#faq">Questions</a></p>
        </div>
        <div className="fan">{people.map((p) => <ProfileCard key={p.name} card={p} />)}</div>
      </section>

      <section className="band" id="themes">
        <h2>Pick a look that feels like you</h2>
        <div className="grid">{people.map((p) => <ProfileCard key={p.name} card={p} />)}</div>
      </section>

      <section className="band white" id="features">
        <h2>Everything your card needs</h2>
        <div className="grid">
          {features.map(([icon, title, text]) => (
            <div className="feature" key={title}><span aria-hidden="true">{icon}</span><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </section>

      <section className="band" id="how">
        <h2>Ready in three steps</h2>
        <ol className="grid steps">{steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </section>

      <section className="band white" id="faq">
        <h2>Common questions</h2>
        {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <section className="band cta">
        <h2>Make your first card today</h2>
        <Link className="button sun" to="/dashboard">Create your card</Link>
      </section>
      <footer>CardForge, built with MongoDB, Express, React and Node.</footer>
    </main>
  );
}
