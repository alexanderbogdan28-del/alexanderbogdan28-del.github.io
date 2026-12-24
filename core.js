// Правила игры, версия 2. 1 месяц = 10 дней, 1 год = 120 дней. Базовые цены в рублях, платежи в валюте страны.
const MON=10,YEAR=120,NOW=2026,R=Math.random,rnd=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[rnd(0,a.length-1)],cl=(x,a,b)=>Math.min(b,Math.max(a,x));
let S=null,uid=()=>S.n++;
const round=x=>{const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(Math.abs(x)||1))-2));return Math.round(x/p)*p};
function fmt(x,c='RUB'){
 const a=Math.abs(x),s=x<0&&Math.round(a)?'−':'',d=(v,n)=>v.toFixed(n).replace('.',',');
 return s+(a>=1e15?d(a/1e15,2)+' квдрлн':a>=1e12?d(a/1e12,2)+' трлн':a>=1e9?d(a/1e9,2)+' млрд':a>=1e7?d(a/1e6,1)+' млн':a<100&&a%1?d(a,2):String(Math.round(a)).replace(/\B(?=(\d{3})+(?!\d))/g,' '))+' '+CUR[c][0];
}
const num=x=>String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
// ---------- страны и деньги ----------
const cu=l=>LAND[l][2],here=()=>S.loc,loc=(r,l=S.loc)=>r/S.fx[cu(l)],toR=(x,l=S.loc)=>x*S.fx[cu(l)];
const P=(r,l=S.loc)=>fmt(round(loc(r,l)),cu(l)); // цена в рублях, показанная в местной валюте
const landOf=k=>k[0]==='b'?BANK[k.slice(2)][1]:k.slice(2,4);
const curOf=k=>k[0]==='w'?k.slice(5):cu(landOf(k));
const accs=l=>Object.keys(S.a).filter(k=>k[0]!=='w'&&landOf(k)===l);
const banksOf=l=>BNKS.filter(b=>BANK[b][1]===l),openB=l=>banksOf(l).filter(b=>S.a['b:'+b]!=null);
const funds=(l=S.loc)=>accs(l).reduce((s,k)=>s+S.a[k],0);
const cash=(l=S.loc)=>S.a['c:'+l]||0;
const canPay=(x,l=S.loc)=>funds(l)>=x-.01,canR=(r,l=S.loc)=>canPay(round(loc(r,l)),l);
function pay(x,l=S.loc){if(!canPay(x,l))return false;for(const k of accs(l).sort((a,b)=>(a[0]==='b')-(b[0]==='b'))){const d=Math.min(S.a[k],x);S.a[k]-=d;x-=d}return true}
const payR=(r,l=S.loc)=>pay(round(loc(r,l)),l);
function earn(x,l=S.loc,work=1){if(!(x>0))return;if(work)S.inc[l]=(S.inc[l]||0)+toR(x,l);const b=openB(l)[0],k=work===2||!b?'c:'+l:'b:'+b;S.a[k]=(S.a[k]||0)+x}
const gain=(r,l=S.loc)=>earn(round(loc(r,l)),l,2);
const lose=(r,l=S.loc)=>{const x=Math.min(loc(r,l),funds(l));pay(x,l);return toR(x,l)};
const scale=()=>Math.max(1,Math.pow(toR(funds())/150000,.75)),M$=r=>round(r*scale());
const log=(t,k='',l=null)=>{if(l&&l!==S.loc){(S.news[l]??=[]).unshift([S.day,t,k]);S.news[l].length=Math.min(S.news[l].length,12);return}S.log.unshift([S.day,t,k]);S.log.length=Math.min(S.log.length,50)};
const fuel=(d,m)=>round(d*BIG[m][2]/90000*(hasS('pilo')?.75:1)),abroad=(a,b)=>a===b?0:Math.max(.3,1.6)/100;
const feeOf=(a,b,bank)=>a===b?0:Math.max(.8,bank?BANK[bank][5]:1.8)*(bank==='alipay'?.4:1)/100;
function send(from,bank,x){ // из страны from (все счета вместе) в банк
 const to=BANK[bank][1],f=feeOf(from,to,bank),out=x*(1-f)*S.fx[cu(from)]/S.fx[cu(to)]*(cu(from)===cu(to)?1:.995);
 if(from===to){let r=x;for(const k of accs(from).filter(k=>k!=='b:'+bank)){const d=Math.min(S.a[k],r);S.a[k]-=d;r-=d}S.a['b:'+bank]=(S.a['b:'+bank]||0)+x-r;return x-r}
 if(!pay(x,from))return 0;S.a['b:'+bank]=(S.a['b:'+bank]||0)+out;return out;
}
// ---------- навыки, люди ----------
const lvl=x=>Math.min(10,Math.floor(Math.sqrt(x/12)));
function xp(k,x){const o=S.sk[k];S.xp[k]+=x;S.sk[k]=lvl(S.xp[k]);if(S.sk[k]>o)log(SK[k]+': уровень '+S.sk[k],'up')}
const major=m=>S.dip.some(d=>d.j===m);
function meet(place,p=.14){const c=Object.keys(PPL).filter(k=>!S.ppl[k]&&PPL[k][2].split(' ').includes(place));if(c.length&&R()<p){const k=pick(c);S.ppl[k]={r:35,cd:0,last:S.day};log('Новое знакомство: '+PPL[k][0]+', '+PPL[k][1],'up');return PPL[k][0]}}
const mood=x=>S.m=cl(S.m+x,Math.min(S.m,moodLow()),100),health=x=>S.hl=cl(S.hl+x,0,100);
const wives=()=>Object.keys(S.lov).filter(k=>S.lov[k].st==='wife'),lovers=()=>Object.keys(S.lov).filter(k=>S.lov[k].st==='date'),perk=p=>wives().some(k=>LOVE[k][5]===p&&S.lov[k].r>40);
// ---------- машины ----------
const PARTS={eng:['Двигатель',.16],gear:['Коробка',.12],susp:['Подвеска',.07],body:['Кузов',.09]};
const cond=c=>Object.keys(PARTS).reduce((s,k)=>s+c[k],0)/4;
function carVal(c){const m=CAR[c.m],age=Math.max(0,NOW-c.y);return round(Math.max(m[1]*.08*(.4+.6*cond(c)/100),m[1]*Math.pow(CLASSIC.includes(c.m)?1:age>20&&m[5]>3?.985:.935,age)*cl(1.12-c.km/420000,.42,1.1)*(.3+.7*cond(c)/100))+(c.tune||0)*.5)}
function genCar(m=null){
 const r=R(),t=r<.5?1:r<.75?2:r<.9?3:r<.97?4:5;m=m||pick(Object.keys(CAR).filter(k=>CAR[k][5]===t));
 const M=CAR[m],y=rnd(...M[4]),age=NOW-y,km=Math.round(Math.max(400,age*rnd(8000,21000)+rnd(0,15000))),q=cl(100-age*2.6-km/8000+rnd(-22,20),12,98);
 const c={u:uid(),m,y,km,col:pick([0,0,1,2,3,4,5,6,7]),disc:-1,tint:0,chip:0,kit:0,matte:0,tune:0,own:cl(1+Math.floor(age/4)+rnd(-1,1),1,7)};
 for(const k in PARTS)c[k]=Math.round(cl(q+rnd(-26,18),6,100));
 const honest=R()<.5;c.kmShow=!honest&&km>120000?Math.round(km*rnd(45,75)/100):km;
 const looks=honest?carVal(c):carVal({...c,km:c.kmShow,eng:Math.max(c.eng,75),gear:Math.max(c.gear,75),susp:Math.max(c.susp,70)});
 c.ask=round(looks*(rnd(86,116)/100));c.min=c.ask*rnd(82,95)/100;c.seen=0;c.left=rnd(3,9);return c;
}
const newPrice=m=>CAR[m][1]*(CAR[m][6]&&S.won[CAR[m][6]]?.5:1);
const slots=l=>2+S.homes.filter(h=>!h.let&&HOME[h.t][1]===l).reduce((s,h)=>s+HOME[h.t][7]+((h.eq||[]).includes(7)?4:0),0)+(S.box[l]||0),carsIn=l=>S.cars.filter(c=>c.l===l);
const goodVal=g=>round(GOODS[g.g][1]*(.22+.78*g.c/100));
function genGood(cheap){const g=rnd(0,GOODS.length-1),c=rnd(18,96),lie=R()<.4,o={u:uid(),g,c,lie,seen:0,left:rnd(2,5)};o.ask=round(GOODS[g][1]*(.22+.78*(lie?Math.max(c,80):c)/100)*rnd(cheap?55:74,cheap?72:116)/100);o.min=o.ask*rnd(78,94)/100;return o}
// ---------- жильё ----------
const homeVal=h=>round(HOME[h.t][3]*h.k*(.62+.38*h.c/100)*(1+FIT.reduce((s,f,i)=>s+(h.fit.includes(i)?f[1]*1.1:0),0)+(h.eq||[]).reduce((s,i)=>s+EQ[i][1]*.95,0))*(S.hp[HOME[h.t][1]]||1));
const homeRent=h=>round(HOME[h.t][4]*h.k*(.6+.4*h.c/100)*(1+h.fit.length*.05+(h.eq||[]).length*.035)*(perk('home')?1.08:1)*(hasS('gard')?1.06:1));
function genHome(t){const fresh=R()<.3,h={u:uid(),t,k:rnd(82,122)/100,c:fresh?100:rnd(38,94),fit:[],fresh,seen:fresh?1:0};h.ask=round(homeVal(h)*(fresh?1.06:rnd(92,112)/100));h.min=h.ask*rnd(fresh?97:90,97)/100;return h}
const living=()=>{const h=S.home[S.loc];if(!h)return null;return h.own?S.homes.find(x=>x.u===h.own):h};
const comfort=()=>{const h=living();return h?HOME[h.t][5]+(h.fit||[]).reduce((s,i)=>s+FIT[i][2],0)+(h.eq||[]).reduce((s,i)=>s+EQ[i][2]*.6,0)+(hasS('butl')?1.5:0):S.life>2?6:S.life>1?3:0};
// ---------- бизнес ----------
const bizCost=(t,l)=>round(BIZ[t][1]*LAND[l][7]/S.fx[cu(l)]*(major('eng')?.9:1));
const bq=b=>Math.pow(b.q||1,.92); // сколько точек, с небольшой скидкой за тесноту
function bizBase(b){const all=S.biz.filter(x=>x.l===b.l&&!x.wait).indexOf(b);return BIZ[b.t][2]*LAND[b.l][7]*Math.pow(1.5,b.v-1)*bq(b)/(1+.08*Math.max(0,all))*(major('it')?1.1:1)*(b.it?1.08:1)*(perk('biz')?1.07:1)*(1-(b.inv||0))/S.fx[cu(b.l)]}
const bizDay=b=>b.wait>0?0:bizBase(b)*(b.d-.7)/.3*(b.man&&b.d>.7?.9:1);
const mine=b=>hasS('mana')||b.l===S.loc&&S.biz.filter(x=>x.l===S.loc&&!x.man&&!x.wait).indexOf(b)<3;
const bizGoal=b=>b.man?.9+b.mq*.08:mine(b)?.98+S.sk.lead*.012:.6;
const bizUp=b=>round(bizCost(b.t,b.l)*.75*Math.pow(1.85,b.v-1)*bq(b)),bizOne=b=>round(bizCost(b.t,b.l)*(b.v===1?1:(Math.pow(1.85,b.v-1)-1)/.85*.75+1));
// одинаковые точки в одной стране живут в одной карточке
function bizMerge(){const o=[];for(const b of S.biz){const a=o.find(x=>x.l===b.l&&x.t===b.t);if(!a){b.q??=1;o.push(b);continue}(a.mr??=[a.v]).push(b.v);a.sum=(a.sum??Math.pow(1.5,a.v-1)*bq(a))+Math.pow(1.5,b.v-1);a.q+=b.q||1;a.wait=a.wait&&b.wait;a.man=a.man||b.man;a.mq=Math.max(a.mq,b.mq);a.debt=(a.debt||0)+(b.debt||0);a.d=Math.max(a.d,b.d)}for(const a of o)if(a.mr){a.v=Math.round(a.mr.reduce((x,y)=>x+y,0)/a.mr.length);while(Math.pow(1.5,a.v-1)*bq(a)<a.sum&&a.v<12)a.v++;delete a.mr;delete a.sum}S.biz=o}
const bizVal=b=>round(bizCost(b.t,b.l)*(b.wait?.7:.8)*(b.v===1?1:(Math.pow(1.85,b.v-1)-1)/.85*.75+1)*bq(b)*cl(b.d,.35,1.15))-(b.debt||0);
// ---------- биржа ----------
const T=k=>STOCK[k][3]*1e9,cap=k=>S.st[k].p*T(k),sL=k=>STOCK[k][1],own=k=>S.sh[k]?S.sh[k].q/T(k):0;
const buyCost=(k,q)=>{const f=q/T(k);return S.st[k].p*q*(1+.4*Math.sqrt(f))*(own(k)+f>.9?1.25:1)*1.003},sellGet=(k,q)=>S.st[k].p*q*(1-.4*Math.sqrt(q/T(k)))*.997;
function buyStock(k,q){
 q=Math.min(Math.floor(q),Math.round(T(k)*(1-own(k))));if(q<1)return'Введите количество';const c=buyCost(k,q);if(!pay(c,sL(k)))return'Не хватает '+fmt(c-funds(sL(k)),cu(sL(k)));
 const s=S.sh[k]||{q:0,avg:0};s.avg=(s.avg*s.q+c)/(s.q+q);s.q+=q;S.sh[k]=s;S.st[k].p*=1+.25*Math.sqrt(q/T(k))*.6;xp('fin',2);
 if(own(k)>=.999&&!S.won[k]){S.won[k]=1;log('Компания '+STOCK[k][0]+' теперь полностью ваша!','up')}return'Куплено за '+fmt(c,cu(sL(k)));
}
function sellStock(k,q){const s=S.sh[k];if(!s)return'Акций нет';q=Math.min(Math.floor(q),s.q);if(q<1)return'Введите количество';const x=sellGet(k,q),pr=x-s.avg*q;earn(x,sL(k),0);if(pr>0)S.inc[sL(k)]=(S.inc[sL(k)]||0)+toR(pr,sL(k))*.5;s.q-=q;S.st[k].p*=1-.2*Math.sqrt(q/T(k));if(!s.q)delete S.sh[k];if(own(k)<.999)delete S.won[k];xp('fin',2);return(pr>=0?'Прибыль ':'Убыток ')+fmt(Math.abs(pr),cu(sL(k)))}
// ---------- кредиты ----------
const annu=(p,r,n)=>{const m=r/1200;return m?p*m/(1-Math.pow(1+m,-n)):p/n};
const income=(l=S.loc)=>Math.max(S.inc1[l]||0,S.inc[l]||0),loanPays=(l=S.loc)=>S.loans.filter(x=>x.l===l).reduce((s,x)=>s+toR(x.pay,l),0);
function rateOf(b,kind){let r=BANK[b][3]+{cons:3,auto:0,home:-1.5,biz:2,edu:-4}[kind];r-=(S.rate-600)/120;if(major('econ'))r-=2;if(S.sk.fin>=4)r-=.5;return Math.max(1.2,+r.toFixed(1))}
function canLoan(b,kind,p,n){
 if(BANK[b][4]>S.rate)return'Нужен рейтинг от '+BANK[b][4]+', у вас '+Math.round(S.rate);const l=BANK[b][1],x=toR(annu(p,rateOf(b,kind),n),l)+loanPays(l);
 return x>income(l)*(kind==='home'?.75:.55)?'Мало дохода: платёж '+P(x,l)+' в месяц при доходе '+P(income(l),l):true}
function giveLoan(b,kind,p,n,sec,name){const l=BANK[b][1],r=rateOf(b,kind);S.loans.push({u:uid(),b,l,left:p,r,n,pay:annu(p,r,n),miss:0,sec:sec||null,name});S.rate-=6}
function micro(r){const p=round(loc(r));S.loans.push({u:uid(),b:null,l:S.loc,left:p,r:290,n:3,pay:annu(p,290,3),miss:0,name:'Микрозайм'});earn(p,S.loc,0);S.rate-=12}
function dropHome(u){S.homes=S.homes.filter(h=>h.u!==u);for(const l in S.home)if(S.home[l].own===u)delete S.home[l]}
function seize(l){
 if(l.sec){const[k,u]=l.sec;if(k==='car')S.cars=S.cars.filter(c=>c.u!==u);if(k==='home')dropHome(u);S.list=S.list.filter(x=>x.u!==u);log('Банк забрал имущество за долг: '+l.name,'bad',l.l)}
 else{const c=carsIn(l.l).sort((a,b)=>carVal(b)-carVal(a))[0];if(c){S.cars=S.cars.filter(x=>x!==c);log('Коллекторы забрали '+CAR[c.m][0]+' за долг: '+l.name,'bad',l.l)}else{S.debt+=toR(l.left,l.l)*.6;log('Долг «'+l.name+'» продан коллекторам','bad',l.l)}}
 S.loans=S.loans.filter(x=>x!==l);S.rate=Math.max(300,S.rate-110);mood(-15);
}
function bankrupt(){Object.assign(S,{loans:[],cars:[],goods:[],homes:[],biz:[],big:[],lux:[],sh:{},won:{},list:[],dep:[],a:{'c:RU':9000},rate:320,home:{RU:{t:'room'}},late:{},loc:'RU',debt:0,life:0,f:{},news:{},co:[],cw:{},meme:null,tok:null,mines:[],hub:[],cold:0,seed:0,sec:null,staff:{}});mood(-25);log('Банкротство. Имущество ушло, но навыки, дипломы и связи остались с вами.','bad')}
// ---------- капитал ----------
const bigVal=b=>round(BIG[b.m][2]*b.k*S.fx.USD),luxVal=x=>round(LUX[x.i][1]*x.k);
function worth(l=S.loc,all=1){ // рубли, только эта страна
 let w=toR(funds(l),l);for(const k in S.a)if(k[0]==='w'&&landOf(k)===l)w+=S.a[k]*S.fx[curOf(k)];for(const d of S.dep)if(BANK[d.b][1]===l)w+=toR(d.sum,l);
 for(const c of carsIn(l))w+=carVal(c);for(const g of S.goods)if(g.l===l)w+=goodVal(g);for(const h of S.homes)if(HOME[h.t][1]===l)w+=toR(homeVal(h),l);
 for(const b of S.biz)if(b.l===l)w+=toR(bizVal(b),l);for(const b of S.big)if(b.l===l)w+=bigVal(b);for(const k in S.sh)if(sL(k)===l)w+=toR(S.sh[k].q*S.st[k].p,l);
 for(const c of S.co)if(c.l===l)w+=c.st?c.bal:coPrice(c)*c.own;for(const m of S.mines)if(m.l===l)w+=m.n*RIG*.4+PLACE[m.t][1]*.6;
 for(const h of S.hub)if(h.l===l)w+=hubVal(h);for(const x of S.loans)if(x.l===l)w-=toR(x.left,l);if(l===S.loc){w+=secInv();for(const x of S.lux)w+=luxVal(x)*LUX[x.i][4];w-=S.debt}return w;
}
const total=()=>Object.keys(LAND).reduce((s,l)=>s+worth(l),0)+cryptoR();
const has=l=>funds(l)>0||S.biz.some(b=>b.l===l)||S.homes.some(h=>HOME[h.t][1]===l)||carsIn(l).length||S.big.some(b=>b.l===l)||S.co.some(c=>c.l===l)||S.hub.some(h=>h.l===l)||Object.keys(S.sh).some(k=>sL(k)===l)||S.loans.some(x=>x.l===l);
const snap=(l,e=1)=>S.f[l]={day:S.day,funds:funds(l)*e,worth:worth(l)*e};
function status(){let s=S.rep/5+LIFE[S.life][4];for(const c of S.cars)s+=CAR[c.m][3]+KIT[c.kit][2]+(c.disc>=0?1:0)+(c.br?10:0);for(const h of S.homes)s+=HOME[h.t][6]+h.fit.reduce((a,i)=>a+FIT[i][3],0)+(h.eq||[]).reduce((a,i)=>a+EQ[i][3],0);for(const b of S.big)s+=BIG[b.m][3];for(const x of S.lux)s+=LUX[x.i][2];for(const d of S.dip)s+=UNI[d.u][3]*3+(d.m?6:0);for(const k in S.won)s+=200;if(S.job)s+=S.job.s*4;if(perk('st'))s+=12;if(hasS('styl'))s+=18;s+=secSt();for(const c of S.co)if(!c.st)s+=Math.min(60,Math.max(0,Math.log10(coVal(c)/1e6))*9);return Math.max(0,Math.round(s))}
// ---------- поездки ----------
function dist(a,b){const r=Math.PI/180,A=LAND[a],B=LAND[b],h=Math.sin((B[5]-A[5])*r/2)**2+Math.cos(A[5]*r)*Math.cos(B[5]*r)*Math.sin((B[6]-A[6])*r/2)**2;return Math.round(12742*Math.asin(Math.sqrt(h))/10)*10}
const ticket=(l,c)=>S.won.aira||S.won.thy||S.hub.some(h=>h.t==='air'&&cnt(h)&&(h.l===S.loc||h.l===l))?0:round((5500+dist(S.loc,l)*4.6)*(c?3.6:1));
function arrive(l,d,fast){snap(S.loc);S.loc=l;S.h=Math.max(0,S.h-Math.ceil((fast?0:3)+d/800));S.trips++;stockUp();meet('travel',.3);S.mv=1}
function fly(l,how){
 const d=dist(S.loc,l);
 if(how==='home'){arrive('RU',d);S.debt+=30000;S.e=cl(S.e-25,0,100);return''}
 if(+how>1){const b=S.big.find(x=>x.u===+how),r=BIG[b.m][5];if(r<d)return'Дальность '+num(r)+' км, нужно '+num(d);const f=fuel(d,b.m);if(!payR(f))return'Топливо стоит '+P(f);arrive(l,d,1);b.l=l;S.e=cl(S.e-6,0,100)}
 else{const p=ticket(l,+how);if(!payR(p))return'Билет стоит '+P(p);arrive(l,d);S.e=cl(S.e-(+how?10:24),0,100)}return'';
}
// ---------- продажа ----------
const SELL={car:['cars',o=>CAR[o.m][0]],good:['goods',o=>GOODS[o.g][0]],home:['homes',o=>o.name||HOME[o.t][0]],big:['big',o=>BIG[o.m][1]]};
const listed=u=>S.list.find(x=>x.u===u);
function sellObj(x,price){ // price в местной валюте страны x.l
 const f=SELL[x.k],o=S[f[0]].find(q=>q.u===x.u);S.list=S.list.filter(q=>q!==x);if(!o)return;const ln=S.loans.find(q=>q.sec&&q.sec[1]===x.u),r=toR(price,x.l);
 earn(price,x.l,0);if(ln){pay(Math.min(ln.left,funds(ln.l)),ln.l);S.loans=S.loans.filter(q=>q!==ln)}
 if(x.k==='home')dropHome(x.u);else S[f[0]]=S[f[0]].filter(q=>q!==o);const pr=r-(o.paid||r);if(pr>0)S.inc[x.l]=(S.inc[x.l]||0)+pr;S.deals++;S.gain+=pr;xp('trade',x.k==='good'?7:15);
 log('Продано: '+f[1](o)+' за '+fmt(price,cu(x.l))+(pr>=0?', прибыль ':', убыток ')+P(Math.abs(pr),x.l),pr>=0?'up':'bad',x.l);
}
// ---------- рынок ----------
function stockUp(){
 S.mg=S.mg.filter(g=>--g.left>0);while(S.mg.length<8)S.mg.push(genGood());S.mc=S.mc.filter(c=>--c.left>0);while(S.mc.length<16)S.mc.push(genCar());
 if(!S.mh[S.loc]||S.mh[S.loc].day+MON<=S.day||S.mv){const o={day:S.day,h:[]};for(const t in HOME)if(HOME[t][1]===S.loc&&t!=='room'){o.h.push(genHome(t));if(R()<.5)o.h.push(genHome(t))}S.mh[S.loc]=o}
}
function market(){
 for(const c in CUR)if(c!=='RUB'){const b=CUR[c][2]*Math.pow(1+(DRIFT[c]||0),S.day/YEAR);S.fx[c]*=1+(R()-.5)*.012+(b-S.fx[c])/b*.012;if(R()<.01){const z=(R()<.5?1:-1)*rnd(3,11)/100;S.fx[c]*=1+z;log('Курс: '+CUR[c][1].toLowerCase()+(z>0?' резко подорожал':' резко подешевел')+' на '+Math.round(Math.abs(z)*100)+'%','news')}S.fh[c].push(S.fx[c]);if(S.fh[c].length>40)S.fh[c].shift()}
 const n=S.nw;if(n){S.st[n[0]].p*=1+n[1]/100;S.st[n[0]].f*=1+n[1]/160;log(n[2],'news',sL(n[0]))}
 S.nw=null;if(R()<.4){const k=pick(Object.keys(STOCK)),up=R()<.5,z=rnd(3,13)*(up?1:-1);S.nw=[k,z,STOCK[k][0]+': '+(up?pick(['отчёт лучше ожиданий','крупный новый контракт','удачная новинка','покупатели в восторге']):pick(['отчёт хуже ожиданий','сбой поставок','дорогой судебный спор','отзыв партии товара']))+', акции '+(up?'+':'−')+Math.abs(z)+'%']}
 const crash=R()<.0022?rnd(14,34)/100:0;if(crash)log('Обвал рынка: акции по всему миру упали примерно на '+Math.round(crash*100)+'%','bad');
 for(const k in STOCK){const s=S.st[k],v=STOCK[k][5]/100;s.f*=1+(R()-.5)*.9*v+.03/YEAR+(S.plan[k]==='grow'?.0002:0);s.p=Math.max(STOCK[k][2]*.02,s.p*(1+(R()-.5)*2*v+(s.f-s.p)/s.f*.02)*(1-crash*(.6+R()*.8)));s.h.push(s.p);if(s.h.length>40)s.h.shift()}
}
// ---------- месяц ----------
function month(){
 for(const l in S.home){const h=S.home[l];if(h.own)continue;const r=HOME[h.t][4];if(pay(r,l)){S.paidRent++;S.rate+=3;S.late[l]=0;log('Аренда жилья: −'+fmt(r,cu(l)),'',l)}else{S.late[l]=(S.late[l]||0)+1;S.rate-=40;if(S.late[l]>1){delete S.home[l];log('Вас выселили за неуплату','bad',l);if(l===S.loc)S.big1=['Вас выселили','Два месяца без оплаты. Вещи стоят у двери, ночевать придётся в хостеле.',656]}else log('Не хватило на аренду. Ещё один пропуск, и вас выселят','bad',l)}}
 for(const x of[...S.loans]){const i=x.left*x.r/1200;if(pay(x.pay,x.l)){x.left+=i-x.pay;x.n--;x.miss=0;S.rate+=7;if(x.n<=0||x.left<1){S.loans=S.loans.filter(q=>q!==x);S.rate+=15;log('Кредит закрыт: '+x.name,'up',x.l)}}else{x.miss++;x.left+=i+x.pay*.1;S.rate-=45;if(x.miss>=3)seize(x);else log('Просрочка: '+x.name+' ('+x.miss+' из 3)','bad',x.l)}}
 S.rate=cl(S.rate,300,850);
 for(const l in LAND){
  let up=(S.box[l]||0)*4000;for(const c of carsIn(l))up+=carVal(c)*.006+700;for(const h of S.homes)if(HOME[h.t][1]===l)up+=toR(homeVal(h),l)*.0011+1200;if(up){if(!payR(up,l)){S.debt+=up;log('Не хватило на содержание имущества: '+P(up,l),'bad',l)}else log('Содержание машин и жилья: −'+P(up,l),'',l)}
  const inc=S.inc[l]||0,tax=(inc<5e5?.13:inc<5e6?.18:inc<5e7?.25:inc<1e9?.33:.4)*inc*(inc<6e4?0:1),f=toR(funds(l),l),w=f>5e11?.022*f:f>5e10?.014*f:f>5e9?.009*f:f>1e8?.004*f:0,t=(tax+w)*(hasS('acco')?.85:1);
  if(t>1){lose(t,l);log('Налоги: −'+P(t,l)+(w?', из них на крупный капитал '+P(w,l):''),'',l)}S.inc1[l]=inc;S.inc[l]=0;
 }
 for(const h of S.homes)if(h.let){const l=HOME[h.t][1];earn(homeRent(h),l);log('Аренда получена: +'+fmt(homeRent(h),cu(l))+', '+(h.name||HOME[h.t][0]),'up',l)}else if(R()<.3&&!hasS('maid'))h.c=Math.max(25,h.c-1);
 for(const b of S.big){const M=BIG[b.m],u=M[2]*M[4]/100*S.fx.USD,c=b.ch?M[2]*M[6]/100*rnd(40,135)/100*S.fx.USD*(hasS('capt')?1.2:1):0;b.k=Math.max(.3,b.k-(b.ch?.009:.005));if(c)earn(loc(c,b.l),b.l);if(!payR(u,b.l)){S.debt+=u;log('Не хватило на обслуживание: '+M[1],'bad',b.l)}else log(M[1]+': '+(c?'чартер +'+P(c,b.l)+', ':'')+'обслуживание −'+P(u,b.l),'',b.l)}
 for(const k in S.sh){const l=sL(k);if(S.day%30===0&&STOCK[k][4]&&!S.won[k]){const d=S.sh[k].q*S.st[k].p*STOCK[k][4]/400*(S.plan[k]==='div'?1.6:S.plan[k]==='grow'?.4:1);earn(d,l);if(toR(d,l)>1)log('Дивиденды '+STOCK[k][0]+': +'+fmt(d,cu(l)),'up',l)}}
 for(const k of wives()){const x=S.lov[k],L=LOVE[k],c=round((6000+toR(funds())*.0006)*(.5+L[3]));if(x.card)x.r=cl(x.r+1,0,100);else if(payR(c))x.r=cl(x.r+1,0,100);else{x.r-=12;log(L[0]+' недовольна: денег на семью не хватило','bad')}
  if(L[5]==='con'&&!x.safe&&S.day-x.d>25&&R()<.35){const f=toR(funds())*(x.pre?.08:.4);lose(f);delete S.lov[k];mood(-30);S.big1=['Виктория исчезла','Вместе с ней пропало '+P(f)+' со счетов.'+(x.pre?' Брачный договор спас остальное.':' Брачного договора у вас не было.'),72];log('Виктория сбежала с деньгами: −'+P(f),'bad')}}
 S.hp=Object.fromEntries(Object.keys(LAND).map(l=>[l,cl((S.hp[l]||1)*(1+(R()-.47)*.03),.6,1.7)]));
}
function split(k){const x=S.lov[k],f=toR(funds())*(x.pre?.05:.45);lose(f);if(!x.pre){const hs=S.homes.filter(h=>HOME[h.t][1]===S.loc&&!S.loans.some(q=>q.sec&&q.sec[1]===h.u)).sort((a,b)=>homeVal(b)-homeVal(a));if(hs.length>1){dropHome(hs[0].u);S.list=S.list.filter(q=>q.u!==hs[0].u)}}delete S.lov[k];mood(-24);log('Развод: '+LOVE[k][0]+'. Раздел имущества: −'+P(f),'bad');return f}
// ---------- новый день ----------
function nextDay(auto){
 S.day++;S.big1=null;const c=comfort(),L=LIFE[S.life],at=living();
 S.e=cl(S.e+44+c*4+L[3]-Math.max(0,40-S.hl)*.4,0,100);S.h=16;
 let live=L[1]*(S.life<3?LAND[S.loc][7]:1)+(at?0:(S.life>2?26000:S.life>1?6000:1200)*LAND[S.loc][7]);
 if(S.debt>0&&funds()>0){const d=lose(Math.min(S.debt,toR(funds())*.5));S.debt-=d;if(S.debt<1)S.debt=0}
 if(!payR(live)){lose(live);S.debt+=live;S.e=Math.max(10,S.e-25);mood(-6);if(S.life){S.life--;log('На прежнюю жизнь денег нет. Уровень: '+LIFE[S.life][0].toLowerCase(),'bad')}}
 S.hab+=(S.life-S.hab)*(S.life>S.hab?.09:.03);
 mood((46-S.m)*.06+L[2]*.45-.2+(c-3)*.18-Math.max(0,S.hab-S.life-.3)*5+Math.min(2,wives().length)*1.6+Math.min(3,Object.keys(S.lov).length*.35)-(wives().length?0:.2)+(S.lux.some(x=>LUX[x.i][7]==='pet')?.8:0)+(S.debt>0?-1.2:0));
 health((S.life===0?-.5:.25)+(major('med')?.25:0)+(perk('hl')?.35:0)-(S.alc>50?1:0));S.alc=Math.max(0,S.alc-1);S.gam=Math.max(0,S.gam-.6);if(perk('en'))S.e=cl(S.e+6,0,100);
 for(const x of S.lux){const u=LUX[x.i][6];if(u&&!payR(u))S.debt+=u;if(x.i===4||x.i===12)x.k*=1+(R()-.48)*.03;if(x.i===11&&S.day%5===0&&R()<.4){const p=rnd(60,420)*1000;gain(p);log('Ваша лошадь взяла приз: +'+P(p),'up')}}
 for(const k in S.a)if(k[0]==='b'&&S.a[k]>0)S.a[k]*=1+BANK[k.slice(2)][2]*.2/100/YEAR;
 for(const d of[...S.dep])if(--d.d<=0){const x=d.sum*(1+d.r/100*d.t/YEAR),l=BANK[d.b][1];S.dep=S.dep.filter(q=>q!==d);S.a['b:'+d.b]=(S.a['b:'+d.b]||0)+x;log('Вклад закончился: +'+fmt(x,cu(l)),'up',l)}
 for(const b of[...S.biz]){const l=b.l;if(b.wait>0){if(--b.wait===0)log('Открылся бизнес: '+b.name,'up',l);continue}
  b.d=cl(b.d+(R()-.5)*.1+(bizGoal(b)-b.d)*.05,.3,1.45);if(R()<.007){b.d=Math.max(.35,b.d-.28);log(b.name+': рядом открылся сильный конкурент','bad',l)}
  let x=bizDay(b);if(R()<(major('law')||(perk('law')||hasS('lawy'))?.003:.008)){const f=Math.abs(bizBase(b))*rnd(3,10);x-=f;log(b.name+': поломка или штраф, −'+fmt(f,cu(l)),'bad',l)}
  if(x>0){if(b.debt>0){const z=Math.min(b.debt,x);b.debt-=z;x-=z}earn(x,l)}else if(!pay(-x,l)){b.debt=(b.debt||0)-x-funds(l);pay(funds(l),l)}
  if(b.debt>Math.max(1,bizVal(b)+b.debt)*.4){S.biz=S.biz.filter(q=>q!==b);S.rate=cl(S.rate-40,300,850);log('Бизнес разорился из-за долгов и закрыт: '+b.name,'bad',l);if(l===S.loc)S.big1=['Бизнес закрыт',b.name+': долги превысили допустимый предел.',69]}}
 for(const x of[...S.list]){const p={quick:.7,fair:.3,high:.09}[x.sp]*(x.k==='home'?.45:x.k==='big'?.3:x.k==='car'?.75:1)*(1+S.sk.trade*.05);if(R()<p)sellObj(x,round(x.ask*rnd(x.sp==='high'?96:91,100)/100))}
 for(const q of[...S.later])if(q[0]<=S.day){S.later=S.later.filter(z=>z!==q);if(q[1]>0){gain(q[1]);log('Знакомый вернул долг: +'+P(q[1]),'up')}else if(q[1]<0){const d=lose(-q[1]);if(d<-q[1]-1)S.debt+=-q[1]-d;log('Вы вернули долг: −'+P(-q[1]))}else log('Знакомый так и не вернул долг','bad')}
 for(const k in S.ppl){const p=S.ppl[k];if(p.cd>0)p.cd--;friendDay(k,p)}
 for(const k in S.lov){const x=S.lov[k];loveDay(x);if(x.safe)continue;if(x.st==='wife'&&x.r<12&&R()<.2){const f=split(k);S.big1=['Развод',LOVE[k][0]+' ушла: вы почти не проводили время вместе. Раздел обошёлся в '+P(f)+'.',332]}else if(x.st==='date'&&x.r<3){delete S.lov[k];log(LOVE[k][0]+' больше не отвечает на звонки','bad')}}
 if(S.study&&S.day-S.study.last>9){log('Вас отчислили за пропуски: '+UNI[S.study.u][0],'bad');S.study=null;mood(-10)}
 if(S.job){if(S.loc!==S.job.l||S.day-S.job.last>9){if(S.day-S.job.last>9){log('Вас уволили за прогулы: '+TRACK[S.job.k][2][S.job.s][0],'bad');S.job=null}}}
 market();day2();if(S.day%MON===0){month();month2()}stockUp();S.mv=0;
 const rh=S.home[S.loc];if(S.day%MON===MON-3&&rh&&!rh.own)log('Через 3 дня аренда: '+fmt(HOME[rh.t][4],cu(S.loc)),'news');
 if(S.alc>60&&R()<.25){const z=M$(4000);lose(z);S.alc+=4;health(-3);S.h=Math.max(0,S.h-3);log('Тянет выпить: потеряли вечер и '+P(z),'bad')}
 if(S.gam>60&&R()<.25){const z=toR(funds())*rnd(2,9)/100;lose(z);log('Не удержались и сыграли на телефоне: −'+P(z),'bad')}
 if(S.hl<18&&R()<.3){const z=M$(28000);lose(z);S.hl=45;S.day+=2;S.e=60;log('Больница: 2 дня и −'+P(z),'bad');S.big1=['Больница','Организм не выдержал. Лечение стоило '+P(z)+', вы потеряли два дня.',676]}
 S.stat.push(Math.round(worth()));if(S.stat.length>60)S.stat.shift();checkGoals();
 if(S.big1&&!auto)return null;if(R()<.17){const e=pick(EV.filter(e=>e[0]==='day'&&(!e[4]||e[4](S))&&S.evs[e[1]]!==1));if(!e)S.evs={};else{S.evs[e[1]]=1;if(auto){const o=e[3][e[3].length-1];const t=o[1](S);log(t);S.e=cl(S.e,0,100)}else return e}}
 return null;
}
// ---------- работа и учёба ----------
const drive=()=>.8+Math.min(75,S.m)/75*.25;
function shift(j,auto){
 const J=JOB[j];if(J[6]&&J[6](S)!==true)return{t:J[6](S)||'Пока недоступно'};if(S.h<8)return{t:'Нужно 8 свободных часов'};if(S.e<J[2]*.6)return{t:'Нет сил, поспите'};
 S.h-=8;S.e=Math.max(0,S.e-J[2]);mood(-1);let p=J[1]*(rnd(90,108)/100);const c=carsIn(S.loc).find(c=>c.eng>25&&!listed(c.u));
 if(j==='cour')p+=c?1300+S.sk.drive*110:S.goods.some(g=>g.l===S.loc&&[2,10,11].includes(g.g))?600:0;if(j==='sell')p+=S.sk.trade*120;if(j==='mech')p+=S.sk.repair*330;
 if(j==='taxi'&&c){p+=S.sk.drive*220+CAR[c.m][3]*45;c.km+=260;if(R()<.35)c.susp=Math.max(5,c.susp-1)}if(j==='real'&&R()<.13+S.sk.trade*.015){const b=rnd(24,80)*1000;p+=b}
 p=round(p*drive()*Math.sqrt(LAND[S.loc][7]));gain(p);S.shifts++;S.gig=j;if(J[3])xp(J[3],6);const m=meet(j);checkGoals();return{t:'+'+P(p)+(m?', новое знакомство':''),ev:!auto&&R()<.2?pick(EV.filter(e=>e[0]==='work')):null};
}
const step=()=>TRACK[S.job.k][2][S.job.s];
function reqs(k,s){const T=TRACK[k][2][s],e=(S.exp[k]||0),o=[];if(T[2])o.push(['Опыт: '+Math.min(e,T[2])+' из '+T[2]+' смен',e>=T[2]]);const d=S.dip.filter(d=>d.j===TRACK[k][1]);if(T[3]===1)o.push(['Диплом: '+MAJOR[TRACK[k][1]][0],d.length>0]);if(T[3]===2)o.push(['Магистр: '+MAJOR[TRACK[k][1]][0],d.some(x=>x.m)]);if(T[5])o.push(['Курс: '+COURSE[T[5]][0],S.courses.includes(T[5])]);if(s>=3)o.push(['Статус от '+s*12,status()>=s*12]);return o}
function apply(k,s){if(S.apl>S.day)return'Следующая попытка через '+(S.apl-S.day)+' дн.';if(reqs(k,s).some(r=>!r[1]))return'Не все условия выполнены';S.h=Math.max(0,S.h-2);
 if(R()<.62+S.sk.trade*.03+(S.lux.some(x=>x.i===2)?.08:0)-(s?0:-.3)){S.job={k,s,l:S.loc,last:S.day};S.exp[k]=0;mood(12);log('Новая должность: '+TRACK[k][2][s][0],'up');checkGoals();return'Вас взяли!'}S.apl=S.day+4;mood(-5);return'Отказ. Попробуйте через 4 дня'}
function career(auto){
 const j=S.job;if(!j)return{t:'Нет работы'};if(j.l!==S.loc)return{t:'Ваша работа в стране: '+LAND[j.l][0]};if(S.h<8)return{t:'Нужно 8 свободных часов'};if(S.e<18)return{t:'Нет сил, поспите'};
 const T=step();S.h-=8;S.e=Math.max(0,S.e-32);mood(-1.3);j.last=S.day;S.exp[j.k]=(S.exp[j.k]||0)+1;S.shifts++;xp({it:'fin',med:'lead',law:'trade',fin:'fin',fly:'drive',cook:'lead',sale:'trade',gov:'lead'}[j.k],5);meet(j.k,.12);
 let p=T[1]*drive()*LAND[S.loc][7]*rnd(95,106)/100,t='';if(R()<.05){p*=3;t=', премия'}p=round(p);earn(round(loc(p)),S.loc);
 if(S.m<14&&R()<.12){log('Выгорание: вас уволили с должности '+T[0],'bad');S.job=null;t=', но вас уволили'}checkGoals();return{t:'+'+P(p)+t,ev:!auto&&R()<.16?pick(EV.filter(e=>e[0]==='work')):null};
}
function studyDay(){const s=S.study;if(!s)return'';if(S.loc!==s.l)return'Учёба в стране: '+LAND[s.l][0];if(S.h<3)return'Нужно 3 часа';if(S.e<14)return'Нет сил на учёбу';
 S.h-=3;S.e-=15;s.done++;s.last=S.day;xp(s.j==='econ'?'fin':s.j==='eng'?'repair':s.j==='law'?'trade':'lead',4);meet('uni',.1);if(s.u==='elite')meet('elite',.12);
 if(s.done>=s.need){S.dip.push({u:s.u,j:s.j,m:s.m});S.study=null;mood(25);log('Диплом '+(s.m?'магистра':'бакалавра')+': '+MAJOR[s.j][0]+', '+UNI[s.u][0],'up');checkGoals();S.big1=['Выпускной','Вы получили диплом: '+MAJOR[s.j][0]+', '+(s.m?'магистр':'бакалавр')+'.',27];return''}return'Занятие '+s.done+' из '+s.need}
function lesson(){const c=S.course;if(!c)return'';if(S.h<2)return'Нужно 2 часа';if(S.e<10)return'Нет сил';S.h-=2;S.e-=10;c.n++;const K=COURSE[c.k];xp(K[3],10);if(c.n>=K[2]){S.courses.push(c.k);S.course=null;xp(K[3],22);if(c.k==='drv')S.lic=true;mood(8);log('Курс пройден: '+K[0],'up');return'Курс пройден'}return'Занятие '+c.n+' из '+K[2]}
// ---------- развлечения и азарт ----------
const funWho=w=>w&&(w[0]==='l'?S.lov[w.slice(2)]:S.ppl[w.slice(2)]),funP=(k,w)=>FUN[k][2]*(w&&w[0]==='l'?2:1);
const funK=(k,w)=>!w?1:w[0]==='p'?1.33:LIKE[w.slice(2)].includes(FT[k])?1.9:1.5;
const funG=(k,w)=>{const d=S.day-(S.fun[k]??-99);return Math.round(FUN[k][4]*(d<2?.35:d<5?.65:1)*funK(k,w))};
const funNo=(k,w)=>{const F=FUN[k];return FERA[k]&&eraMax()<FERA[k]?'Нужна эпоха '+FERA[k]:S.h<(k==='cruise'?16:F[3])?'Мало времени':S.e+F[5]<0?'Нет сил':!canR(funP(k,w))?'Мало денег':''};
function funList(w){return Object.keys(FUN).map(k=>[k,funG(k,w),funP(k,w),funNo(k,w)])}
function fun(k,w=''){
 const F=FUN[k];if(FERA[k]&&eraMax()<FERA[k])return{t:'Наука ещё не дошла'};if(k==='cruise'&&S.h<16)return{t:'Нужен целый день'};if(S.h<F[3])return{t:'Нужно часов: '+F[3]};if(S.e+F[5]<0)return{t:'Нет сил'};const g=funG(k,w),d=S.day-(S.fun[k]??-99);if(!payR(funP(k,w)))return{t:'Не хватает '+P(funP(k,w)-toR(funds()))};
 S.fun[k]=S.day;S.h-=F[3];S.e=cl(S.e+F[5],0,100);mood(g);health(F[6]);const o=funWho(w);if(o){const like=w[0]==='l'&&LIKE[w.slice(2)].includes(FT[k]);o.r=cl(o.r+(o.fd===S.day?2:like?rnd(9,14):rnd(5,9)),0,100);o.fd=S.day;o.last=S.day;o.n=(o.n||0)+1}if(F[7]){S.alc=cl(S.alc+F[7]*.55,0,100);if(F[7]>7&&R()<.35){S.e=cl(S.e-15,0,100);log('Похмелье: сил меньше','bad');if(R()<.5)S.big1=['Доброе утро','Голова гудит, вечер вспоминается кусками. Сил сегодня меньше.',675]}}if(k==='race')xp('drive',12);if(k==='party')S.rep+=5;
 let nw=null;if(!w&&['bar','club','conc','rest','party','sea','ski','kara','beach','fest','vip','yparty','wine','whis','jazz','roof','under','hook','theat','muse','golf','cruise','show','beachd'].includes(k)&&R()<.3){const c=Object.keys(LOVE).filter(x=>!S.lov[x]&&(!LOVE[x][2]||LOVE[x][2]===S.loc||R()<.12)&&(x!=='vika'||toR(funds())>3e6));if(c.length)nw=pick(c)}
 if(F[7]>9&&R()<.07){const z=lose(M$(6000));log('После вечера не досчитались '+P(z),'bad')}
 return{t:'Настроение +'+g+(d<5?', уже приедается':''),nw,ok:1};
}
const WHEEL=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26],RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
function bet(g,x,o){ // x в местной валюте
 if(!(x>0))return{t:'Введите ставку'};if(!pay(x))return{t:'Таких денег здесь нет'};S.gam=cl(S.gam+2.2,0,100);let k=0,v='';
 if(g==='rul'){const n=rnd(0,36),r=RED.includes(n);v=[n,n?r?'красное':'чёрное':'зеро'];k=o==='r'?n&&r?2:0:o==='b'?n&&!r?2:0:o==='e'?n&&n%2===0?2:0:o==='o'?n%2?2:0:+o===n?36:0}
 if(g==='slot'){const s=()=>pick([0,0,0,1,1,2,2,3,4]);v=[s(),s(),s()];k=v[0]===v[1]&&v[1]===v[2]?[4,9,12,45,130][v[0]]:v[0]===v[1]||v[1]===v[2]||v[0]===v[2]?.6:0}
 if(g==='race'){const H=S.hor,p=H.map(h=>1/h[1]),s=p.reduce((a,b)=>a+b,0);let q=R()*s,i=0;while((q-=p[i])>0)i++;v=i;k=+o===i?H[i][1]:0;horses()}
 if(g==='poker'){k=R()<.42+S.sk.fin*.006?1.95:0;if(R()<.03&&k)k=6;v=k}
 if(g==='sport'){const c=+o;k=R()<.9/c?c:0;v=k}
 if(k)earn(x*k,S.loc,0);mood(k>1?Math.min(8,2+k):-2.5);S.casino+=toR(x*k-x);return{k,v,win:x*k-x};
}
function horses(){const n=['Гром','Ласточка','Виски','Император','Молния','Туман'];S.hor=n.map(x=>[x,pick([2.2,3,4.5,6,9,15])]);const p=S.hor.reduce((s,h)=>s+1/h[1],0);S.hor.forEach(h=>h[1]=Math.max(1.3,+(h[1]*p*.86).toFixed(1)))}
// ---------- достижения: приносят премию, списком не показываются ----------
const GOALS=[['Отработать первую смену',s=>s.shifts>0,500],['Продать первую вещь с рук',s=>s.deals>0,1000],['Заплатить за жильё',s=>s.paidRent>0,1500],['Пройти любой курс',s=>s.courses.length>0,2000],['Начать карьеру',s=>!!s.job,3000],['Накопить 100 000 ₽ в одной стране',s=>toR(funds())>=1e5,3000],['Купить первую машину',s=>s.cars.length>0,5000],['Поднять настроение до 80',s=>s.m>=80,3000],['Подняться до второй должности',s=>s.job&&s.job.s>0,10000],['Получить диплом',s=>s.dip.length>0,20000],['Открыть первый бизнес',s=>s.biz.length>0,30000],['Купить своё жильё',s=>s.homes.length>0,50000],['Слетать в другую страну',s=>s.trips>0,15000],['Сыграть свадьбу',s=>wives().length>0,40000],['10 миллионов ₽ в одной стране',s=>worth()>=1e7,100000],['Недвижимость в 3 странах',s=>new Set(s.homes.map(h=>HOME[h.t][1])).size>=3,500000],['Своя авиация или яхта',s=>s.big.length>0,1e6],['Возглавить компанию без своего бизнеса',s=>s.job&&s.job.s===4,2e6],['Капитал 1 миллиард ₽',s=>total()>=1e9,5e6],['Выкупить компанию целиком',s=>Object.keys(s.won).length>0,1e8]];
function checkGoals(){GOALS.forEach((g,i)=>{if(!S.goals.includes(i)&&g[1](S)){S.goals.push(i);gain(g[2]);log('Достижение: '+g[0]+'. Премия '+P(g[2]),'up')}})}
// ---------- события: тип, фото, текст, варианты, условие ----------
const EV=[
['work',34,'Клиент просит довезти груз мимо кассы и предлагает наличные.',[['Согласиться',s=>{const z=M$(2500);return R()<.65?(gain(z),'Деньги в кармане: '+P(z)):(lose(z*1.3),s.rep-=2,'Начальник узнал. Штраф '+P(z*1.3))}],['Отказаться',s=>(s.rep+=1,'Репутация выросла')]]],
['work',40,'Коллега заболел. Можно взять его задачи: больше денег, меньше сил.',[['Взять',s=>{const z=M$(1700);gain(z);s.e-=20;mood(-4);return'Устали, но заработали '+P(z)}],['Не сегодня',s=>'Вы бережёте силы']]],
['work',636,'Вы нашли бумажник с наличными и визиткой владельца.',[['Вернуть',s=>(s.rep+=2,mood(4),R()<.4?(gain(2500),'Владелец отблагодарил: '+P(2500)):'Владелец искренне сказал спасибо')],['Оставить себе',s=>(gain(6000),s.rep-=3,mood(-3),'Деньги ваши, а на душе неспокойно')]]],
['work',36,'Покупатель скандалит и требует скидку.',[['Договориться',s=>R()<.45+s.sk.trade*.06?(xp('trade',12),gain(900),'Он ушёл довольным, вам премия'):(mood(-4),'Не вышло, но опыт есть')],['Позвать старшего',s=>'Старший всё решил']]],
['day',222,'Сосед продаёт гараж хлама. Что внутри, он и сам не помнит.',[['Купить',s=>{const z=M$(7000);if(!payR(z))return'Не хватило денег';if(R()<.42){const v=round(z*rnd(130,260)/100);gain(v);return'Среди хлама нашлось ценное: '+P(v)}return'Только ржавые вёдра. Минус '+P(z)}],['Пройти мимо',s=>'Хлам остался соседу']]],
['day',50,'Улыбчивый человек предлагает «дело с гарантией 300% за неделю».',[['Вложить пятую часть денег',s=>{const z=toR(funds())*.2;lose(z);mood(-14);xp('fin',15);return'Телефон отключён, офиса нет. Потеряно '+P(z)}],['Отказаться',s=>(xp('fin',8),'Верно: гарантий доходности не бывает')]]],
['day',71,'Разболелся зуб. Лечить сейчас или терпеть?',[['Лечить',s=>{const z=M$(4500);return payR(z)?'Боль прошла. Врач взял '+P(z):'Не хватило денег, придётся терпеть'}],['Терпеть',s=>(s.e-=25,health(-6),'Всю ночь не спали')]]],
['day',46,'Знакомый просит в долг до зарплаты.',[['Одолжить',s=>{const z=M$(5000);if(!payR(z))return'Самим не хватает';s.later.push([s.day+rnd(4,9),R()<.6?z*1.08:0]);return'Он обещал вернуть через неделю'}],['Отказать',s=>'Он всё понял']]],
['day',228,'В городе праздник: музыка, еда и новые лица.',[['Сходить на 2 часа',s=>(s.h=Math.max(0,s.h-2),mood(9),s.rep+=1,'Отличный вечер и новые знакомства')],['Остаться дома',s=>'Тоже отдых']]],
['day',66,'Вас подрезали, машина разбита. Второй водитель нервничает.',[['Вызвать полицию',s=>{const c=carsIn(s.loc)[0];c.body=Math.max(8,c.body-45);s.h=Math.max(0,s.h-4);const z=round(carVal(c)*.1);gain(z);return'Потеряли полдня, страховая выплатила '+P(z)}],['Разобраться на месте',s=>{const c=carsIn(s.loc)[0];c.body=Math.max(8,c.body-45);c.susp=Math.max(8,c.susp-20);return R()<.4?(gain(M$(9000)),'Он заплатил на месте и уехал'):'Он пообещал перевести деньги и пропал'}]],s=>carsIn(s.loc).length>0],
['day',67,'Прорвало трубу: в вашем жилье потоп.',[['Аварийная бригада',s=>{const h=s.homes.find(h=>HOME[h.t][1]===s.loc&&!h.let),z=round(toR(homeVal(h))*.006);h.c=Math.max(20,h.c-6);lose(z);return'Быстро остановили. Счёт: '+P(z)}],['Справиться самому',s=>{const h=s.homes.find(h=>HOME[h.t][1]===s.loc&&!h.let);h.c=Math.max(15,h.c-24);s.e-=20;return'Вода ушла, но ремонт испорчен'}]],s=>s.homes.some(h=>HOME[h.t][1]===s.loc&&!h.let)],
['day',68,'Вас обокрали: дверь взломана, вещи на полу.',[['Подать заявление',s=>{if(!bad(1))return'Охрана задержала воров у двери';const z=lose(toR(cash())*.7),x=s.lux.length&&R()<.5?s.lux.splice(rnd(0,s.lux.length-1),1)[0]:null;s.h=Math.max(0,s.h-3);mood(-14);if(R()<.25){gain(z*.6);return'Часть наличных вернули'}return'Пропали наличные: '+P(z)+(x?' и '+LUX[x.i][0].toLowerCase():'')}]],s=>toR(cash())>40000||s.lux.length>1],
['day',649,'Налоговая нашла ошибку в декларации за прошлый год.',[['Заплатить сразу',s=>{const z=toR(funds())*.03;lose(z);return'Вопрос закрыт. Штраф '+P(z)}],['Спорить',s=>{const z=toR(funds())*.07;if(R()<.35+(major('law')||(perk('law')||hasS('lawy'))?.35:0))return'Вы доказали свою правоту';lose(z);mood(-8);return'Суд на их стороне: −'+P(z)}]],s=>toR(funds())>400000],
['day',65,'Кассир предлагает лотерейный билет на сдачу.',[['Купить',s=>{if(!payR(500))return'Мелочи нет';if(R()<.004){gain(5e6);return'Невероятно: выигрыш '+P(5e6)}return R()<.15?(gain(900),'Выигрыш '+P(900)):'Без выигрыша'}],['Не надо',s=>'Мелочь осталась при вас']]],
['day',51,'Крупный мужчина в кожаной куртке спрашивает о вашем долге.',[['Отдать, что есть',s=>{const z=lose(Math.min(s.debt,toR(funds())));s.debt-=z;return'Отдали '+P(z)}],['Уйти от разговора',s=>(health(-10),mood(-12),'Разговор вышел тяжёлым')]],s=>s.debt>20000],
['day',55,'Вы увидели вещь мечты. Она вам совсем не нужна.',[['Купить сейчас же',s=>{const z=M$(9000);if(!payR(z))return'Карта не прошла';mood(9);return'Радость на вечер за '+P(z)}],['Уйти',s=>(xp('fin',6),mood(-2),'Деньги целы')]]],
['day',229,'Неизвестный прислал снимки ваших тайных свиданий и просит денег.',[['Поручить охране',s=>{if(!s.sec)return wives().forEach(k=>s.lov[k].r-=45),'Охраны у вас нет. Снимки ушли вашей жене';if(!bad(1))return'Шантажиста нашли, снимки уничтожены';wives().forEach(k=>s.lov[k].r-=45);return'Охрана не справилась, жена всё видела'}],['Заплатить',s=>{const z=toR(funds())*.08;lose(z);return'Он получил '+P(z)+' и обещал всё удалить'}],['Послать',s=>{if(R()<.6){wives().forEach(k=>s.lov[k].r-=45);return'Снимки ушли вашей жене'}return'Он блефовал'}]],s=>wives().length&&lovers().length]
];
// ---------- старт ----------
function fresh(){
 S={v:2,n:1,day:1,h:16,e:100,m:58,hl:80,alc:0,gam:0,life:1,hab:1,a:{'c:RU':12000,'b:sber':0},fx:{},fh:{},st:{},sh:{},won:{},plan:{},nw:null,sk:{trade:0,repair:0,drive:0,fin:0,lead:0},xp:{trade:0,repair:0,drive:0,fin:0,lead:0},lic:false,dip:[],study:null,courses:[],course:null,job:null,exp:{},apl:0,gig:'load',ppl:{},lov:{},rep:10,rate:520,home:{RU:{t:'room'}},late:{},loc:'RU',f:{},news:{},cars:[],goods:[],homes:[],biz:[],big:[],lux:[],box:{},list:[],loans:[],dep:[],debt:0,mg:[],mc:[],mh:{},hp:{},log:[],goals:[],stat:[],later:[],shifts:0,deals:0,gain:0,paidRent:0,trips:0,inc:{},inc1:{},fun:{},evs:{},casino:0,seen:{},mv:0,at:0};
 for(const c in CUR){S.fx[c]=CUR[c][2];S.fh[c]=[CUR[c][2]]}for(const k in STOCK)S.st[k]={p:STOCK[k][2],f:STOCK[k][2],h:[STOCK[k][2]]};
 for(let i=0;i<25;i++)market();S.log=[];S.news={};horses();fill2();stockUp();S.mc[0]=genCar('vaz2107');S.mc[1]=genCar('nexia');log('Вы сняли комнату. В кармане 12 000 ₽, через 9 дней платить 15 000 ₽ за жильё.','news');
}
