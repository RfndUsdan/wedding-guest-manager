import React, {useEffect,useState} from 'react';
import {Download,RefreshCw,WifiOff,X} from 'lucide-react';
import {useRegisterSW} from 'virtual:pwa-register/react';

export default function PWAControls(){
  const [installPrompt,setInstallPrompt]=useState(null);
  const [installing,setInstalling]=useState(false);
  const [dismissed,setDismissed]=useState(false);
  const [offline,setOffline]=useState(!navigator.onLine);
  const [standalone,setStandalone]=useState(()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true);
  const [error,setError]=useState('');
  const [updating,setUpdating]=useState(false);
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const {needRefresh:[needRefresh,setNeedRefresh],updateServiceWorker}=useRegisterSW();

  useEffect(()=>{
    const media=window.matchMedia('(display-mode: standalone)');
    const capture=e=>{e.preventDefault();setInstallPrompt(e);setDismissed(false)};
    const installed=()=>{setInstallPrompt(null);setStandalone(true)};
    const displayChanged=()=>setStandalone(media.matches||navigator.standalone===true);
    const connectionChanged=()=>setOffline(!navigator.onLine);
    window.addEventListener('beforeinstallprompt',capture);
    window.addEventListener('appinstalled',installed);
    window.addEventListener('online',connectionChanged);
    window.addEventListener('offline',connectionChanged);
    if(media.addEventListener)media.addEventListener('change',displayChanged);
    else if(media.addListener)media.addListener(displayChanged);
    return()=>{
      window.removeEventListener('beforeinstallprompt',capture);
      window.removeEventListener('appinstalled',installed);
      window.removeEventListener('online',connectionChanged);
      window.removeEventListener('offline',connectionChanged);
      if(media.removeEventListener)media.removeEventListener('change',displayChanged);
      else if(media.removeListener)media.removeListener(displayChanged);
    };
  },[]);

  async function install(){
    if(!installPrompt||installing)return;
    setInstalling(true);setError('');
    try{await installPrompt.prompt();await installPrompt.userChoice;}
    catch{setError('Pemasangan belum berhasil. Coba menu browser → Instal aplikasi / Tambahkan ke layar utama.');}
    finally{setInstallPrompt(null);setInstalling(false);}
  }
  async function update(){
    if(!window.confirm('Perbarui aplikasi sekarang? Pastikan perubahan data sudah tersimpan karena halaman akan dimuat ulang.'))return;
    setUpdating(true);setError('');
    try{await updateServiceWorker(true);}
    catch{setError('Pembaruan belum berhasil. Periksa koneksi lalu coba lagi.');}
    finally{setUpdating(false);}
  }

  return <div className="pwa-controls">
    {offline&&<div className="pwa-bar pwa-offline" role="status"><WifiOff size={17}/><span>Kamu sedang offline. Login dan memuat atau menyimpan data Supabase membutuhkan internet.</span></div>}
    {needRefresh&&<div className="pwa-bar"><RefreshCw size={17}/><span>Versi baru Temu tersedia.</span><button className="btn primary" onClick={update} disabled={offline||updating}>{updating?'Memperbarui...':'Perbarui'}</button><button className="icon-btn" onClick={()=>setNeedRefresh(false)} aria-label="Tunda pembaruan"><X size={17}/></button></div>}
    {!standalone&&!dismissed&&(installPrompt||ios)&&<div className="pwa-bar"><Download size={17}/><span>{installPrompt?'Pasang Temu di HP untuk akses dari layar utama.':'Pasang Temu: buka di Safari → Bagikan → Tambahkan ke Layar Utama.'}</span>{installPrompt&&<button className="btn primary" onClick={install} disabled={installing}>{installing?'Memproses...':'Pasang aplikasi'}</button>}<button className="icon-btn" onClick={()=>setDismissed(true)} aria-label="Tutup petunjuk pemasangan"><X size={17}/></button></div>}
    {error&&<div className="pwa-bar pwa-offline" role="alert"><span>{error}</span><button className="icon-btn" onClick={()=>setError('')} aria-label="Tutup pesan"><X size={17}/></button></div>}
  </div>;
}
