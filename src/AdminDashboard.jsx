import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase.js';

const categories = ['portrait', 'landscape', 'street', 'architecture', 'wildlife', 'other'];
const slugify = (value) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function AdminDashboard({ onSignOut }) {
  const [albums, setAlbums] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [notice, setNotice] = useState('Loading workspace…');
  const [albumTitle, setAlbumTitle] = useState('');
  const [form, setForm] = useState({ title: '', category: 'portrait', altText: '', description: '', albumId: '', isPublished: false, imageUrl: '' });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [photoMessage, setPhotoMessage] = useState(null);

  const refresh = async () => {
    const [{ data: albumData, error: albumError }, { data: photoData, error: photoError }] = await Promise.all([
      supabase.from('albums').select('id, title, slug, sort_order').order('sort_order').order('title'),
      supabase.from('photos').select('id, title, category, album_id, image_url, public_image_path, is_published, published_at, albums(title)').order('display_order').order('created_at', { ascending: false }),
    ]);
    if (albumError || photoError) throw albumError || photoError;
    setAlbums(albumData ?? []);
    setPhotos(photoData ?? []);
  };

  useEffect(() => { refresh().then(() => setNotice('')).catch(() => setNotice('Could not load dashboard data. Refresh and try again.')); }, []);

  useEffect(() => {
    if (!photoMessage) return undefined;
    const timeoutId = window.setTimeout(() => setPhotoMessage(null), 8000);
    return () => window.clearTimeout(timeoutId);
  }, [photoMessage]);

  const createAlbum = async (event) => {
    event.preventDefault();
    const slug = slugify(albumTitle);
    if (!slug) return setNotice('Enter an album name using letters or numbers.');
    setSaving(true); setNotice('');
    const { error } = await supabase.from('albums').insert({ title: albumTitle.trim(), slug, sort_order: albums.length });
    setSaving(false);
    if (error) return setNotice(error.code === '23505' ? 'That album name already exists.' : error.message);
    setAlbumTitle(''); await refresh(); setNotice('Album created.');
  };

  const renameAlbum = async (album) => {
    const title = window.prompt('Album name', album.title)?.trim();
    if (!title || title === album.title) return;
    setSaving(true); setNotice('');
    const { error } = await supabase.from('albums').update({ title }).eq('id', album.id);
    setSaving(false);
    if (error) return setNotice(error.message);
    await refresh(); setNotice('Album renamed.');
  };

  const deleteAlbum = async (album) => {
    if (!window.confirm(`Delete the album “${album.title}”? Its photos will remain without an album.`)) return;
    setSaving(true); setNotice('');
    const { error } = await supabase.from('albums').delete().eq('id', album.id);
    setSaving(false);
    if (error) return setNotice(error.message);
    await refresh(); setNotice('Album deleted.');
  };

  const createPhoto = async (event) => {
    event.preventDefault();
    setSaving(true); setNotice(''); setPhotoMessage(null);
    try {
      let imageUrl = form.imageUrl.trim();
      let publicImagePath = null;
      if (file) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Only JPEG, PNG, or WebP images can be uploaded.');
        if (file.size > 15 * 1024 * 1024) throw new Error('This image exceeds the 15 MB upload limit.');
        const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const path = `web/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from('portfolio-public').upload(path, file, { contentType: file.type, upsert: false });
        if (uploadError) throw uploadError;
        imageUrl = supabase.storage.from('portfolio-public').getPublicUrl(path).data.publicUrl;
        publicImagePath = path;
      }
      if (!imageUrl) throw new Error('Upload a web-ready derivative or provide its public image URL.');
      const { error } = await supabase.from('photos').insert({
        title: form.title.trim(), slug: `${slugify(form.title)}-${Date.now()}`, category: form.category,
        alt_text: form.altText.trim(), description: form.description.trim(), album_id: form.albumId || null,
        image_url: imageUrl, public_image_path: publicImagePath, display_order: photos.length, is_published: form.isPublished,
        published_at: form.isPublished ? new Date().toISOString() : null,
      });
      if (error) throw error;
      setForm({ title: '', category: 'portrait', altText: '', description: '', albumId: '', isPublished: false, imageUrl: '' });
      setFile(null); document.getElementById('photo-file').value = '';
      await refresh();
      const message = form.isPublished ? 'Photo is published' : 'Photo saved as draft';
      setNotice(message); setPhotoMessage({ text: message, tone: form.isPublished ? 'published' : 'draft' });
    } catch (error) { const message = error.message || 'Could not save the photo.'; setNotice(message); setPhotoMessage({ text: message, tone: 'error' }); }
    finally { setSaving(false); }
  };

  const togglePublished = async (photo) => {
    setSaving(true); setNotice('');
    const next = !photo.is_published;
    const { error } = await supabase.from('photos').update({ is_published: next, published_at: next ? new Date().toISOString() : null }).eq('id', photo.id);
    setSaving(false);
    if (error) return setNotice(error.message);
    const message = next ? 'Photo is published' : 'Photo saved as draft';
    await refresh(); setNotice(message); setPhotoMessage({ text: message, tone: next ? 'published' : 'draft' });
  };

  const reassignAlbum = async (photo, albumId) => {
    setSaving(true); setNotice('');
    const { error } = await supabase.from('photos').update({ album_id: albumId || null }).eq('id', photo.id);
    setSaving(false);
    if (error) return setNotice(error.message);
    await refresh(); setNotice('Photo album updated.'); setPhotoMessage({ text: 'Photo album updated', tone: 'published' });
  };

  const deletePhoto = async (photo) => {
    if (!window.confirm(`Delete “${photo.title}”? This cannot be undone.`)) return;
    setSaving(true); setNotice(''); setPhotoMessage(null);
    try {
      const { error: databaseError } = await supabase.from('photos').delete().eq('id', photo.id);
      if (databaseError) throw databaseError;
      if (photo.public_image_path) {
        const { error: storageError } = await supabase.storage.from('portfolio-public').remove([photo.public_image_path]);
        if (storageError) throw storageError;
      }
      await refresh(); setNotice('Photo deleted.'); setPhotoMessage({ text: 'Photo deleted', tone: 'draft' });
    } catch (error) { const message = error.message || 'Could not delete the photo.'; setNotice(message); setPhotoMessage({ text: message, tone: 'error' }); }
    finally { setSaving(false); }
  };

  return <main className="admin-page"><div className="admin-workspace">
    <header className="admin-header"><div><p className="section-label">Owner dashboard</p><h1 className="section-title">Portfolio workspace</h1></div><button className="modal-cancel" type="button" onClick={onSignOut}>Sign out</button></header>
    {notice && <p className="admin-notice" role="status">{notice}</p>}
    <section className="admin-grid">
      <form className="admin-card form" onSubmit={createAlbum}><h2>Albums</h2><p>Create the groups visitors can filter by.</p><div className="form-group"><label className="form-label" htmlFor="album-title">Album name</label><input className="form-input" id="album-title" value={albumTitle} onChange={(event) => setAlbumTitle(event.target.value)} maxLength="80" required /></div><button className="form-submit" disabled={saving}>Create album</button><ul className="admin-list">{albums.map((album) => <li key={album.id}><span>{album.title}</span><span className="admin-row-actions"><button className="modal-cancel" type="button" disabled={saving} onClick={() => renameAlbum(album)}>Rename</button><button className="admin-delete" type="button" disabled={saving} onClick={() => deleteAlbum(album)}>Delete</button></span></li>)}{!albums.length && <li>No albums yet.</li>}</ul></form>
      <form className="admin-card form" onSubmit={createPhoto}><h2>Add web photo</h2><p className="admin-warning">Upload only an already-exported web derivative with GPS/camera EXIF removed. Private-original processing is not enabled yet.</p><div className="form-group"><label className="form-label" htmlFor="photo-title">Title</label><input className="form-input" id="photo-title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} maxLength="160" required /></div><div className="form-row"><div className="form-group"><label className="form-label" htmlFor="photo-category">Category</label><select className="form-select form-input" id="photo-category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></div><div className="form-group"><label className="form-label" htmlFor="photo-album">Album</label><select className="form-select form-input" id="photo-album" value={form.albumId} onChange={(event) => setForm({ ...form, albumId: event.target.value })}><option value="">No album</option>{albums.map((album) => <option value={album.id} key={album.id}>{album.title}</option>)}</select></div></div><div className="form-group"><label className="form-label" htmlFor="photo-alt">Accessible description (optional)</label><input className="form-input" id="photo-alt" value={form.altText} onChange={(event) => setForm({ ...form, altText: event.target.value })} maxLength="500" /></div><div className="form-group"><label className="form-label" htmlFor="photo-description">Caption (optional)</label><textarea className="form-textarea" id="photo-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength="2000" /></div><div className="form-group"><label className="form-label" htmlFor="photo-file">Web-ready image (JPEG, PNG, or WebP; max 15 MB)</label><input className="form-input" id="photo-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></div><div className="form-group"><label className="form-label" htmlFor="photo-url">Or public image URL</label><input className="form-input" id="photo-url" type="url" value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} placeholder="https://…" /></div><label className="admin-check"><input type="checkbox" checked={form.isPublished} onChange={(event) => setForm({ ...form, isPublished: event.target.checked })} /> Publish immediately</label><button className="form-submit" disabled={saving}>Save photo</button></form>
    </section>
    <section className="admin-card"><h2>Photos</h2><p>Drafts stay private; publish only work ready for public viewing.</p><ul className="admin-photo-list">{photos.map((photo) => <li key={photo.id}><span>{photo.title}<small>{photo.is_published ? 'Published' : 'Draft'} · {photo.albums?.title || 'No album'} · {photo.category}</small></span><span className="admin-row-actions"><label className="sr-only" htmlFor={`photo-album-${photo.id}`}>Album for {photo.title}</label><select className="admin-album-select" id={`photo-album-${photo.id}`} value={photo.album_id || ''} disabled={saving} onChange={(event) => reassignAlbum(photo, event.target.value)}><option value="">No album</option>{albums.map((album) => <option key={album.id} value={album.id}>{album.title}</option>)}</select><button className={photo.is_published ? 'modal-cancel' : 'form-submit'} type="button" disabled={saving} onClick={() => togglePublished(photo)}>{photo.is_published ? 'Move to draft' : 'Publish'}</button><button className="admin-delete" type="button" disabled={saving} onClick={() => deletePhoto(photo)}>Delete</button></span></li>)}{!photos.length && <li>No photos yet.</li>}</ul></section>
  </div>{photoMessage && <div className={`admin-toast admin-toast--${photoMessage.tone}`} role="status"><span>{photoMessage.text}</span><button type="button" onClick={() => setPhotoMessage(null)} aria-label="Dismiss notification">×</button></div>}</main>;
}
