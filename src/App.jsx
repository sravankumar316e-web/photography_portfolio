import { useEffect, useMemo, useRef, useState } from 'react';
import { loadPublishedPhotos } from './lib/photos.js';

const categories = ['all', 'portrait', 'landscape', 'street', 'architecture', 'wildlife'];
const label = (value) => value === 'all' ? 'All' : value[0].toUpperCase() + value.slice(1);

function PhotoCard({ photo, onOpen }) {
  const style = { '--photo-hue': photo.hue ?? '120,18%,40%', '--photo-ratio': `${photo.width ?? 4} / ${photo.height ?? 3}` };
  return <button className="portfolio-card" type="button" style={style} onClick={() => onOpen(photo)} aria-label={`Open ${photo.title}`}>
    {photo.image_url ? <img className="portfolio-card__image" src={photo.image_url} alt="" /> : <span className="portfolio-card__image" aria-hidden="true" />}
    <span className="portfolio-card__overlay"><strong>{photo.title}</strong><span>{photo.category}</span></span>
  </button>;
}

export default function App() {
  const [photos, setPhotos] = useState([]);
  const [status, setStatus] = useState('Loading portfolio…');
  const [category, setCategory] = useState('all');
  const [album, setAlbum] = useState('all');
  const [activePhoto, setActivePhoto] = useState(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    loadPublishedPhotos()
      .then(({ photos: loaded, source }) => {
        setPhotos(loaded);
        setStatus(source === 'sample' ? 'Sample photos are shown until you add published photos in Supabase.' : '');
      })
      .catch(() => { setPhotos([]); setStatus('The public portfolio is not available yet. Please try again shortly.'); });
  }, []);

  useEffect(() => { if (activePhoto) dialogRef.current?.showModal(); }, [activePhoto]);
  const albums = useMemo(() => [...new Map(photos.filter((photo) => photo.albums?.slug).map((photo) => [photo.albums.slug, photo.albums.title])).entries()], [photos]);
  const visible = photos.filter((photo) => (category === 'all' || photo.category === category) && (album === 'all' || photo.albums?.slug === album));

  return <>
    <nav id="navbar" aria-label="Primary navigation"><a className="nav-logo" href="#top">Visual<span>Stories</span></a><ul className="nav-links"><li><a href="#portfolio">Portfolio</a></li><li><a href="#about">About</a></li><li><a href="#contact">Contact</a></li></ul><a href="#contact" className="nav-cta">Book a Session</a></nav>
    <main id="top">
      <section className="hero"><div className="hero-bg" /><div className="hero-eyebrow">Photography Portfolio</div><h1 className="hero-title">Moments<br />Told in<br /><em>Light.</em></h1><p className="hero-sub">Capturing the quiet beauty of the in-between — portraits, landscapes, and stories that linger.</p><div className="hero-actions"><a href="#portfolio" className="btn-primary">View Portfolio</a><a href="#contact" className="btn-ghost">Get in Touch →</a></div></section>
      <div className="stats"><div className="stats-grid">{[['340', 'Projects completed'], ['12', 'Years of experience'], ['28', 'Awards won'], ['4', 'Continents covered']].map(([number, text]) => <div className="stat-item" key={text}><div className="stat-num">{number}</div><div className="stat-label">{text}</div></div>)}</div></div>
      <section id="portfolio"><div className="section-header"><div><div className="section-label">Selected work</div><h2 className="section-title">Portfolio</h2></div><span className="section-count">{visible.length} photographs</span></div><div className="filter-bar" aria-label="Photo category">{categories.map((item) => <button key={item} className={`filter-btn ${category === item ? 'active' : ''}`} onClick={() => setCategory(item)} type="button">{label(item)}</button>)}</div>{albums.length > 0 && <div className="album-bar"><label className="modal-label" htmlFor="album-filter">Album</label><select className="modal-select" id="album-filter" value={album} onChange={(event) => setAlbum(event.target.value)}><option value="all">All albums</option>{albums.map(([slug, title]) => <option value={slug} key={slug}>{title}</option>)}</select></div>}{status && <p className="app-notice" role="status">{status}</p>}{visible.length ? <div className="grid">{visible.map((photo) => <PhotoCard photo={photo} onOpen={setActivePhoto} key={photo.id} />)}</div> : <p className="gallery-empty">No photos match these filters yet.</p>}</section>
      <section id="about"><div className="about-grid"><div className="about-photo-wrap"><div className="about-photo-placeholder" aria-hidden="true" /></div><div><span className="about-tag">Photographer & Visual Artist</span><h2 className="section-title">A lens on the world<br />as it truly is.</h2><p className="about-bio">Documentary and fine-art photography focused on portraiture, environmental landscapes, and street life.</p><div className="about-skills">{categories.slice(1).map((item) => <span className="skill-tag" key={item}>{label(item)}</span>)}</div></div></div></section>
      <section id="contact"><div className="contact-grid"><div><div className="section-label">Let’s connect</div><h2 className="section-title">Start a<br />Conversation.</h2><p className="about-bio">Have a project in mind? I’d love to hear from you.</p></div><form className="form" onSubmit={(event) => event.preventDefault()}><div className="form-row"><div className="form-group"><label className="form-label" htmlFor="name">Name</label><input className="form-input" id="name" required /></div><div className="form-group"><label className="form-label" htmlFor="email">Email</label><input className="form-input" id="email" type="email" required /></div></div><div className="form-group"><label className="form-label" htmlFor="message">Message</label><textarea className="form-textarea" id="message" required /></div><p role="status">Online enquiries are not connected yet.</p><button className="form-submit">Send Message →</button></form></div></section>
    </main>
    <footer><div className="footer-brand">Visual<span>Stories</span></div><div className="footer-copy">© 2026 VisualStories. All rights reserved.</div></footer>
    <dialog className="lightbox-dialog" ref={dialogRef} onClose={() => setActivePhoto(null)}>{activePhoto && <div className="lightbox-dialog__content"><button type="button" onClick={() => dialogRef.current?.close()} aria-label="Close photo">×</button>{activePhoto.image_url ? <img src={activePhoto.image_url} alt={activePhoto.title} /> : <div className="portfolio-card__image" style={{ '--photo-hue': activePhoto.hue, '--photo-ratio': `${activePhoto.width} / ${activePhoto.height}` }} /> }<h2>{activePhoto.title}</h2><p>{activePhoto.description || activePhoto.category}</p></div>}</dialog>
  </>;
}
