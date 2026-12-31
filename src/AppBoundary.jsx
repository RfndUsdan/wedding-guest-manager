import React from 'react';

export default class AppBoundary extends React.Component {
  state={error:null};
  static getDerivedStateFromError(error){return {error};}
  componentDidCatch(error,info){console.error('Temu '+this.props.area,error,info.componentStack);}
  render(){
    if(!this.state.error)return this.props.children;
    const pwa=this.props.area==='PWA';
    return <section role="alert" style={{margin:'16px auto',padding:20,maxWidth:520,fontFamily:'system-ui, sans-serif',lineHeight:1.6,background:'#fff',color:'#285842',overflowWrap:'anywhere'}}>
      <strong>{pwa?'Fitur pemasangan aplikasi belum dapat dimuat.':'Tampilan Temu gagal dimuat.'}</strong>
      <p>Kode: {this.props.area}_RENDER · {this.state.error.name||'Error'}</p>
      <p>{pwa?'Daftar tamu tetap bisa digunakan di bawah ini.':'Kirim screenshot pesan ini dan URL website kepada pengelola.'}</p>
      <details><summary>Detail teknis</summary><p>{this.state.error.message}</p><small>{navigator.userAgent}</small></details>
      <button onClick={()=>window.location.reload()} style={{padding:'10px 16px',marginTop:12}}>Muat ulang</button>
    </section>;
  }
}
