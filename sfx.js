// Звуки: мотор под каждую машину, двери, запуск, проезд
const ENGS=`1:vaz2107 vaz2109 priora nexia matiz niva volga logan
2:focus astra golf corolla solaris avensis prius accord mazda6 octavia sportage camry forester rio polo passat tiguan rav4 tucson qashqai civic fit cobalt jolion tiggo coolray
3:monjaro xc90 rx
4:patriot hilux sprinter armvan lc200 lc300 vclass
5:a6 eclass bmw5 supra sclass e38 i8 gtr x7
6:p911 gt3rs
7:mustang challenger c8 escalade suburb navig mst67 armsuv chaika
8:m5 rs6 amggt g63 bentley urus cayenne panamera m8 x6m bentayga flying maybs maygls dbx vantage rover
9:f296 f8 sf90 m720 m765 p1 p918 mc20 lc500 sls jesko amgone
10:huracan r8
11:dbs puro laf sp3 revuelto svj valkyrie huayra
12:cullinan phantom ghost w140 limo
13:chiron divo
14:ebike model3 zeekr taycan nevera spectre plaid cyber u9
15:gullwing etype gto250
16:cbr yr1 ducati
17:harley gs1250 escort`,ENG={};
ENGS.split('\n').forEach(s=>{const[n,k]=s.split(':');k.split(' ').forEach(m=>ENG[m]=+n)});
for(const k in RARE)ENG['r_'+k]=ENG[RARE[k][4].replace(/_k\d$/,'')];
const Sfx=(()=>{
 let C,out,cur=[],tok=0;const buf={},M={v:.9,run:''};try{const v=localStorage.getItem('sfx');if(v!=null)M.v=+v}catch(e){}
 const init=()=>{if(!C){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;C=new A();out=C.createGain();out.connect(C.destination)}out.gain.value=M.v;if(C.state!=='running')C.resume?.()};
 const raw={},data=n=>raw[n]??=fetch('snd/'+String(n).padStart(3,'0')+'.mp3').then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).catch(e=>{delete raw[n];throw e});
 const load=n=>buf[n]??=data(n).then(a=>new Promise((r,e)=>C.decodeAudioData(a.slice(0),r,e))).catch(e=>{delete buf[n];throw e});
 M.pre=(...n)=>{if(M.v)n.forEach(x=>data(x).catch(()=>{}))};
 M.stop=()=>{if(!cur.length&&!M.run)return;tok++;M.run='';for(const[s,g]of cur)try{g.gain.setTargetAtTime(0,C.currentTime,.06);s.stop(C.currentTime+.3)}catch(e){}cur=[];Music.duck(0)};
 // rate меняет высоту, поэтому у двух машин с одним типом мотора голос разный
 M.play=async(n,rate=1,vol=1,loop=false,keep=false)=>{if(!M.v)return;init();if(!C)return;if(!keep)M.stop();const t=tok;let b;try{b=await load(n)}catch(e){return}if(t!==tok)return;const s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.playbackRate.value=rate;s.loop=loop;g.gain.value=vol;s.connect(g);g.connect(out);const it=[s,g];cur.push(it);Music.duck(1);M.last={n,rate,at:Date.now()};s.onended=()=>{cur=cur.filter(x=>x!==it);if(!cur.length)Music.duck(0)};s.start();return b.duration/rate};
 M.vol=v=>{M.v=v;if(out)out.gain.value=v;try{localStorage.setItem('sfx',v)}catch(e){}if(!v){M.stop();M.amb(0)}};
 // короткие звуки действий живут отдельно от моторов; фон экрана играет тихо и по кругу
 let bg=null,bgN=0;const one=async(n,vol,dur,loop)=>{if(!M.v)return;init();if(!C)return;let b;try{b=await load(n)}catch(e){return}const s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.loop=!!loop;g.gain.value=vol;s.connect(g);g.connect(out);s.start();if(dur&&dur<b.duration){g.gain.setValueAtTime(vol,C.currentTime+dur-.5);g.gain.linearRampToValueAtTime(0,C.currentTime+dur);s.stop(C.currentTime+dur+.05)}return[s,g]};
 M.fx=(n,vol=.8,dur=0)=>{M.lf={n,at:Date.now()};return one(n,vol,dur)};
 const fade=x=>{if(x)try{x[1].gain.setTargetAtTime(0,C.currentTime,.15);x[0].stop(C.currentTime+.8)}catch(e){}};
 M.amb=async n=>{if(n===bgN)return;bgN=n;fade(bg);bg=null;if(!n||!M.v)return;const x=await one(n,.32,0,1);if(bgN!==n)fade(x);else bg=x};
 M.bg=()=>bgN;
 M.tone=m=>{let h=7;for(const c of m)h=(h*31+c.charCodeAt(0))%997;return .93+h/997*.15};
 M.start=async m=>{const e=ENG[m]||2,r=M.tone(m);if(e===14)return M.play(23,1,1);const q=M.play(18,r);if(M.v)M.run=m;const t=tok,d=await q;if(!d){if(t===tok)M.run='';return}setTimeout(()=>{if(t===tok&&M.run===m)M.play(20,r*({7:.8,8:.86,12:.8,13:.72,4:.82,11:1.1,9:1.1,10:1.1,16:1.35,17:.7}[e]||1),e===12?.35:.6,true,true)},Math.max(300,d*1000-1500))};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){M.stop();M.amb(0)}});
 return M;
})();

// ---------- какой звук у какого действия ----------
const FUNS={cant:73,fast:73,street:73,local:48,sushi:48,steak:48,rest:48,wine:48,beachd:48,cine:51,theat:51,fish:54,lights:45,safari:54,park:50,gym:53,run:53,surf:44,beach:44,sea:44,dive:44,bar:47,whis:47,hook:47,roof:47,jazz:47,bill:47,kara:49,conc:49,fest:49,club:46,under:46,vip:46,party:56,yparty:56,spa:52,mass:52,medi:52,race:26+0,kart:24,ski:55,foot:50,box:50,bowl:50,golf:54,muse:40,ball:45,show:49,cruise:37,orbit:116,spwalk:117,sphotel:117};FUNS.race=24;
const BIGS={676:[83,5],653:83,900:85,943:85,1099:85,648:85,72:90,331:90,332:90,27:82,749:77,326:88,327:88,328:88,783:103,785:103,535:103,776:103,536:72,525:96,526:96,527:96,531:96,532:96,533:49,534:115,775:115,763:76,260:115,473:118,475:120,476:117,656:86,650:84,742:71,1295:115,1297:49,1308:21,1338:22,243:114,252:116,788:116,791:120,792:118,793:117,794:117,69:72,1102:70,765:74,764:74,251:96,768:43,1060:75};
const EVS={68:85,648:85,66:26,67:41,647:42,771:84,772:41,773:103,774:45,1084:109,1090:76,899:98,888:95,653:83,640:87,667:48,941:86,71:83,229:95,651:95,706:95,646:86,51:86,46:86,696:72,699:80,700:86,707:86,649:76,638:76,65:67,228:49,222:87,533:49,1333:23,1101:76,55:66,50:86};
const PETS=n=>/кот/i.test(n)?93:/доберман|корги|хаски/i.test(n)?92:/лошадь|скакун/i.test(n)?94:0;
const NOPE=/^(Не |Нет|Нужн|Мало|Больше|Столько|Сначала|Введите|Отказ|Поздно|В казне|Банки|Недавно|Раз в|Все места|Мотор не|Обиделась|Таких|Сейчас|Следующая|На складе м|Здесь закон|На рынке)/;
const ambOf=(sh,S)=>{if(!sh)return 0;const k=sh[0];if(k==='casino'||k==='bet')return 58;if(k==='study')return 81;if(k==='hub'){const h=S.hub.find(x=>x.u==sh[1]);return h?{air:38,sea:36,tun:75}[h.t]:0}if(k==='cof'){const c=S.co.find(x=>x.u==sh[1]);return c?['soft','fin','retail'].includes(c.i)?80:75:0}if(k==='warres')return 99;return 0};
const sq=(...L)=>L.forEach(([n,v,d,w])=>w?setTimeout(()=>Sfx.fx(n,v,d),w):Sfx.fx(n,v,d));
const big1Snd=b=>{let n=BIGS[b[2]];if(b[0]==='Вы женаты!')n=88;if(n)Array.isArray(n)?Sfx.fx(n[0],.8,n[1]):Sfx.fx(n,.8,7)};
const evSnd=p=>Sfx.fx(EVS[p]||95,.8,5);
function actSnd(n,a,t,S,F){
 if(typeof t==='string'&&NOPE.test(t))return n.startsWith('car')?0:Sfx.fx(70,.6);
 const fx=(k,d,v=.8)=>Sfx.fx(k,v,d),lx=i=>PETS(LUX[i][0])||66;
 if(n==='bet'){const r=F.res;if(!r)return;const k={rul:59,slot:60,poker:63,race:65,sport:50}[r.g];fx(k,3.5);if(r.g==='poker')sq([64,.7,2,300]);return sq([r.win>0?61:62,.8,4,r.g==='poker'?1500:2300])}
 if(n==='fun')return fx(FUNS[a[0]]||56,7);
 if(n==='buyLux')return fx(lx(+a[0]),4);
 if(n==='buyBig')return({plane:()=>fx(BIG[a[0]][2]<3e6?30:31,6),heli:()=>fx(34,5),yacht:()=>fx(BIG[a[0]][2]<2e6?35:37,5),space:()=>fx(116,9),fut:()=>fx(119,5),moto:()=>fx(66)}[BIG[a[0]][0]])();
 if(n==='tune')return fx({col:28,matte:28,disc:29}[a[1]]||27,4);
 if(n==='buyS')return fx(S.st[a[0]].h.at(-1)>=S.st[a[0]].h[0]?71:72,3);
 if(n==='abuy'||n==='alv')return fx({inf:114,arm:100,art:104,air:106,heli:S.gov.arm.heli.v>2?108:107,navy:S.gov.arm.navy.v>4?111:110,robo:112}[a[0]],6);
 if(n==='amod')return fx(a[0]==='art'&&+a[1]===2?113:a[0]==='arm'?101:a[0]==='inf'?98:27,3);
 if(n==='adrill')return fx(97,5);if(n==='swar'&&F.war&&!F.cfm)return sq([99,.8,5],[105,.7,4,800],[F.war.win?115:103,.9,6,3200]);
 if(n==='hnew')return fx(78,5);if(n==='hbuy')return fx(S.hub.find(h=>h.u==a[0])?.t==='sea'?37:31,5);if(n==='ordo')return sq([27,.7,2],[28,.7,2,900],[F.ord.ok?96:62,.8,2,2200]);
 if(n==='card')return +a[1]?fx(66):fx(90,3);if(n==='secn')return fx(+a[1]>0?114:86,4);
 const M={work:67,career:69,sleep:79,week:79,study:[81,5],lesson:[81,5],course:76,enroll:76,apply:[86,2],quit:87,rehab:[83,5],sellLux:68,life:87,hang:[47,5],call:95,callall:95,ask:95,date:[48,6],gift:91,marry:88,divorce:90,leave:90,start:89,seeG:87,seeC:21,seeH:87,buyG:66,buyC:67,buyN:68,fixG:27,fixC:27,box:74,ship:37,list:95,pawn:68,buyH:87,rentH:87,moveout:87,use:87,fixH:74,fit:74,eq:74,buyB:78,moreB:78,upB:[74,3],manB:76,sellB:68,char:76,report:95,openB:76,cashin:68,move:69,collect:69,dep:76,undep:68,fxb:68,fxs:68,loan:76,micro:67,payoff:76,sellS:68,broke:62,cogo:78,cob:[75,3],coup:[75,3],coall2:[75,3],mogo:78,coin2:69,cout:69,coipo:77,cosell:77,cobuy:77,coback:76,coall:68,cxb:67,cxs:67,cxc:69,coldb:66,memeb:64,memes:67,tokgo:78,tokad:95,toks:67,place:78,rig:75,rigsell:68,secp:69,secx:86,gbuy:21,gsell:68,gback:87,ggive:87,bbuy:87,bsell:68,hgive:87,hback:87,sth:76,stp:69,stx:86,party:56,best:91,give:91,adb:95,adT:95,scip:[96,3],isl:44,gfound:115,gin:69,gout:68,gup:[74,3],gauto:[74,3],gtax:76,glaw:76,semb:76,sinv:69,suni:76,sann:115,sspy:108,scalm:91,sfree:114,spgo:[116,10],rbuy:69,rsell:68,ext:[75,3],extall:[75,3],dev:[74,3],devall:[74,4],mega:[74,5],mil:[100,4],smeet:76,sdeal:76,sres:37,hsell:68,hup:[75,3],hlv:[74,4],hman:76,hdel:68,brand:27,rord:76}[n];
 if(M)Array.isArray(M)?fx(M[0],M[1]):fx(M,5)}
