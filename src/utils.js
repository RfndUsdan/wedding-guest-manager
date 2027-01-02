export const categories = [
  {value:'ayah', label:'Teman Ayah', color:'blue'},
  {value:'ibu', label:'Teman Ibu', color:'rose'},
  {value:'pria', label:'Mempelai Pria', color:'amber'},
  {value:'wanita', label:'Mempelai Wanita', color:'violet'}
];
export const methods = [
  {value:'langsung', label:'Langsung'},
  {value:'wa', label:'WhatsApp'}
];
export const guestTypes = [{value:'biasa',label:'Biasa'},{value:'vip',label:'VIP'}];
export const guestTypeLabel = key => guestTypes.find(t=>t.value===key)?.label || 'Biasa';
export const initialGuest = () => ({name:'', category:'ayah', address:'', phone:'', delivery_method:'langsung', sent:false, guest_type:'biasa'});
export const categoryLabel = (key) => categories.find(x=>x.value===key)?.label || key;
export const methodLabel = (key) => methods.find(x=>x.value===key)?.label || key;

export function normalizePhone(input) {
  const raw = String(input || '').trim();
  if (!raw || !/^\+?[0-9\s\-().]+$/.test(raw)) return '';
  let digits = raw.replace(/\D/g,'');
  if (raw.startsWith('+')) { /* international */ }
  else if (digits.startsWith('0')) digits='62'+digits.slice(1);
  else if (digits.startsWith('8')) digits='62'+digits;
  if (!/^[1-9][0-9]{7,14}$/.test(digits)) return '';
  return digits;
}

export function validateGuest(input) {
  if (typeof input.name !== 'string' || !input.name.trim() || input.name.trim().length > 150) return 'Nama tamu wajib diisi (maksimal 150 karakter).';
  if (!categories.some(c=>c.value===input.category)) return 'Kategori tamu tidak valid.';
  if (!methods.some(m=>m.value===input.delivery_method)) return 'Metode undangan tidak valid.';
  if (input.guest_type !== undefined && !guestTypes.some(t=>t.value===input.guest_type)) return 'Keterangan harus Biasa atau VIP.';
  if (String(input.address||'').length > 300) return 'Alamat maksimal 300 karakter.';
  if (String(input.phone||'').length > 35 || (String(input.phone||'').trim() && !normalizePhone(input.phone))) return 'Nomor HP tidak valid. Contoh: 081234567890 atau +6281234567890.';
  return '';
}

export const normalizeName = value => String(value || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('id-ID');

export function duplicateNameCounts(rows) {
  const counts = new Map();
  for (const guest of rows) {
    const name = normalizeName(guest.name);
    if (name) counts.set(name, (counts.get(name) || 0) + 1);
  }
  return counts;
}

export function findDuplicateNames(rows, name, excludeId) {
  const normalized = normalizeName(name);
  if (!normalized) return [];
  return rows.filter(guest => guest.id !== excludeId && normalizeName(guest.name) === normalized);
}

export function filterGuests(rows, {search='', category='all', method='all', status='all', guestType='all', sort='newest'}={}) {
  const q=search.trim().toLocaleLowerCase('id-ID');
  return rows.filter(g =>
    (!q || [g.name,g.address,g.phone,categoryLabel(g.category),methodLabel(g.delivery_method)].some(v=>String(v||'').toLocaleLowerCase('id-ID').includes(q))) &&
    (category==='all'||g.category===category) &&
    (method==='all'||g.delivery_method===method) &&
    (status==='all'||g.sent===(status==='sent')) &&
    (guestType==='all'||(g.guest_type||'biasa')===guestType)
  ).sort((a,b)=>sort==='name' ? a.name.localeCompare(b.name,'id-ID') : b.created_at.localeCompare(a.created_at)||a.id.localeCompare(b.id));
}

function csvCell(value) {
  let v=String(value??'');
  // Avoid spreadsheet formula evaluation; preserve leading-zero phone numbers.
  if (/^\s*[=+\-@]/.test(v) || /^[\t\r\n]/.test(v)) v="'"+v;
  return '"'+v.replaceAll('"','""')+'"';
}
export function guestsCSV(rows) {
  return '\uFEFF'+[
    ['Nama Tamu','Kategori','Alamat','Nomor HP','Metode Undangan','Status','Keterangan'],
    ...rows.map(g=>[g.name,categoryLabel(g.category),g.address,g.phone ? "'"+g.phone : '',methodLabel(g.delivery_method),g.sent?'Sudah dikirim':'Belum dikirim',guestTypeLabel(g.guest_type)])
  ].map(row=>row.map(csvCell).join(',')).join('\r\n');
}
