import React, {useState,useEffect,useMemo,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {Heart,Users,ListChecks,Clock,Plus,Search,ChevronDown,ChevronLeft,ChevronRight,Download,Trash2,LogOut,Check,MessageCircle,LayoutGrid,Filter,RefreshCw,X,Lock,AlertCircle,Menu,Eye,EyeOff,Printer} from 'lucide-react';
import {categories,methods,guestTypes,guestTypeLabel,initialGuest,normalizePhone,validateGuest,findDuplicateNames,normalizeName,duplicateNameCounts,filterGuests,guestsCSV} from './utils.js';
import {supabase,misconfigured,configError,loadGuests,addGuest,addGuests,updateGuest,deleteGuest,demoWrite} from './store.js';
import './style.css';
import PWAControls from './PWAControls.jsx';
import AppBoundary from './AppBoundary.jsx';
import ImportGuests from './ImportGuests.jsx';

const fmt = n=>n.toLocaleString('id-ID');
function Brand(){return <div className="brand"><div className="brand-mark"><Heart size={23} strokeWidth={2.2}/></div><div><strong>temu<span>.</span></strong><small>WEDDING PLANNER</small></div></div>}
function Modal({title,subtitle,onClose,children}){
  const dialog=useRef(null);
  useEffect(()=>{dialog.current.showModal();},[]);
  return <dialog ref={dialog} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===dialog.current)onClose()}}>
    <div className="modal-head"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div><button className="icon-btn" title="Tutup" aria-label="Tutup" onClick={onClose}><X size={20}/></button></div>
    {children}
  </dialog>
}
function AddForm({onClose,onSubmit}){
  const [form,setForm]=useState(initialGuest);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  async function save(e){e.preventDefault();const message=validateGuest(form);if(message){setError(message);return;}setError('');setSaving(true);try{const saved=await onSubmit({...form,name:form.name.trim(),address:form.address.trim(),phone:form.phone.trim()});if(saved===false){setSaving(false);return;}onClose();}catch{setError('Gagal menyimpan tamu. Periksa koneksi dan konfigurasi database.');setSaving(false);}}
  return <Modal title="Tambah tamu" subtitle="Masukkan data tamu undangan baru." onClose={()=>{if(!saving)onClose()}}>
    <form className="guest-form" onSubmit={save}>
    <label><span>Nama tamu <span className="required">*</span></span><input autoFocus required maxLength={150} value={form.name} onChange={e=>set('name',e.target.value)} placeholder="Contoh: Bapak Arif & Keluarga"/></label>
    <label>Kategori tamu<select value={form.category} onChange={e=>set('category',e.target.value)}>{categories.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}</select></label>
    <label>Keterangan<select value={form.guest_type} onChange={e=>set('guest_type',e.target.value)}>{guestTypes.map(t=><option key={t.value} value={t.value}>{t.label}</option>)}</select></label>
    <label>Alamat<textarea maxLength={300} rows={2} value={form.address} onChange={e=>set('address',e.target.value)} placeholder="Dusun, kecamatan, kota..."/></label>
    <label>Nomor HP<input type="tel" maxLength={35} value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="08xxxxxxxxxx"/></label>
    <div className="form-grid"><label>Metode undangan<select value={form.delivery_method} onChange={e=>set('delivery_method',e.target.value)}>{methods.map(m=><option key={m.value} value={m.value}>{m.label}</option>)}</select></label><label>Status<select value={String(form.sent)} onChange={e=>set('sent',e.target.value==='true')}><option value="false">Belum dikirim</option><option value="true">Sudah dikirim</option></select></label></div>
    {error&&<p className="error"><AlertCircle size={16}/>{error}</p>}
    <div className="modal-actions"><button type="button" className="btn secondary" onClick={onClose} disabled={saving}>Batal</button><button className="btn primary" disabled={saving}><Plus size={16}/>{saving?'Menyimpan...':'Simpan tamu'}</button></div>
    </form>
  </Modal>
}
function TextCell({value,onSave,disabled,label,maxLength,placeholder='—',type='text',strong=false,duplicateCount=0}){
  const [draft,setDraft]=useState(value||'');
  const cancelled=useRef(false);
  useEffect(()=>setDraft(value||''),[value]);
  return <><input className={'cell-input '+(strong?'strong':'')} value={draft} maxLength={maxLength} type={type} title={value||label} aria-label={label} placeholder={placeholder} disabled={disabled}
    onChange={e=>setDraft(e.target.value)} onFocus={()=>{cancelled.current=false}}
    onBlur={()=>{if(cancelled.current){cancelled.current=false;setDraft(value||'');return;} const next=draft.trim();if(next!==(value||'')){setDraft(value||'');onSave(next);}}}
    onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();if(e.key==='Escape'){cancelled.current=true;e.currentTarget.blur()}}}/>{duplicateCount>1&&<span className="duplicate-badge" title={`Nama ini digunakan oleh ${duplicateCount} tamu di seluruh daftar, tanpa membedakan huruf besar/kecil dan spasi berlebih.`}><AlertCircle size={13} aria-hidden="true"/>Nama sama · {duplicateCount} tamu</span>}</>;
}
function ChipSelect({value,options,onChange,variant,disabled,label}){
  return <div className={'chip-select '+variant}><select aria-label={label} value={value} onChange={e=>onChange(e.target.value)} disabled={disabled}>
    {options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
  </select><ChevronDown size={13} className="chip-arrow"/></div>;
}
function Login(){
  const [showPassword,setShowPassword]=useState(false);
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
  async function login(e){e.preventDefault();setBusy(true);setError('');try{const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(error)setError('Tidak dapat masuk. Periksa email dan kata sandi.');}catch{setError('Tidak dapat terhubung ke Supabase. Periksa koneksi.');}finally{setBusy(false);}}
  return <div className="login-screen"><div className="login-card"><Brand/><div className="login-icon"><Lock size={25}/></div><h1>Selamat datang</h1><p>Masuk untuk mengelola daftar tamu pernikahan Anda.</p>
    <form className="guest-form" onSubmit={login}>
      <label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@email.com"/></label>
      <div className="password-field"><label htmlFor="login-password">Kata sandi</label><div className="password-input"><input id="login-password" type={showPassword?'text':'password'} autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Masukkan kata sandi"/><button type="button" className="icon-btn password-toggle" aria-label={showPassword?'Sembunyikan kata sandi':'Lihat kata sandi'} title={showPassword?'Sembunyikan kata sandi':'Lihat kata sandi'} aria-controls="login-password" onClick={()=>setShowPassword(value=>!value)}>{showPassword?<EyeOff size={19} aria-hidden="true"/>:<Eye size={19} aria-hidden="true"/>}</button></div></div>
      {error&&<p className="error">{error}</p>}<button className="btn primary login-button" disabled={busy}>{busy?'Memproses...':'Masuk'}</button>
    </form><p className="login-note">Akun pengelola dibuat melalui Supabase Authentication.</p></div></div>
}
function ConfigError(){return <div className="login-screen"><div className="login-card"><Brand/><h1>Konfigurasi Supabase</h1><p>{configError||'Lengkapi URL dan publishable key Supabase pada environment variables.'}</p><p>Periksa .env.example dan README untuk langkah penyiapan.</p></div></div>}

function Dashboard({user}){
  const [rows,setRows]=useState([]);
  const [loading,setLoading]=useState(true),[loadError,setLoadError]=useState(false);
  const [search,setSearch]=useState(''),[category,setCategory]=useState('all'),[method,setMethod]=useState('all'),[status,setStatus]=useState('all'),[sort,setSort]=useState('newest');
  const [page,setPage]=useState(1),[pageSize,setPageSize]=useState(10);
  const [duplicatesOnly,setDuplicatesOnly]=useState(false);
  const [guestType,setGuestType]=useState('all');
  const [importing,setImporting]=useState(false);
  const [adding,setAdding]=useState(false),[deleting,setDeleting]=useState(null),[savingDelete,setSavingDelete]=useState(false);
  const [pending,setPending]=useState(new Set()),[notice,setNotice]=useState(null),[mobileNav,setMobileNav]=useState(false);
  const noticeTimer=useRef(null),generation=useRef(0),rowRef=useRef([]),busyRef=useRef(new Set());
  function commit(next){rowRef.current=next;setRows(next);}
  function announce(text,type='success'){clearTimeout(noticeTimer.current);setNotice({text,type});noticeTimer.current=setTimeout(()=>setNotice(null),4200)}
  function lock(id){busyRef.current.add(id);setPending(new Set(busyRef.current))}
  function unlock(id){busyRef.current.delete(id);setPending(new Set(busyRef.current))}
  async function reload(){const token=++generation.current;setLoading(true);setLoadError(false);try{const data=await loadGuests();if(token===generation.current){commit(data);}}catch{if(token===generation.current)setLoadError(true)}finally{if(token===generation.current)setLoading(false)}}
  useEffect(()=>{reload();return()=>{generation.current++;clearTimeout(noticeTimer.current)}},[]);
  const nameCounts=useMemo(()=>duplicateNameCounts(rows),[rows]);
  const filtered=useMemo(()=>filterGuests(duplicatesOnly?rows.filter(g=>nameCounts.get(normalizeName(g.name))>1):rows,{search,category,method,status,guestType,sort}),[rows,nameCounts,duplicatesOnly,search,category,method,status,guestType,sort]);
  const sent=rows.filter(r=>r.sent).length,notSent=rows.length-sent,byWA=rows.filter(r=>r.delivery_method==='wa').length,percent=rows.length?Math.round(sent/rows.length*100):0;
  const numPages=Math.max(1,Math.ceil(filtered.length/pageSize)),safePage=Math.min(page,numPages),start=(safePage-1)*pageSize,visible=filtered.slice(start,start+pageSize);
  const setFilter=(fn,value)=>{fn(value);setPage(1)};
  const clearFilters=()=>{setSearch('');setCategory('all');setMethod('all');setStatus('all');setGuestType('all');setDuplicatesOnly(false);setPage(1)};
  function confirmDuplicateName(name, excludeId){
    const duplicates=findDuplicateNames(rowRef.current,name,excludeId);
    return !duplicates.length || window.confirm(`Nama "${name.trim()}" sudah digunakan oleh ${duplicates.length} tamu dalam daftar ini.\n\nTetap simpan? Pilih OK untuk melanjutkan atau Batal untuk membatalkan penyimpanan.`);
  }
  async function create(data){
    if(!confirmDuplicateName(data.name))return false;
    try{let guest;if(supabase)guest=await addGuest(data);else guest={...data,id:crypto.randomUUID(),created_at:new Date().toISOString()};
    const next=[guest,...rowRef.current];if(!supabase)demoWrite(next);commit(next);clearFilters();setSort('newest');announce('Tamu berhasil ditambahkan.');}catch(err){announce('Gagal menambahkan tamu.','error');throw err}
  }
  async function importGuests(guests){
    if(supabase)await addGuests(guests);
    const next=[...guests,...rowRef.current];
    if(!supabase)demoWrite(next);
    commit(next);clearFilters();setSort('newest');announce(`${fmt(guests.length)} tamu berhasil diimpor.`);
  }
  async function patch(id,field,value){
    if(busyRef.current.has(id))return;const current=rowRef.current.find(g=>g.id===id);if(!current||current[field]===value)return;
    const data={...current,[field]:value};const invalid=validateGuest(data);
    if(invalid){announce(invalid,'error');return;}
    if(field==='name'&&!confirmDuplicateName(value,id))return;
    lock(id);
    try{const newRow=supabase?await updateGuest(id,{[field]:value}):data;const next=rowRef.current.map(g=>g.id===id?newRow:g);if(!supabase)demoWrite(next);commit(next);announce('Perubahan disimpan.');}catch{announce('Gagal menyimpan perubahan. Coba lagi.','error')}finally{unlock(id)}
  }
  async function remove(){
    if(!deleting||busyRef.current.has(deleting.id))return;
    setSavingDelete(true);lock(deleting.id);
    try{if(supabase)await deleteGuest(deleting.id);const next=rowRef.current.filter(g=>g.id!==deleting.id);if(!supabase)demoWrite(next);commit(next);setDeleting(null);announce('Tamu berhasil dihapus.')}catch{announce('Gagal menghapus tamu.','error')}finally{unlock(deleting.id);setSavingDelete(false)}
  }
  function exportCSV(){const file=new Blob([guestsCSV(filtered)],{type:'text/csv;charset=utf-8;'});const url=URL.createObjectURL(file);const link=document.createElement('a');link.href=url;link.download='daftar-tamu.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);announce('Daftar tamu diekspor.')}
  async function signOut(){if(!supabase)return;try{const {error}=await supabase.auth.signOut();if(error)announce('Gagal keluar. Coba lagi.','error')}catch{announce('Gagal keluar. Coba lagi.','error')}}
  const activeFilters=search||category!=='all'||method!=='all'||status!=='all'||guestType!=='all'||duplicatesOnly;
  return <div className="app-shell">
    <section className="print-list">
      <h1>Daftar Tamu Undangan</h1>
      <p>Temu · {fmt(filtered.length)} tamu · {activeFilters?'Hasil pencarian / filter aktif':'Seluruh daftar tamu'}</p>
      {activeFilters&&<p>{[
        search.trim()&&`Pencarian: ${search.trim()}`,
        category!=='all'&&`Kategori: ${categories.find(c=>c.value===category)?.label}`,
        method!=='all'&&`Metode: ${methods.find(m=>m.value===method)?.label}`,
        status!=='all'&&`Status: ${status==='sent'?'Sudah dikirim':'Belum dikirim'}`,
        guestType!=='all'&&`Keterangan: ${guestTypeLabel(guestType)}`,
        duplicatesOnly&&'Nama duplikat saja'
      ].filter(Boolean).join(' · ')}</p>}
      <table>
        <thead><tr><th>No.</th><th>Nama tamu</th><th>Kategori</th><th>Alamat</th><th>Nomor HP</th><th>Metode</th><th>Status undangan</th><th>Keterangan</th></tr></thead>
        <tbody>{!loading&&!loadError&&filtered.map((g,i)=><tr key={g.id}><td>{i+1}</td><td>{g.name}</td><td>{categories.find(c=>c.value===g.category)?.label}</td><td>{g.address||'—'}</td><td>{g.phone||'—'}</td><td>{methods.find(m=>m.value===g.delivery_method)?.label}</td><td>{g.sent?'Sudah dikirim':'Belum dikirim'}</td><td>{guestTypeLabel(g.guest_type)}</td></tr>)}</tbody>
      </table>
      {(loading||loadError)&&<p>Data belum siap dicetak. Muat ulang daftar tamu dan coba kembali.</p>}
    </section>
    {mobileNav&&<button className="nav-scrim" aria-label="Tutup menu" onClick={()=>setMobileNav(false)}/>}
    <aside className={'sidebar '+(mobileNav?'mobile-open':'')}>
      <Brand/>
      <p className="nav-heading">PENGELOLAAN</p>
      <button className={'nav-item '+(category==='all'?'active':'')} onClick={()=>{clearFilters();setMobileNav(false)}}><LayoutGrid size={19}/> Semua tamu <span>{fmt(rows.length)}</span></button>
      <p className="nav-heading category-heading">KATEGORI TAMU</p>
      {categories.map(c=><button key={c.value} className={'nav-item '+(category===c.value?'active':'')} onClick={()=>{setFilter(setCategory,c.value);setMobileNav(false)}}><span className={'category-dot '+c.color}/>{c.label}<span>{fmt(rows.filter(g=>g.category===c.value).length)}</span></button>)}
      <div className="sidebar-bottom"><div className="progress-card"><div className="progress-label"><span>Progres undangan</span><strong>{percent}%</strong></div><div className="progress-track"><div style={{width:percent+'%'}}/></div><small>{fmt(sent)} dari {fmt(rows.length)} undangan terkirim</small></div>
      <div className="account"><span className="avatar">{(user?.email||'Demo').slice(0,1).toUpperCase()}</span><div><strong>{user?'Pengelola':'Mode demo'}</strong><small title={user?.email}>{user?.email||'Data contoh lokal'}</small></div>{user&&<button className="icon-btn" title="Keluar" aria-label="Keluar" onClick={signOut}><LogOut size={18}/></button>}</div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumbs"><button className="icon-btn mobile-menu" onClick={()=>setMobileNav(true)} aria-label="Buka menu"><Menu size={21}/></button><span>Pengelolaan</span><ChevronRight size={14}/><strong>Daftar tamu</strong></div><div className="connection"><span className={'dot '+(supabase?'green':'orange')}/>{supabase?'Supabase':'Demo lokal'}</div></header>
      <div className="content">
        <div className="page-header"><div><div className="eyebrow"><Heart size={14}/> PERSIAPAN PERNIKAHAN</div><h1>Daftar tamu</h1><p>Kelola tamu undangan dan pantau status pengiriman.</p></div><div className="page-actions"><button className="btn secondary" onClick={()=>setImporting(true)} disabled={loading||loadError||pending.size>0}>Impor CSV</button><button className="btn secondary" onClick={()=>window.print()} disabled={!filtered.length||loading||loadError||pending.size>0} title="Cetak seluruh hasil pencarian dan filter aktif"><Printer size={17}/> Cetak daftar</button><button className="btn secondary" onClick={exportCSV} disabled={!filtered.length||loading}><Download size={17}/> Ekspor CSV</button><button className="btn primary" onClick={()=>setAdding(true)} disabled={loading||loadError}><Plus size={19}/> Tambah tamu</button></div></div>
        {!supabase&&<div className="demo-banner"><AlertCircle size={17}/><span><strong>Mode demo</strong> · Perubahan hanya tersimpan di browser ini. Jangan masukkan data pribadi sebelum Supabase terhubung.</span></div>}
        <section className="stats" aria-label="Statistik tamu">
          {[{label:'Total tamu',n:rows.length,icon:Users,tone:'neutral',sub:'Seluruh daftar undangan'},{label:'Sudah dikirim',n:sent,icon:ListChecks,tone:'green',sub:percent+'% dari total tamu'},{label:'Belum dikirim',n:notSent,icon:Clock,tone:'orange',sub:'Menunggu pengiriman'},{label:'Via WhatsApp',n:byWA,icon:MessageCircle,tone:'blue',sub:'Metode undangan digital'}].map(s=><div key={s.label} className="stat-card"><div className="stat-top"><span>{s.label}</span><div className={'stat-icon '+s.tone}><s.icon size={19}/></div></div><strong>{fmt(s.n)}</strong><small>{s.sub}</small></div>)}
        </section>
        <section className="table-card">
          <div className="table-card-header"><div><h2>Data undangan <span className="count-badge">{fmt(filtered.length)} tamu</span></h2><p>Klik teks atau dropdown pada tabel untuk mengubah data langsung.</p></div><button className="icon-btn refresh" onClick={reload} title="Muat ulang database" aria-label="Muat ulang database" disabled={loading||pending.size>0}><RefreshCw size={18} className={loading?'spinning':''}/></button></div>
          <div className="toolbar"><div className="search"><Search size={18}/><input value={search} onChange={e=>setFilter(setSearch,e.target.value)} placeholder="Cari nama, alamat, nomor HP..." aria-label="Cari tamu"/>{search&&<button className="icon-btn" aria-label="Hapus pencarian" onClick={()=>setFilter(setSearch,'')}><X size={15}/></button>}</div><div className="filters">
            <Filter size={16} className="filter-icon"/>
            <label className="duplicate-filter"><input type="checkbox" checked={duplicatesOnly} onChange={e=>setFilter(setDuplicatesOnly,e.target.checked)}/> Nama duplikat saja</label>
            <select aria-label="Filter kategori" value={category} onChange={e=>setFilter(setCategory,e.target.value)}><option value="all">Semua kategori</option>{categories.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}</select>
            <select aria-label="Filter metode" value={method} onChange={e=>setFilter(setMethod,e.target.value)}><option value="all">Semua metode</option>{methods.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}</select>
            <select aria-label="Filter status" value={status} onChange={e=>setFilter(setStatus,e.target.value)}><option value="all">Semua status</option><option value="sent">Sudah dikirim</option><option value="unsent">Belum dikirim</option></select>
            <select aria-label="Filter keterangan" value={guestType} onChange={e=>setFilter(setGuestType,e.target.value)}><option value="all">Semua keterangan</option>{guestTypes.map(t=><option key={t.value} value={t.value}>{t.label}</option>)}</select>
            <select aria-label="Urutkan" value={sort} onChange={e=>setFilter(setSort,e.target.value)}><option value="newest">Terbaru</option><option value="name">Nama A–Z</option></select>
            {activeFilters&&<button className="reset-btn" onClick={clearFilters}>Reset</button>}
          </div></div>
          <div className="mobile-table-hint">Geser tabel ke samping untuk melihat kolom lainnya.</div><div className="table-scroll"><table><thead><tr><th className="col-no">No.</th><th className="col-name">Nama tamu</th><th className="col-category">Kategori</th><th className="col-address">Alamat</th><th className="col-phone">Nomor HP</th><th className="col-method">Metode</th><th className="col-status">Status undangan</th><th className="col-guest-type">Keterangan</th><th className="col-action">Aksi</th></tr></thead>
          <tbody>{loading?<tr><td colSpan={9} className="empty">Memuat data tamu...</td></tr>:loadError?<tr><td colSpan={9} className="empty"><AlertCircle size={24}/><strong>Data gagal dimuat</strong><span>Periksa koneksi dan jalankan skema serta migrasi Supabase pada folder supabase/migrations.</span><button className="btn secondary" onClick={reload}>Coba lagi</button></td></tr>:visible.length===0?<tr><td colSpan={9} className="empty"><Users size={30}/><strong>{activeFilters?'Tidak ada tamu yang cocok':'Belum ada tamu'}</strong><span>{activeFilters?'Ubah pencarian atau filter.':'Tambahkan tamu pertama Anda.'}</span><button className="btn secondary" onClick={activeFilters?clearFilters:()=>setAdding(true)}>{activeFilters?'Reset filter':'Tambah tamu'}</button></td></tr>:visible.map((g,i)=>{
            const busy=pending.has(g.id),c=categories.find(c=>c.value===g.category),phone=normalizePhone(g.phone);
            const duplicateCount=nameCounts.get(normalizeName(g.name))||0;
            return <tr key={g.id} className={[busy?'saving-row':'',duplicateCount>1?'duplicate-row':''].filter(Boolean).join(' ')}><td className="row-number">{start+i+1}</td><td><TextCell value={g.name} label={'Nama '+g.name} maxLength={150} strong duplicateCount={duplicateCount} disabled={busy} onSave={v=>patch(g.id,'name',v)}/></td><td><ChipSelect label={'Kategori '+g.name} value={g.category} options={categories} variant={'cat-'+c?.color} disabled={busy} onChange={v=>patch(g.id,'category',v)}/></td><td><TextCell value={g.address} label={'Alamat '+g.name} maxLength={300} disabled={busy} onSave={v=>patch(g.id,'address',v)}/></td><td><TextCell value={g.phone} label={'Nomor HP '+g.name} type="tel" maxLength={35} disabled={busy} onSave={v=>patch(g.id,'phone',v)}/></td><td><ChipSelect label={'Metode '+g.name} value={g.delivery_method} options={methods} variant={g.delivery_method==='wa'?'method-wa':'method-direct'} disabled={busy} onChange={v=>patch(g.id,'delivery_method',v)}/></td><td><ChipSelect label={'Status '+g.name} value={String(g.sent)} options={[{value:'false',label:'Belum dikirim'},{value:'true',label:'Sudah dikirim'}]} variant={g.sent?'status-sent':'status-pending'} disabled={busy} onChange={v=>patch(g.id,'sent',v==='true')}/></td>
            <td><ChipSelect label={'Keterangan '+g.name} value={g.guest_type||'biasa'} options={guestTypes} variant={g.guest_type==='vip'?'guest-vip':'guest-regular'} disabled={busy} onChange={v=>patch(g.id,'guest_type',v)}/></td>
            <td><div className="table-actions">{g.delivery_method==='wa'&&phone&&supabase?<a className="icon-btn wa" href={'https://wa.me/'+phone} target="_blank" rel="noopener noreferrer" title="Buka percakapan WhatsApp (status diubah manual)" aria-label={'WhatsApp '+g.name}><MessageCircle size={17}/></a>:<span className="action-spacer"/>}<button className="icon-btn delete" title="Hapus tamu" aria-label={'Hapus '+g.name} disabled={busy} onClick={()=>setDeleting(g)}><Trash2 size={16}/></button></div></td></tr>
          })}</tbody></table></div>
          {!loading&&!loadError&&<button className="add-row" onClick={()=>setAdding(true)}><Plus size={17}/> Tambah baris tamu</button>}
          <div className="table-footer"><span>{filtered.length?fmt(start+1)+'–'+fmt(Math.min(start+pageSize,filtered.length)):'0'} dari {fmt(filtered.length)} tamu</span><div className="pagination"><label>Baris <select aria-label="Baris per halaman" value={pageSize} onChange={e=>{setPageSize(Number(e.target.value));setPage(1)}}><option value="10">10</option><option value="25">25</option><option value="50">50</option><option value="100">100</option></select></label><button className="icon-btn" aria-label="Halaman sebelumnya" disabled={safePage<=1} onClick={()=>setPage(safePage-1)}><ChevronLeft size={19}/></button><span>{safePage} / {numPages}</span><button className="icon-btn" aria-label="Halaman berikutnya" disabled={safePage>=numPages} onClick={()=>setPage(safePage+1)}><ChevronRight size={19}/></button></div></div>
        </section>
        <div className="footnote"><span><Lock size={13}/> {supabase?'Akses privat · Dilindungi Supabase Auth dan RLS':'Data demo tersimpan di perangkat ini'}</span><span>Status WhatsApp diperbarui secara manual.</span></div>
      </div>
    </main>
    {adding&&<AddForm onClose={()=>setAdding(false)} onSubmit={create}/>}
    {importing&&<ImportGuests Modal={Modal} existing={rows} onClose={()=>setImporting(false)} onImport={importGuests}/>}
    {deleting&&<Modal title="Hapus tamu?" onClose={()=>{if(!savingDelete)setDeleting(null)}}><div className="delete-body"><p><strong>{deleting.name}</strong> akan dihapus dari daftar undangan. Tindakan ini tidak dapat dibatalkan.</p><div className="modal-actions"><button className="btn secondary" disabled={savingDelete} onClick={()=>setDeleting(null)}>Batal</button><button className="btn danger" disabled={savingDelete} onClick={remove}>{savingDelete?'Menghapus...':'Hapus tamu'}</button></div></div></Modal>}
    {notice&&<div className={'toast '+notice.type} role={notice.type==='error'?'alert':'status'}>{notice.type==='error'?<AlertCircle size={19}/>:<Check size={19}/>}<span>{notice.text}</span><button className="icon-btn" aria-label="Tutup notifikasi" onClick={()=>setNotice(null)}><X size={16}/></button></div>}
  </div>
}
function App(){
  const [session,setSession]=useState(null),[checking,setChecking]=useState(!!supabase);
  useEffect(()=>{if(!supabase)return;let active=true;supabase.auth.getSession().then(({data})=>{if(active){setSession(data.session);setChecking(false)}}).catch(()=>{if(active)setChecking(false)});const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,s)=>{if(active){setSession(s);setChecking(false)}});return()=>{active=false;subscription.unsubscribe()}},[]);
  if(misconfigured||configError)return <ConfigError/>;
  if(checking)return <div className="login-screen"><div className="login-card"><Brand/><p>Memeriksa sesi...</p></div></div>;
  if(supabase&&!session)return <Login/>;
  return <Dashboard key={session?.user?.id||'demo'} user={session?.user}/>;
}
function Root(){
  useEffect(()=>{window.temuAppReady?.();},[]);
  return <><AppBoundary area="PWA"><PWAControls/></AppBoundary><AppBoundary area="APP"><App/></AppBoundary></>;
}
createRoot(document.getElementById('root')).render(<Root/>);
