// Правила игры. 1 месяц = 10 дней, 1 год = 120 дней.
const MON=10,YEAR=120,NOW=2026,R=Math.random,rnd=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[rnd(0,a.length-1)],cl=(x,a,b)=>Math.min(b,Math.max(a,x));
let S=null,uid=()=>S.n++;
const round=(x)=>{const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(Math.abs(x)||1))-2));return Math.round(x/p)*p};
function fmt(x,c='RUB',full){
 const a=Math.abs(x),s=x<0?'−':'';let t;
 if(!full&&a>=1e12)t=(a/1e12).toFixed(2).replace('.',',')+' трлн';else if(!full&&a>=1e9)t=(a/1e9).toFixed(2).replace('.',',')+' млрд';else if(!full&&a>=1e7)t=(a/1e6).toFixed(1).replace('.',',')+' млн';
 else t=(a<100&&a%1?a.toFixed(2).replace('.',','):String(Math.round(a)).replace(/\B(?=(\d{3})+(?!\d))/g,' '));
 return s+t+' '+CUR[c][0];
}
const log=(t,k='')=>{S.log.unshift([S.day,t,k]);S.log.length=Math.min(S.log.length,40)};
// ---------- деньги ----------
const curOf=k=>k==='cash'?'RUB':k[0]==='w'?k.slice(2):LAND[BANK[k.slice(2)][1]][2];
const landOf=k=>k[0]==='b'?BANK[k.slice(2)][1]:'RU';
const accName=k=>k==='cash'?'Наличные':k[0]==='w'?'Валютный счёт '+CUR[k.slice(2)][0]:BANK[k.slice(2)][0];
const rub=(x,c)=>x*S.fx[c];
const funds=c=>Object.keys(S.a).filter(k=>curOf(k)===c).reduce((s,k)=>s+S.a[k],0);
const canPay=(c,x)=>funds(c)>=x-.01||(c!=='RUB'&&(x-funds(c))*S.fx[c]*1.03<=funds('RUB'));
function take(c,x){for(const k of Object.keys(S.a).filter(k=>curOf(k)===c).sort((a,b)=>(a==='cash')-(b==='cash'))){const d=Math.min(S.a[k],x);S.a[k]-=d;x-=d}}
function pay(c,x){if(!canPay(c,x))return false;const f=funds(c);if(f>=x)take(c,x);else{take(c,f);take('RUB',(x-f)*S.fx[c]*1.03)}return true}
function earn(c,x,work){if(work!==0)S.m0+=rub(x,c);if(c==='RUB'){S.a.cash+=x;return}const k=Object.keys(S.a).find(k=>k[0]==='b'&&curOf(k)===c)||'w:'+c;S.a[k]=(S.a[k]||0)+x}
const add=x=>{S.a.cash+=x;if(S.a.cash<0){const d=-S.a.cash;S.a.cash=0;take('RUB',Math.min(d,funds('RUB')))}};
const hasBank=l=>Object.keys(S.a).some(k=>k[0]==='b'&&BANK[k.slice(2)][1]===l);
function quote(f,t,x){
 const a=curOf(f),b=curOf(t),ab=landOf(f)!==landOf(t);
 const fee=ab?Math.max(f[0]==='b'?BANK[f.slice(2)][5]:1.8,t[0]==='b'?BANK[t.slice(2)][5]:0)*(f==='b:alipay'||t==='b:alipay'?.4:1)/100:0;
 const spread=a===b?0:.008;return{fee:x*fee,out:x*(1-fee)*S.fx[a]/S.fx[b]*(1-spread),spread};
}
// ---------- навыки, люди ----------
const lvl=x=>Math.min(10,Math.floor(Math.sqrt(x/12)));
function xp(k,x){const o=S.sk[k];S.xp[k]+=x;S.sk[k]=lvl(S.xp[k]);if(S.sk[k]>o)log(SK[k]+': уровень '+S.sk[k],'up')}
const major=m=>S.dip.some(d=>d.j===m);
function meet(place,p=.14){
 const c=Object.keys(PPL).filter(k=>!S.ppl[k]&&PPL[k][2].split(' ').includes(place));
 if(c.length&&R()<p){const k=pick(c);S.ppl[k]={r:35,cd:0};log('Новое знакомство: '+PPL[k][0]+', '+PPL[k][1],'up');return PPL[k][0]}
}
// ---------- машины ----------
const PARTS={eng:['Двигатель',.16],gear:['Коробка',.12],susp:['Подвеска',.07],body:['Кузов',.09]};
const cond=c=>Object.keys(PARTS).reduce((s,k)=>s+c[k],0)/4;
function carVal(c){const m=CAR[c.m],age=Math.max(0,NOW-c.y);return round(m[1]*Math.pow(.935,age)*cl(1.12-c.km/420000,.42,1.1)*(.32+.68*cond(c)/100)+(c.tune||0)*.55)}
function genCar(m=null){
 const pool=Object.keys(CAR).filter(k=>CAR[k][5]<=(R()<.62?2:R()<.7?3:5));m=m||pick(pool);
 const M=CAR[m],y=rnd(...M[4]),age=NOW-y,km=Math.round(Math.max(400,age*rnd(9000,24000)+rnd(0,15000))),q=cl(100-age*3-km/7000+rnd(-22,20),12,98);
 const c={u:uid(),m,y,km,col:pick([0,0,1,2,3,4,5,6,7]),rim:0,tint:0,chip:0,tune:0,own:cl(1+Math.floor(age/4)+rnd(-1,1),1,6)};
 for(const k in PARTS)c[k]=Math.round(cl(q+rnd(-26,18),6,100));
 const honest=R()<.55;c.lie=honest?0:1;c.kmShow=!honest&&km>120000?Math.round(km*rnd(45,75)/100):km;
 const looks=honest?carVal(c):carVal({...c,km:c.kmShow,eng:Math.max(c.eng,75),gear:Math.max(c.gear,75),susp:Math.max(c.susp,70)});
 c.ask=round(looks*(rnd(80,112)/100));c.min=c.ask*rnd(78,93)/100;c.seen=0;c.left=rnd(3,9);return c;
}
const bossDisc=m=>CAR[m][6]&&own(CAR[m][6])>=.999?.5:1;
const slots=()=>2+S.homes.filter(h=>!h.let).reduce((s,h)=>s+HOME[h.t][7],0)-(S.homes.length?1:0)+S.box;
// ---------- вещи ----------
const goodVal=g=>round(GOODS[g.g][1]*(.22+.78*g.c/100));
function genGood(cheap){const g=rnd(0,GOODS.length-1),c=rnd(18,96),lie=R()<.35,o={u:uid(),g,c,lie,seen:0,left:rnd(2,5)};o.ask=round(GOODS[g][1]*(.22+.78*(lie?Math.max(c,80):c)/100)*rnd(cheap?45:62,cheap?65:112)/100);o.min=o.ask*rnd(70,92)/100;return o}
// ---------- жильё ----------
const homeVal=h=>round(HOME[h.t][3]*h.k*(.62+.38*h.c/100)*(1+FIT.reduce((s,f,i)=>s+(h.fit.includes(i)?f[1]*1.15:0),0))*(S.hp[HOME[h.t][1]]||1));
const homeCur=h=>LAND[HOME[h.t][1]][2];
const homeRent=h=>round(HOME[h.t][4]*h.k*(.6+.4*h.c/100)*(1+h.fit.length*.05));
function genHome(t){const fresh=R()<.3,h={u:uid(),t,k:rnd(82,122)/100,c:fresh?100:rnd(38,94),fit:[],fresh,seen:fresh?1:0};h.ask=round(homeVal(h)*(fresh?1.06:rnd(90,110)/100));h.min=h.ask*rnd(fresh?97:88,97)/100;return h}
const comfort=()=>{const h=S.home;if(!h||h.land!==S.loc)return S.loc==='RU'?0:3;if(h.own){const o=S.homes.find(x=>x.u===h.own);return HOME[o.t][5]+o.fit.reduce((s,i)=>s+FIT[i][2],0)}return HOME[h.t][5]};
// ---------- бизнес ----------
const bizCost=(t,l)=>round(BIZ[t][1]*LAND[l][7]/S.fx[LAND[l][2]]*(major('eng')?.9:1));
const bizCur=b=>LAND[b.l][2];
function bizDay(b){
 if(b.wait>0)return 0;
 const n=S.biz.filter(x=>!x.man&&!x.wait).indexOf(b),care=b.man?1:n<2?.95:.5;
 return BIZ[b.t][2]*LAND[b.l][7]*1.04*Math.pow(1.85,b.v-1)*b.d*(b.fr?.9:1)*care*(1+S.sk.lead*.03)*(major('it')?1.1:1)*(b.it?1.08:1)*(1-(b.inv||0))/S.fx[bizCur(b)]*(b.man?.9:1);
}
const bizUp=b=>round(bizCost(b.t,b.l)*.75*Math.pow(1.85,b.v-1));
const bizVal=b=>round(bizCost(b.t,b.l)*(b.wait?.7:.85)*(b.v===1?1:(Math.pow(1.85,b.v-1)-1)/.85*.75+1));
// ---------- биржа ----------
const cap=k=>S.st[k].p*STOCK[k][3]*1e9,sCur=k=>LAND[STOCK[k][1]][2],own=k=>S.sh[k]?S.sh[k].q/(STOCK[k][3]*1e9):0;
function buyCost(k,q){const T=STOCK[k][3]*1e9,f=q/T,o=own(k);return S.st[k].p*q*(1+f*.75)*(o+f>.9?1.3:1)*1.001}
function buyStock(k,q){
 const T=STOCK[k][3]*1e9;q=Math.min(Math.floor(q),Math.round(T*(1-own(k))));if(q<1)return'Введите количество';
 const c=buyCost(k,q);if(!pay(sCur(k),c))return'Не хватает '+fmt(c,sCur(k));
 const s=S.sh[k]||{q:0,avg:0};s.avg=(s.avg*s.q+c)/(s.q+q);s.q+=q;S.sh[k]=s;S.st[k].p*=1+q/T*1.5;xp('fin',2);
 const o=own(k);if(o>=.999&&!S.won[k]){S.won[k]=1;log('Вы выкупили компанию '+STOCK[k][0]+' целиком!','up')}
 return'Куплено: '+q.toLocaleString('ru')+' шт. за '+fmt(c,sCur(k));
}
function sellStock(k,q){const s=S.sh[k];if(!s)return'';q=Math.min(Math.floor(q),s.q);if(q<1)return'Введите количество';const T=STOCK[k][3]*1e9,x=S.st[k].p*q*(1-q/T*.6)*.999;earn(sCur(k),x,0);const pr=x-s.avg*q;s.q-=q;S.st[k].p*=1-q/T*.8;if(!s.q)delete S.sh[k];if(own(k)<.999)delete S.won[k];xp('fin',2);return'Продано на '+fmt(x,sCur(k))+(pr>=0?', прибыль ':', убыток ')+fmt(Math.abs(pr),sCur(k))}
// ---------- кредиты ----------
const annu=(p,r,n)=>{const m=r/1200;return m?p*m/(1-Math.pow(1+m,-n)):p/n};
const income=()=>Math.max(S.m1,S.m0,0),loanPays=()=>S.loans.reduce((s,l)=>s+rub(l.pay,l.cur),0);
function rateOf(b,kind){let r=BANK[b][3]+{cons:3,auto:0,home:-1.5,biz:2,edu:-4}[kind];r-=(S.rate-600)/120;if(major('econ'))r-=2;if(S.sk.fin>=4)r-=.5;return Math.max(1.2,+r.toFixed(1))}
function canLoan(b,kind,p,n){
 if(BANK[b][4]>S.rate)return'Нужен рейтинг от '+BANK[b][4]+', у вас '+Math.round(S.rate);
 const c=LAND[BANK[b][1]][2],x=rub(annu(p,rateOf(b,kind),n),c)+loanPays();
 if(x>income()*(kind==='home'?.8:.6))return'Мало дохода: платежи '+fmt(x)+' в месяц при доходе '+fmt(income());return true;
}
function giveLoan(b,kind,p,n,sec,name){const c=LAND[BANK[b][1]][2],r=rateOf(b,kind);S.loans.push({u:uid(),b,cur:c,left:p,r,n,pay:annu(p,r,n),miss:0,sec:sec||null,name});S.rate-=6}
function micro(p){S.loans.push({u:uid(),b:null,cur:'RUB',left:p,r:290,n:3,pay:annu(p,290,3),miss:0,name:'Микрозайм'});add(p);S.rate-=12}
function seize(l){
 if(l.sec){const[k,u]=l.sec;if(k==='car')S.cars=S.cars.filter(c=>c.u!==u);if(k==='home'){S.homes=S.homes.filter(h=>h.u!==u);if(S.home&&S.home.own===u)S.home=null}S.list=S.list.filter(x=>x.u!==u);log('Банк забрал имущество за долг: '+l.name,'bad')}
 else log('Долг «'+l.name+'» продан коллекторам','bad');S.loans=S.loans.filter(x=>x!==l);S.rate=Math.max(300,S.rate-110);
}
function bankrupt(){
 S.loans=[];S.cars=[];S.goods=[];S.homes=[];S.biz=[];S.big=[];S.sh={};S.list=[];S.dep=[];S.a={cash:9000};S.rate=320;S.home={t:'room',land:'RU'};S.loc='RU';S.debt=0;S.study=S.study&&S.study.paid?S.study:null;
 log('Банкротство. Имущество продано, но навыки, дипломы и связи остались с вами.','bad');
}
// ---------- капитал ----------
const bigVal=b=>round(BIG[b.m][2]*b.k);
function worth(){
 let w=0;for(const k in S.a)w+=rub(S.a[k],curOf(k));for(const d of S.dep)w+=rub(d.sum,d.cur);for(const c of S.cars)w+=carVal(c);for(const g of S.goods)w+=goodVal(g);
 for(const h of S.homes)w+=rub(homeVal(h),homeCur(h));for(const b of S.biz)w+=rub(bizVal(b),bizCur(b));for(const b of S.big)w+=rub(bigVal(b),'USD');for(const k in S.sh)w+=rub(S.sh[k].q*S.st[k].p,sCur(k));
 for(const l of S.loans)w-=rub(l.left,l.cur);return w-S.debt;
}
function status(){let s=S.rep/5;for(const c of S.cars)s+=CAR[c.m][3]+(c.rim?1:0);for(const h of S.homes)s+=HOME[h.t][6]+h.fit.reduce((a,i)=>a+FIT[i][3],0);for(const b of S.big)s+=BIG[b.m][3];for(const d of S.dip)s+=UNI[d.u][3]*3+(d.m?6:0);for(const k in S.won)s+=200;return Math.max(0,Math.round(s))}
// ---------- поездки ----------
function dist(a,b){const r=Math.PI/180,A=LAND[a],B=LAND[b],h=Math.sin((B[5]-A[5])*r/2)**2+Math.cos(A[5]*r)*Math.cos(B[5]*r)*Math.sin((B[6]-A[6])*r/2)**2;return Math.round(12742*Math.asin(Math.sqrt(h))/10)*10}
const ticket=(l,c)=>S.won.aira||S.won.thy?0:round((5500+dist(S.loc,l)*4.6)*(c?3.6:1));
function fly(l,how){
 const d=dist(S.loc,l);
 if(typeof how==='number'&&how>=2){const b=S.big.find(x=>x.u===how),r=BIG[b.m][5];if(r<d)return'Не хватит дальности: '+r+' из '+d+' км';const f=round(d*BIG[b.m][2]/90000);if(!pay('RUB',f))return'Не хватает на топливо: '+fmt(f);S.loc=l;S.h=Math.max(0,S.h-Math.ceil(d/800));S.e-=6}
 else{const p=ticket(l,how);if(!pay('RUB',p))return'Не хватает на билет: '+fmt(p);S.loc=l;S.h=Math.max(0,S.h-Math.ceil(3+d/800));S.e-=how?10:24}
 S.trips++;S.seen[l]=1;meet('travel',.35);return'Вы '+LAND[l][8]+'. '+LAND[l][1]+' встречает вас.';
}
// ---------- продажа своих вещей ----------
function listed(u){return S.list.find(x=>x.u===u)}
function sellObj(x,price){
 const f={car:['cars',o=>CAR[o.m][0]],good:['goods',o=>GOODS[o.g][0]],home:['homes',o=>o.name||HOME[o.t][0]],big:['big',o=>BIG[o.m][1]]}[x.k],o=S[f[0]].find(q=>q.u===x.u);S.list=S.list.filter(q=>q!==x);if(!o)return;
 const l=S.loans.find(q=>q.sec&&q.sec[1]===x.u);earn(x.cur,price,x.k==='good'||x.k==='car'?1:0);
 if(l){pay(l.cur,l.left);S.loans=S.loans.filter(q=>q!==l)}
 S[f[0]]=S[f[0]].filter(q=>q!==o);if(x.k==='home'&&S.home&&S.home.own===x.u)S.home=null;
 const cost=o.paid?rub(price,x.cur)-o.paid:0;S.deals++;S.gain+=cost;xp('trade',x.k==='good'?8:16);log('Продано: '+f[1](o)+' за '+fmt(price,x.cur)+(o.paid?(cost>=0?', прибыль ':', убыток ')+fmt(Math.abs(cost)):''),cost>=0?'up':'bad');
}
// ---------- новый день ----------
function refresh(first){
 S.mg=S.mg.filter(g=>--g.left>0);while(S.mg.length<7)S.mg.push(genGood());
 S.mc=S.mc.filter(c=>--c.left>0);while(S.mc.length<8)S.mc.push(genCar());
 if(first){S.mc[0]=genCar('priora');S.mc[1]=genCar('avensis')}
 if(first||S.day%MON===0){S.mh={};for(const t in HOME)if(t!=='room'){S.mh[t]=[genHome(t)];if(R()<.6)S.mh[t].push(genHome(t))}}
}
function market(){
 for(const c in CUR)if(c!=='RUB'){const b=CUR[c][2];S.fx[c]*=1+(R()-.5)*.012+(b-S.fx[c])/b*.01;if(R()<.012){const z=(R()<.6?1:-1)*rnd(3,9)/100;S.fx[c]*=1+z;log('Курс: '+CUR[c][1].toLowerCase()+(z>0?' резко подорожал':' резко подешевел')+' на '+Math.round(Math.abs(z)*100)+'%','news')}S.fh[c].push(S.fx[c]);if(S.fh[c].length>40)S.fh[c].shift()}
 const n=S.news;if(n){S.st[n[0]].p*=1+n[1]/100;log(n[2],'news')}
 S.news=null;if(R()<.4){const k=pick(Object.keys(STOCK)),up=R()<.54,z=rnd(3,12)*(up?1:-1);S.news=[k,z,STOCK[k][0]+': '+(up?pick(['отчёт лучше ожиданий','крупный новый контракт','удачная новинка','покупатели в восторге']):pick(['отчёт хуже ожиданий','сбой поставок','дорогой судебный спор','отзыв партии товара']))+', акции '+(up?'+':'−')+Math.abs(z)+'%']}
 for(const k in STOCK){const s=S.st[k],v=STOCK[k][5]/100,plan=S.plan[k]==='grow'?.0009:0;s.p=Math.max(STOCK[k][2]*.05,s.p*(1+(R()-.488)*2*v+plan));s.h.push(s.p);if(s.h.length>40)s.h.shift()}
}
function month(){
 S.m1=S.m0;S.m0=0;
 if(S.home&&!S.home.own){const r=HOME[S.home.t][4],c=LAND[S.home.land][2];if(pay(c,r)){S.paidRent++;S.rate+=3;log('Аренда оплачена: '+fmt(r,c));S.late=0}else{S.late++;S.rate-=40;if(S.late>1){S.home=null;S.late=0;log('Вас выселили за неуплату. Теперь хостел: 1 200 ₽ в день','bad')}else log('Не хватило на аренду! Ещё один пропуск, и вас выселят','bad')}}
 for(const l of[...S.loans]){const i=l.left*l.r/1200;if(pay(l.cur,l.pay)){l.left=l.left+i-l.pay;l.n--;l.miss=0;S.rate+=7;if(l.n<=0||l.left<1){S.loans=S.loans.filter(x=>x!==l);S.rate+=15;log('Кредит закрыт: '+l.name,'up')}}else{l.miss++;l.left+=i+l.pay*.1;S.rate-=45;if(l.miss>=3)seize(l);else log('Просрочка: '+l.name+' ('+l.miss+' из 3)','bad')}}
 S.rate=cl(S.rate,300,850);
 let up=0;for(const c of S.cars)up+=carVal(c)*.004+700;for(const h of S.homes)up+=rub(homeVal(h),homeCur(h))*.0006+1500;if(S.box)up+=S.box*4000;if(up&&!pay('RUB',up)){S.debt+=up;log('Не хватило на содержание имущества: '+fmt(up),'bad')}else if(up)log('Содержание имущества: '+fmt(up));
 for(const h of S.homes)if(h.let){const c=homeCur(h);if(h.let===1){if(R()<.08){log('Жильцы задержали оплату: '+(h.name||HOME[h.t][0]),'bad')}else{earn(c,homeRent(h));log('Аренда получена: '+fmt(homeRent(h),c),'up')}}else{const x=homeRent(h)*rnd(40,215)/100;earn(c,x);h.c=Math.max(20,h.c-rnd(0,3));log('Посуточная аренда: '+fmt(x,c),'up')}if(R()<.06){h.c=Math.max(15,h.c-rnd(6,16));log('Жильцы что-то сломали: '+(h.name||HOME[h.t][0]),'bad')}}
 for(const b of S.big){const M=BIG[b.m],u=M[2]*M[4]/100,c=b.ch?M[2]*M[6]/100*rnd(60,135)/100:0;b.k=Math.max(.35,b.k-(b.ch?.006:.003));if(c)earn('USD',c);if(!pay('USD',u)){S.debt+=rub(u,'USD');log('Не хватило на обслуживание: '+M[1],'bad')}else log(M[1]+': '+(c?'чартер +'+fmt(c,'USD')+', ':'')+'обслуживание −'+fmt(u,'USD'))}
 for(const k in S.sh){const o=own(k),c=sCur(k);if(S.day%30===0&&STOCK[k][4]){const d=S.sh[k].q*S.st[k].p*STOCK[k][4]/400*(S.plan[k]==='div'?1.7:S.plan[k]==='grow'?.4:1);earn(c,d);if(rub(d,c)>1)log('Дивиденды '+STOCK[k][0]+': '+fmt(d,c),'up')}if(o>=.999)earn(c,cap(k)*.05/12)}
 S.hp=Object.fromEntries(Object.keys(LAND).map(l=>[l,cl((S.hp[l]||1)*(1+(R()-.45)*.03),.7,1.8)]));
}
function nextDay(auto){
 S.day++;const night=S.home&&S.home.land===S.loc,c=comfort();
 S.e=cl(S.e+46+c*5,0,100);S.h=16;
 let live=night?600:S.loc==='RU'?1800:S.homes.some(h=>HOME[h.t][1]===S.loc&&!h.let)?1500:7600;
 if(S.debt>0){const d=Math.min(S.debt,funds('RUB'));take('RUB',d);S.debt-=d}
 if(!pay('RUB',live)){S.debt+=live;S.e=Math.max(10,S.e-30);if(S.debt===live)log('Денег на еду нет, вы живёте в долг','bad')}
 for(const k in S.a)if(k[0]==='b'&&S.a[k]>0)S.a[k]*=1+BANK[k.slice(2)][2]*.3/100/YEAR;
 for(const d of[...S.dep])if(--d.d<=0){const x=d.sum*(1+d.r/100*d.t/YEAR);S.dep=S.dep.filter(q=>q!==d);S.a['b:'+d.b]=(S.a['b:'+d.b]||0)+x;log('Вклад закончился: '+fmt(x,d.cur),'up')}
 for(const b of S.biz){if(b.wait>0){if(--b.wait===0)log('Открылся бизнес: '+b.name,'up');continue}b.d=cl(b.d+(R()-.49)*.12+(1-b.d)*.06,.5,1.6);earn(bizCur(b),bizDay(b));if(R()<.008){const f=bizDay(b)*rnd(3,9);if(major('law')){log(b.name+': проверка прошла без замечаний')}else if(f>0){pay(bizCur(b),Math.min(f,funds(bizCur(b))));log(b.name+': поломка или штраф, минус '+fmt(f,bizCur(b)),'bad')}}}
 for(const x of[...S.list]){const p={quick:.85,fair:.42,high:.14}[x.sp]*(x.k==='home'?.5:x.k==='big'?.35:x.k==='car'?.8:1)*(1+S.sk.trade*.06);if(R()<p)sellObj(x,round(x.ask*(x.sp==='high'?1:rnd(95,100)/100)))}
 for(const l of[...S.later])if(l[0]<=S.day){S.later=S.later.filter(q=>q!==l);if(l[1]){add(l[1]);log('Знакомый вернул долг: '+fmt(l[1]),'up')}else log('Знакомый так и не вернул долг','bad')}
 for(const k in S.ppl){const p=S.ppl[k];if(p.cd>0)p.cd--;if(S.day%4===0)p.r=Math.max(5,p.r-1)}
 if(S.study&&S.day-S.study.last>9){log('Вас отчислили за пропуски: '+UNI[S.study.u][0],'bad');S.study=null}
 market();if(S.day%MON===0)month();refresh();
 if(S.day%MON===MON-3&&S.home&&!S.home.own)log('Через 3 дня аренда: '+fmt(HOME[S.home.t][4],LAND[S.home.land][2]),'news');
 S.stat.push(Math.round(worth()));if(S.stat.length>60)S.stat.shift();
 checkGoals();return !auto&&R()<.2?pick(EV.filter(e=>e[0]==='day')):null;
}
// ---------- работа ----------
function shift(j,auto){
 const J=JOB[j];if(S.loc!=='RU')return{t:'Работа ждёт дома, в Москве'};if(J[5]&&J[5](S)!==true)return{t:J[5](S)};if(S.h<8)return{t:'На смену нужно 8 часов'};if(S.e<J[2]*.6)return{t:'Слишком устали. Поспите'};
 S.h-=8;S.e=Math.max(0,S.e-J[2]);let p=J[1]*(rnd(92,110)/100);const car=S.cars.some(c=>c.eng>25&&!listed(c.u));
 if(j==='cour')p+=car?1500+S.sk.drive*120:S.goods.some(g=>/Велос|Мопед|Мото/.test(GOODS[g.g][0]))?700:0;
 if(j==='sell')p+=S.sk.trade*130;if(j==='mech')p+=S.sk.repair*420;if(j==='taxi'){p+=S.sk.drive*260;const c=S.cars.find(c=>c.eng>25);if(c){c.km+=260;if(R()<.3)c.susp=Math.max(5,c.susp-1);p+=CAR[c.m][3]*60}}
 if(j==='real'&&R()<.16+S.sk.trade*.02){const b=rnd(28,95)*1000;p+=b;log('Сделка риелтора: комиссия '+fmt(b),'up')}
 if(j==='mana')p+=S.sk.lead*500;if(j==='dire')p+=S.sk.lead*1500;
 p=Math.round(p/50)*50;earn('RUB',p);S.shifts++;S.worked[j]=(S.worked[j]||0)+1;if(J[3])xp(J[3],7);S.job=j;const m=meet(j);checkGoals();
 return{t:J[0]+': +'+fmt(p)+(m?'. Познакомились: '+m:''),ev:!auto&&R()<.26?pick(EV.filter(e=>e[0]==='work')):null};
}
function studyDay(){
 const s=S.study;if(!s)return'';if(S.loc!=='RU')return'Учёба идёт в Москве';if(S.h<3)return'Нужно 3 часа';if(S.e<14)return'Нет сил на учёбу';
 S.h-=3;S.e-=16;s.done++;s.last=S.day;xp(s.j==='econ'?'fin':s.j==='eng'?'repair':s.j==='law'?'trade':'lead',4);meet('uni',.1);if(s.u==='elite')meet('elite',.12);
 if(s.done>=s.need){S.dip.push({u:s.u,j:s.j,m:s.m});S.study=null;log('Диплом '+(s.m?'магистра':'бакалавра')+': '+MAJOR[s.j][0]+', '+UNI[s.u][0],'up');checkGoals();return'Поздравляем, вы получили диплом!'}
 return'Занятие '+s.done+' из '+s.need;
}
// ---------- цели ----------
const GOALS=[['Отработать первую смену',s=>s.shifts>0,500],['Продать первую вещь с рук',s=>s.deals>0,1000],['Заплатить за жильё',s=>s.paidRent>0,1500],['Пройти любой курс',s=>s.courses.length>0,2000],['Накопить 100 000 ₽',s=>funds('RUB')>=1e5,3000],['Купить первую машину',s=>s.cars.length>0,5000],['Заработать на продажах 200 000 ₽',s=>s.gain>=2e5,8000],['Получить диплом',s=>s.dip.length>0,20000],['Открыть первый бизнес',s=>s.biz.length>0,30000],['Купить своё жильё',s=>s.homes.length>0,50000],['Капитал 10 миллионов',s=>worth()>=1e7,100000],['Слетать в другую страну',s=>s.trips>0,20000],['Недвижимость в 3 странах',s=>new Set(s.homes.map(h=>HOME[h.t][1])).size>=3,500000],['Капитал 1 миллиард',s=>worth()>=1e9,5e6],['Своя авиация или яхта',s=>s.big.length>0,1e6],['Выкупить компанию целиком',s=>Object.keys(s.won).length>0,1e8]];
function checkGoals(){GOALS.forEach((g,i)=>{if(!S.goals.includes(i)&&g[1](S)){S.goals.push(i);add(g[2]);log('Цель выполнена: '+g[0]+'. Награда '+fmt(g[2]),'up')}})}
// ---------- старт ----------
function fresh(){
 S={v:1,n:1,day:1,h:16,e:100,a:{cash:12000,'b:sber':0},fx:{},fh:{},st:{},sh:{},won:{},plan:{},news:null,sk:{trade:0,repair:0,drive:0,fin:0,lead:0},xp:{trade:0,repair:0,drive:0,fin:0,lead:0},lic:false,dip:[],study:null,courses:[],course:null,ppl:{},rep:10,rate:520,home:{t:'room',land:'RU'},late:0,loc:'RU',seen:{RU:1},cars:[],goods:[],homes:[],biz:[],big:[],box:0,list:[],loans:[],dep:[],debt:0,mg:[],mc:[],mh:{},hp:{},log:[],goals:[],stat:[],later:[],shifts:0,deals:0,gain:0,paidRent:0,trips:0,worked:{},job:'load',m0:0,m1:0,at:0};
 for(const c in CUR){S.fx[c]=CUR[c][2];S.fh[c]=[CUR[c][2]]}for(const k in STOCK)S.st[k]={p:STOCK[k][2],h:[STOCK[k][2]]};
 for(let i=0;i<25;i++)market();S.log=[];refresh(true);log('Вы сняли комнату. В кармане 12 000 ₽, через 9 дней платить 15 000 ₽ за жильё.','news');
}
