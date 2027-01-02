import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizePhone,validateGuest,findDuplicateNames,initialGuest,filterGuests,guestsCSV} from './utils.js';
test('normalisasi nomor lokal dan internasional',()=>{
  assert.equal(normalizePhone('0812-3456-7890'),'6281234567890');
  assert.equal(normalizePhone('+62 812 3456 7890'),'6281234567890');
  assert.equal(normalizePhone('abc081234567890'),'');
  assert.equal(normalizePhone('123'),'');
});
test('validasi nama wajib dan nomor opsional',()=>{
  assert.ok(validateGuest(initialGuest()));
  assert.equal(validateGuest({...initialGuest(),name:'Tamu Contoh'}),'');
  assert.ok(validateGuest({...initialGuest(),name:'Tamu',phone:'abcdef'}));
  assert.equal(validateGuest({...initialGuest(),name:'Tamu',guest_type:'vip'}),'');
  assert.ok(validateGuest({...initialGuest(),name:'Tamu',guest_type:'lainnya'}));
});
const row={...initialGuest(),id:'a',name:'Tamu A',created_at:'2026-01-01T00:00:00Z',phone:'081234567890'};
const row2={...row,id:'b',name:'Budi',category:'ibu',sent:true,delivery_method:'wa'};
test('nama duplikat mengabaikan kapital dan spasi berlebih di semua kategori',()=>{
  const other={...row,id:'c',name:' TAMU   a ',category:'wanita'};
  assert.deepEqual(findDuplicateNames([row,row2,other],' tamu  A '),[row,other]);
  assert.deepEqual(findDuplicateNames([row,row2,other],'Tamu A','a'),[other]);
  assert.deepEqual(findDuplicateNames([row,row2],'Tamu A','a'),[]);
  assert.deepEqual(findDuplicateNames([row,row2],'Tamu'),[]);
  assert.deepEqual(findDuplicateNames([row,row2],'   '),[]);
});
test('kombinasi filter dan pencarian',()=>{
  assert.deepEqual(filterGuests([row,row2],{category:'ibu',status:'sent',method:'wa'}),[row2]);
  assert.deepEqual(filterGuests([row,row2],{search:'tamu'}),[row]);
});
test('filter VIP/Biasa dengan pencarian, filter lain, dan data lama',()=>{
  const vip={...row2,guest_type:'vip'};
  const legacy={...row,id:'c',guest_type:undefined};
  const rows=[row,vip,legacy];
  assert.deepEqual(filterGuests(rows,{guestType:'vip'}),[vip]);
  assert.deepEqual(filterGuests(rows,{guestType:'biasa'}),[row,legacy]);
  assert.equal(filterGuests(rows,{guestType:'all'}).length,3);
  assert.deepEqual(filterGuests(rows,{guestType:'vip',search:'budi',category:'ibu',method:'wa',status:'sent'}),[vip]);
  assert.deepEqual(filterGuests(rows,{guestType:'biasa',search:'budi'}),[]);
});
test('CSV menghindari formula dan menjaga nomor',()=>{
  const csv=guestsCSV([{...row,name:'=2+2'}]);
  assert.ok(csv.includes("'=2+2"));
  assert.ok(csv.includes("'081234567890"));
});
