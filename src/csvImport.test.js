import test from 'node:test';
import assert from 'node:assert/strict';
import {parseGuestCSV,planGuestImport,MAX_IMPORT_ROWS} from './csvImport.js';
import {guestsCSV,initialGuest} from './utils.js';

test('ekspor dapat diimpor: BOM, koma, kutip, newline, nomor nol awal dan formula',()=>{
  const rows=[{...initialGuest(),name:'Bapak "Arif", Keluarga',address:'Jalan A\nKota B',phone:'081234567890'},
    {...initialGuest(),name:'=Tamu',address:'@Alamat',phone:'+6281234567890',category:'wanita',delivery_method:'wa',sent:true,guest_type:'vip'}];
  const result=parseGuestCSV(guestsCSV(rows));
  assert.deepEqual(result.errors,[]);
  assert.deepEqual(result.rows,rows);
});
test('pemisah titik koma, tab, dan kolom opsional',()=>{
  assert.deepEqual(parseGuestCSV('Nama Tamu\nBudi').rows,[{...initialGuest(),name:'Budi'}]);
  const result=parseGuestCSV('Nama;Kategori;Metode;Status\r\nSari;ibu;WhatsApp;true\r\n');
  assert.deepEqual(result.errors,[]);
  assert.equal(result.rows[0].sent,true);
  assert.equal(result.rows[0].delivery_method,'wa');
  assert.equal(parseGuestCSV('Nama\tAlamat\nBudi\tSolo').rows[0].address,'Solo');
});
test('keterangan Biasa/VIP, kompatibilitas CSV lama dan penolakan nilai lain',()=>{
  const result=parseGuestCSV('Nama,Keterangan\nAndi,VIP\nBudi,Biasa\nSari,');
  assert.deepEqual(result.errors,[]);
  assert.deepEqual(result.rows.map(g=>g.guest_type),['vip','biasa','biasa']);
  assert.equal(parseGuestCSV('Nama\nTamu Lama').rows[0].guest_type,'biasa');
  assert.ok(parseGuestCSV('Nama,Keterangan\nAndi,VVIP').errors.some(e=>e.includes('Keterangan')));
});
test('tolak header salah, duplikat, format rusak, dan identitas pemilik',()=>{
  for(const csv of ['','Nama Tamu','Alamat\nSolo','Nama,Nama Tamu\nA,B','Nama,user_id\nA,other','Nama,Alamat\nA,B,C','Nama,Alamat\n"A,B']){
    assert.ok(parseGuestCSV(csv).errors.length,csv);
  }
});
test('validasi isi sebelum impor',()=>{
  for(const csv of ['Nama,Alamat\n,Surabaya','Nama,Kategori\nBudi,salah','Nama,Metode\nBudi,email','Nama,Status\nBudi,terkirim','Nama,Nomor HP\nBudi,abc']){
    assert.ok(parseGuestCSV(csv).errors.length,csv);
  }
});
test('batas jumlah tamu dan nama duplikat dalam file maupun daftar lama',()=>{
  assert.equal(parseGuestCSV('Nama\n'+Array(MAX_IMPORT_ROWS).fill('Budi').join('\n')).errors.length,0);
  assert.ok(parseGuestCSV('Nama\n'+Array(MAX_IMPORT_ROWS+1).fill('Budi').join('\n')).errors.length);
  const rows=[{name:' BUDI '},{name:'Sari'},{name:' sari  '},{name:'Budi Santoso'}];
  assert.deepEqual(planGuestImport(rows,[{name:'Budi'}],true),{rows:[rows[1],rows[3]],duplicates:2});
  assert.deepEqual(planGuestImport(rows,[{name:'Budi'}],false),{rows,duplicates:2});
});
