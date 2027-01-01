import Papa from 'papaparse';
import {categories,methods,initialGuest,validateGuest,normalizeName} from './utils.js';

export const MAX_IMPORT_ROWS=500;
export const MAX_IMPORT_BYTES=1024*1024;
const headers=new Map([
  ['nama tamu','name'],['nama','name'],['name','name'],
  ['kategori','category'],['category','category'],
  ['alamat','address'],['address','address'],
  ['nomor hp','phone'],['phone','phone'],
  ['metode undangan','delivery_method'],['metode','delivery_method'],['delivery_method','delivery_method'],
  ['status','sent'],['sent','sent'],['keterangan','guest_type'],['guest_type','guest_type']
]);
const unescapeExport=value=>value.replace(/^'(?=[=+\-@\t\r\n])/,'');
export function parseGuestCSV(text){
  const parsed=Papa.parse(text.replace(/^\uFEFF/,''),{skipEmptyLines:'greedy',delimitersToGuess:[',',';','\t'],preview:MAX_IMPORT_ROWS+2});
  const errors=parsed.errors.filter(e=>e.code!=='UndetectableDelimiter').map(e=>`Format CSV tidak valid${Number.isInteger(e.row)?` pada record ${e.row+1}`:''}: ${e.message}`);
  if(!parsed.data.length)return {rows:[],errors:['File CSV kosong.']};
  const fields=parsed.data[0].map(value=>headers.get(normalizeName(value)));
  if(fields.some(field=>!field))errors.push('Kolom tidak dikenal. Gunakan header pada template CSV.');
  if(!fields.includes('name'))errors.push('Kolom Nama Tamu wajib tersedia.');
  if(new Set(fields).size!==fields.length)errors.push('Header kolom tidak boleh berulang.');
  const records=parsed.data.slice(1);
  if(!records.length)errors.push('CSV belum berisi data tamu.');
  if(records.length>MAX_IMPORT_ROWS||parsed.meta.truncated)errors.push(`Maksimal ${MAX_IMPORT_ROWS} tamu per file. Bagi data menjadi beberapa file.`);
  if(errors.length)return {rows:[],errors};
  const rows=[];
  records.forEach((record,index)=>{
    const label=`Record ${index+2}`;
    if(record.length!==fields.length){errors.push(`${label}: jumlah kolom tidak sesuai header.`);return;}
    const guest=initialGuest();
    fields.forEach((field,i)=>{
      const value=record[i].trim();
      if(field==='category')guest.category=value?(categories.find(c=>[c.value,normalizeName(c.label)].includes(normalizeName(value)))?.value||value):guest.category;
      else if(field==='delivery_method')guest.delivery_method=value?(methods.find(m=>[m.value,normalizeName(m.label)].includes(normalizeName(value)))?.value||value):guest.delivery_method;
      else if(field==='guest_type')guest.guest_type=normalizeName(value)||'biasa';
      else if(field==='sent'){
        const status=normalizeName(value);
        if(['','belum dikirim','false','0'].includes(status))guest.sent=false;
        else if(['sudah dikirim','true','1'].includes(status))guest.sent=true;
        else errors.push(`${label}: status harus Sudah dikirim atau Belum dikirim.`);
      }else if(field==='phone')guest.phone=value.replace(/^'(?=\+?\d)/,'');
      else guest[field]=unescapeExport(value);
    });
    const invalid=validateGuest(guest);
    if(invalid)errors.push(`${label}: ${invalid}`);
    rows.push(guest);
  });
  return {rows,errors};
}

export function planGuestImport(rows,existing,skipDuplicates){
  const seen=new Set(existing.map(g=>normalizeName(g.name)));
  const selected=[];
  let duplicates=0;
  for(const guest of rows){
    const name=normalizeName(guest.name);
    if(seen.has(name)){duplicates++;if(skipDuplicates)continue;}
    seen.add(name);
    selected.push(guest);
  }
  return {rows:selected,duplicates};
}
