import {createClient} from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL?.trim();
const key=(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY)?.trim();
export const configured=Boolean(url&&key&&!url.includes('PROJECT_REF')&&!key.includes('...'));
export const misconfigured=Boolean((url||key)&&!configured);
export let supabase=null;
export let configError='';
if(configured){
  try { supabase=createClient(url,key); }
  catch {configError='Konfigurasi URL atau key Supabase tidak valid.';}
}

const demoKey='temu-demo-guests-v1';
const seed=[
  ['Bapak Arif & Keluarga','ayah','Madiun','langsung',true],
  ['Ibu Sari & Keluarga','ibu','Ponorogo','langsung',true],
  ['Dimas Pratama','pria','Madiun','wa',false],
  ['Nadia Rahma','wanita','Magetan','wa',true],
  ['Bapak Hendra','ayah','Wonoasri','langsung',false],
  ['Ibu Ratih','ibu','Madiun','wa',false],
  ['Rizky Aditya','pria','Ngawi','langsung',true],
  ['Aulia Putri','wanita','Ponorogo','wa',false]
].map((g,i)=>({id:'demo-'+i,name:g[0],category:g[1],address:g[2],phone:'',delivery_method:g[3],sent:g[4],created_at:new Date(Date.UTC(2026,0,1,0,0,10-i)).toISOString()}));
export function demoRead(){
  const stored=localStorage.getItem(demoKey);
  if(stored!==null){ try {const rows=JSON.parse(stored); if(Array.isArray(rows)) return rows.map(g=>({...g,guest_type:g.guest_type||'biasa'}));} catch{} }
  return seed.map(g=>({...g,guest_type:'biasa'}));
}
export function demoWrite(rows){ localStorage.setItem(demoKey,JSON.stringify(rows)); }

export async function loadGuests(){ 
  if(!supabase)return demoRead();
  const result=[];
  const pageSize=500;
  for(let i=0;;i+=pageSize){
    const {data,error}=await supabase.from('guests').select('id,name,category,address,phone,delivery_method,sent,guest_type,created_at').order('created_at',{ascending:false}).order('id',{ascending:true}).range(i,i+pageSize-1);
    if(error)throw error;
    result.push(...data);
    if(data.length<pageSize)break;
  }
  return result;
}
export async function addGuest(guest){
  const {data,error}=await supabase.from('guests').insert(guest).select('id,name,category,address,phone,delivery_method,sent,guest_type,created_at').single();
  if(error)throw error;
  return data;
}
export async function addGuests(guests){
  // One INSERT is atomic; stable client IDs also prevent duplicate retry inserts.
  const {error}=await supabase.from('guests').insert(guests);
  if(error)throw error;
}
export async function updateGuest(id, patch){
  const {data,error}=await supabase.from('guests').update(patch).eq('id',id).select('id,name,category,address,phone,delivery_method,sent,guest_type,created_at').single();
  if(error)throw error;
  return data;
}
export async function deleteGuest(id){
  const {data,error}=await supabase.from('guests').delete().eq('id',id).select('id').single();
  if(error)throw error;
  return data;
}
