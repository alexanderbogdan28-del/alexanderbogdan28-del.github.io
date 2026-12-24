// Фото: сразу лёгкая версия (sm/), затем чёткая (pk/). Всё скачанное остаётся в памяти телефона.
const Photo=(()=>{
 const full={},lite={},mem={},BASE='1:',p2=i=>String(i).padStart(2,'0');let blobOk=true,freed;const lights=new Promise(r=>{freed=r;setTimeout(r,20000)}); // чёткие ждут, пока придут лёгкие
 const db=new Promise(r=>{const t=setTimeout(()=>r(null),1500);try{const q=indexedDB.open('bizpics',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>{clearTimeout(t);r(q.result)};q.onerror=()=>{clearTimeout(t);r(null)}}catch(e){clearTimeout(t);r(null)}});
 const ask=(m,f)=>db.then(d=>d?new Promise(r=>{try{const q=f(d.transaction('p',m).objectStore('p'));q.onsuccess=()=>r(q.result);q.onerror=()=>r(undefined)}catch(e){r(undefined)}}):undefined);
 // проверка: разрешены ли картинки из памяти страницы
 const test=new Promise(r=>{const c=document.createElement('canvas');c.width=c.height=1;c.toBlob(b=>{if(!b){blobOk=false;return r()}const i=new Image(),u=URL.createObjectURL(b);i.onload=()=>r();i.onerror=()=>{blobOk=false;r()};i.src=u})});
 const dataU=b=>new Promise((r,e)=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=e;f.readAsDataURL(b)});
 const blob=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:'image/webp'})};
 async function get(dir,i,now){const k=BASE+dir+i;let o=await ask('readonly',s=>s.get(k));if(o)return o;
  if(dir==='pk')await lights;const r=await fetch(dir+'/'+p2(i)+'.json',{priority:now?'high':'low'});if(!r.ok)throw r.status;const j=await r.json();o={};for(const n in j)o[n]=blob(j[n]);await ask('readwrite',s=>s.put(o,k));return o}
 const pack=(dir,i,now=1)=>mem[dir+i]??=(async()=>{const[o]=await Promise.all([get(dir,i,now),test]),to=dir==='sm'?lite:full;for(const n in o)to[n]=blobOk?URL.createObjectURL(o[n]):await dataU(o[n])})().catch(e=>{delete mem[dir+i];throw e});
 const M={full,lite,done:0,total:PKN,
  get:n=>full[n]?Promise.resolve(full[n]):PACK[n]==null?M.small(n):pack('pk',PACK[n]).then(()=>full[n]),
  small:n=>lite[n]?Promise.resolve(lite[n]):SM[n]==null?(PACK[n]==null?Promise.reject('нет фото '+n):M.get(n)):pack('sm',SM[n]).then(()=>lite[n]),
  async warm(){ // тихая загрузка: сначала все лёгкие, потом чёткие
   let i=0;const go=async()=>{while(i<SMN){const k=i++;await pack('sm',k,0).catch(()=>{})}};await pack('sm',0).catch(()=>{});await Promise.all([go(),go()]);freed();
   if(!await db)return;navigator.storage?.persist?.().catch(()=>{});
   for(let k=0,bad=0;k<PKN&&bad<3;k++){try{const h=await ask('readonly',s=>s.count(BASE+'pk'+k));if(!h){await get('pk',k);await new Promise(r=>setTimeout(r,250))}M.done++}catch(e){bad++}}}
 };return M;
})();
