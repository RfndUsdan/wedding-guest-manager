import React,{useMemo,useRef,useState} from 'react';
import {parseGuestCSV,planGuestImport,MAX_IMPORT_BYTES,MAX_IMPORT_ROWS} from './csvImport.js';
import {guestsCSV,initialGuest,categoryLabel,methodLabel,guestTypeLabel} from './utils.js';

export default function ImportGuests({Modal,existing,onClose,onImport}){
  const [rows,setRows]=useState([]),[errors,setErrors]=useState([]),[busy,setBusy]=useState(false),[reading,setReading]=useState(false),[skip,setSkip]=useState(true),[fileName,setFileName]=useState('');
  const version=useRef(0),locked=useRef(false);
  const plan=useMemo(()=>planGuestImport(rows,existing,skip),[rows,existing,skip]);
  async function readFile(event){
    const file=event.target.files?.[0];const token=++version.current;
    setRows([]);setErrors([]);setFileName(file?.name||'');setReading(false);
    if(!file)return;
    if(!/\.csv$/i.test(file.name)){setErrors(['Pilih file .csv, bukan file Excel .xlsx.']);return;}
    if(file.size>MAX_IMPORT_BYTES){setErrors(['Ukuran file maksimal 1 MB.']);return;}
    setReading(true);
    try{
      const result=parseGuestCSV(await file.text());
      if(token!==version.current)return;
      setErrors(result.errors);
      setRows(result.errors.length?[]:result.rows.map(g=>({...g,id:crypto.randomUUID(),created_at:new Date().toISOString()})));
    }catch{if(token===version.current)setErrors(['File tidak dapat dibaca. Simpan ulang sebagai CSV UTF-8.']);}
    finally{if(token===version.current)setReading(false);}
  }
  function template(){
    const csv=guestsCSV([{...initialGuest(),name:'Tamu Contoh',address:'Kota Contoh',phone:'081234567890'}]);
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
    const link=document.createElement('a');link.href=url;link.download='template-tamu.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function save(){
    if(locked.current||!plan.rows.length||errors.length)return;
    locked.current=true;setBusy(true);
    try{await onImport(plan.rows);onClose();}
    catch{setErrors(['Impor belum dapat dipastikan berhasil. Tutup dialog dan muat ulang daftar untuk memeriksa data sebelum mencoba lagi.']);}
    finally{locked.current=false;setBusy(false);}
  }
  return <Modal title="Impor tamu dari CSV" subtitle="Tambahkan data ke daftar akun yang sedang digunakan." onClose={()=>{if(!busy&&!reading)onClose()}}>
    <div className="guest-form import-form">
      <p>Maksimal {MAX_IMPORT_ROWS} tamu / 1 MB. Mendukung CSV UTF-8 dengan pemisah koma, titik koma, atau tab.</p>
      <button type="button" className="btn secondary" onClick={template}>Unduh template CSV</button>
      <label>File CSV<input type="file" accept=".csv,text/csv" onChange={readFile} disabled={busy||reading}/></label>
      <p>Nama Tamu wajib. Kolom lain boleh kosong: kategori Teman Ayah, metode Langsung, status Belum dikirim, dan keterangan Biasa akan digunakan. Keterangan menerima Biasa atau VIP. Hapus baris contoh dari template sebelum mengimpor.</p>
      {reading&&<p role="status">Membaca file...</p>}
      {errors.length>0&&<div role="alert" className="error"><div><strong>Periksa file / hasil impor:</strong><ul>{errors.slice(0,20).map((e,i)=><li key={i}>{e}</li>)}</ul>{errors.length>20&&<p>Dan {errors.length-20} kesalahan lainnya.</p>}</div></div>}
      {rows.length>0&&<>
        <p><strong>{fileName}</strong> · {rows.length} tamu terbaca.</p>
        <label className="import-option"><input type="checkbox" checked={skip} disabled={busy} onChange={e=>setSkip(e.target.checked)}/> Lewati nama yang sama (termasuk duplikat dalam file).</label>
        {plan.duplicates>0&&<p role="status">{plan.duplicates} baris memiliki nama yang sama. {skip?'Baris tersebut akan dilewati.':'Nama yang sama tetap akan ditambahkan sebagai tamu baru.'}</p>}
        <p><strong>{plan.rows.length} tamu akan ditambahkan.</strong> Pratinjau maksimal 5 baris:</p>
        <div className="import-preview"><table><thead><tr><th>Nama</th><th>Kategori</th><th>Alamat</th><th>Nomor HP</th><th>Metode</th><th>Status</th><th>Keterangan</th></tr></thead><tbody>{plan.rows.slice(0,5).map(g=><tr key={g.id}><td>{g.name}</td><td>{categoryLabel(g.category)}</td><td>{g.address||'—'}</td><td>{g.phone||'—'}</td><td>{methodLabel(g.delivery_method)}</td><td>{g.sent?'Sudah dikirim':'Belum dikirim'}</td><td>{guestTypeLabel(g.guest_type)}</td></tr>)}</tbody></table></div>
      </>}
      <div className="modal-actions"><button type="button" className="btn secondary" disabled={busy||reading} onClick={onClose}>Batal</button><button type="button" className="btn primary" disabled={busy||reading||!!errors.length||!plan.rows.length} onClick={save}>{busy?'Mengimpor...':`Impor ${plan.rows.length} tamu`}</button></div>
    </div>
  </Modal>;
}
