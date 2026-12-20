import { supabase } from './supabase.js';

export const seedPhotos = [
  ['Golden Hour', 'portrait', '38,60%,48%', 3, 4], ['Mist Valley', 'landscape', '200,30%,28%', 4, 3],
  ['Monsoon, Mumbai', 'street', '220,20%,22%', 3, 4], ['Steel & Glass', 'architecture', '210,25%,30%', 4, 3],
  ['Eagle in Flight', 'wildlife', '190,35%,25%', 4, 3], ['Dune Shadows', 'landscape', '35,50%,45%', 3, 2],
].map(([title, category, hue, width, height], index) => ({ id: `sample-${index + 1}`, title, category, hue, width, height, description: '', image_url: null }));

export async function loadPublishedPhotos() {
  if (!supabase) return { photos: seedPhotos, source: 'sample' };
  const { data, error } = await supabase
    .from('photos')
    .select('id, title, category, description, image_url, width, height, hue, albums(title, slug)')
    .eq('is_published', true)
    .order('display_order');
  if (error) {
    if (error.code === '42P01') return { photos: seedPhotos, source: 'sample' };
    throw error;
  }
  return data?.length ? { photos: data, source: 'supabase' } : { photos: seedPhotos, source: 'sample' };
}
