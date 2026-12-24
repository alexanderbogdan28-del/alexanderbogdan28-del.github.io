// Музыка: своя, сочиняется на ходу, и песни игрока с его устройства
const Music=(()=>{
 const own=['Утренний кофе','Большой город','Ночной полёт'],SET=[
  {bpm:76,ch:[[0,4,7,11],[9,12,16,19],[5,9,12,16],[7,11,14,17]],root:60,beat:1,pl:'triangle',cut:1500},
  {bpm:96,ch:[[0,3,7,10],[8,12,15,19],[3,7,10,14],[10,14,17,20]],root:57,beat:2,pl:'sawtooth',cut:1900},
  {bpm:62,ch:[[0,3,7,14],[5,8,12,15],[8,12,15,19],[7,10,14,17]],root:53,beat:0,pl:'sine',cut:1100}];
 let C=null,out=null,tm=0,next=0,st=0,awake=false,au=null,nb=null,bad=0;
 const M={own,files:[],on:true,v:.55,cur:0};
 try{const o=JSON.parse(localStorage.getItem('mus'));if(o)Object.assign(M,{on:o.on,v:o.v,cur:o.cur})}catch(e){}
 const keep=()=>{try{localStorage.setItem('mus',JSON.stringify({on:M.on,v:M.v,cur:M.cur}))}catch(e){}const b=document.getElementById('mbtn');if(b)b.className=M.on&&awake?'play':''};
 // --- хранилище песен ---
 const db=()=>new Promise((r,e)=>{const q=indexedDB.open('songs',1);q.onupgradeneeded=()=>q.result.createObjectStore('s',{autoIncrement:true});q.onsuccess=()=>r(q.result);q.onerror=()=>e(q.error)});
 const all=async()=>{const d=await db();return new Promise((r,e)=>{const o=[],q=d.transaction('s').objectStore('s').openCursor();q.onsuccess=()=>{const c=q.result;if(c){o.push({id:c.key,...c.value});c.continue()}else r(o)};q.onerror=()=>e(q.error)})};
 M.ready=all().then(a=>{M.files=a;if(M.cur>=own.length+a.length)M.cur=0}).catch(()=>{if(M.cur>=own.length)M.cur=0});
 M.add=async fs=>{for(const f of fs){const o={name:f.name,type:f.type||'audio/mpeg',data:await f.arrayBuffer()};try{const d=await db();o.id=await new Promise((r,e)=>{const q=d.transaction('s','readwrite').objectStore('s').add(o);q.onsuccess=()=>r(q.result);q.onerror=()=>e(q.error)})}catch(e){}M.files.push(o)}if(fs.length){awake=true;M.on=true;M.pick(own.length+M.files.length-fs.length)}};
 M.del=async i=>{const f=M.files.splice(i,1)[0];if(M.cur>=own.length)M.pick(0);try{(await db()).transaction('s','readwrite').objectStore('s').delete(f.id)}catch(e){}};
 // --- звук ---
 function init(){if(C)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;C=new A();out=C.createGain();out.gain.value=0;const k=C.createDynamicsCompressor();out.connect(k);k.connect(C.destination);
  nb=C.createBuffer(1,C.sampleRate*.3,C.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const hz=n=>440*Math.pow(2,(n-69)/12);
 function note(n,t,len,g,type,cut,a=.01){const o=C.createOscillator(),e=C.createGain(),f=C.createBiquadFilter();o.type=type;o.frequency.value=hz(n);o.detune.value=Math.random()*8-4;f.type='lowpass';f.frequency.value=cut;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.setTargetAtTime(0,t+Math.max(a,len*.55),len*.22);o.connect(f);f.connect(e);e.connect(out);o.start(t);o.stop(t+len*1.9+.1)}
 function kick(t){const o=C.createOscillator(),e=C.createGain();o.frequency.setValueAtTime(115,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);e.gain.setValueAtTime(.42,t);e.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(e);e.connect(out);o.start(t);o.stop(t+.3)}
 function hiss(t,g,fr,len){const s=C.createBufferSource(),f=C.createBiquadFilter(),e=C.createGain();s.buffer=nb;f.type='highpass';f.frequency.value=fr;e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(f);f.connect(e);e.connect(out);s.start(t);s.stop(t+len)}
 let mel=4;
 function step(s,t){const q=60/s.bpm/4,b=st%16,bar=Math.floor(st/16),c=s.ch[bar%4],sec=Math.floor(bar/8)%4,R=s.root;
  if(b===0){c.forEach((n,i)=>note(R+n,t+i*.03,q*15,.05,'triangle',s.cut*.6,.5));note(R+c[0]-24,t,q*7,.17,'sine',400);}
  if(b===10)note(R+c[0]-24+(Math.random()<.3?7:0),t,q*4,.13,'sine',400);
  if(sec>0&&(b%4===2||(b%2===0&&Math.random()<.4))){mel=Math.max(0,Math.min(7,mel+Math.floor(Math.random()*5)-2));note(R+c[mel%4]+(mel>3?24:12),t,q*3,.045,s.pl,s.cut)}
  if(s.beat&&sec!==3){if(b===0||b===8&&s.beat>1||b===10&&s.beat<2)kick(t);if(b===4||b===12)hiss(t,.07,1700,.16);if(b%2===0)hiss(t+(b%4?q*.12:0),.02,7000,.05)}st++}
 function tick(){if(!C)return;const s=SET[M.cur];if(!s)return;if(next<C.currentTime)next=C.currentTime+.06;while(next<C.currentTime+.45){step(s,next);next+=60/s.bpm/4}}
 async function file(){const f=M.files[M.cur-own.length];if(!f)return;if(!au){au=new Audio();au.onended=()=>{bad=0;M.pick(M.cur+1<own.length+M.files.length?M.cur+1:own.length)};au.onerror=()=>{if(!au.src||!M.on)return;if(++bad>M.files.length)return M.pick(0);if(!au.src.startsWith('data:')){const g=M.files[M.cur-own.length];if(!g)return;const r=new FileReader();r.onload=()=>{au.src=r.result;au.play().catch(()=>{})};r.readAsDataURL(new Blob([g.data],{type:g.type}))}}}
  if(au.k!==f){if(au.u)URL.revokeObjectURL(au.u);au.k=f;au.src=au.u=URL.createObjectURL(new Blob([f.data],{type:f.type}))}au.volume=M.v;au.play().catch(()=>{})}
 function apply(){clearInterval(tm);if(au)au.pause();if(!awake)return keep();init();if(M.on&&M.cur<own.length&&C){C.resume?.();out.gain.setTargetAtTime(M.v*.9,C.currentTime,.4);tick();tm=setInterval(tick,140)}else if(C)out.gain.setTargetAtTime(0,C.currentTime,.12);if(M.on&&M.cur>=own.length)file();keep()}
 M.wake=()=>{if(awake)return;awake=true;apply();M.ready.then(()=>{if(M.cur>=own.length)apply()})};
 M.toggle=()=>{M.on=!M.on;apply()};M.vol=v=>{M.v=v;apply()};M.pick=i=>{M.cur=i;M.on=true;st=0;next=0;apply()};
 document.addEventListener('visibilitychange',()=>{if(!awake)return;if(document.hidden){clearInterval(tm);C?.suspend?.();if(au)au.pause()}else if(M.on)apply()});
 M.duck=on=>{if(out&&C)out.gain.setTargetAtTime(on?M.v*.15:M.on&&awake&&M.cur<own.length?M.v*.9:0,C.currentTime,.15);if(au)au.volume=on?M.v*.15:M.v};
 return M;
})();
