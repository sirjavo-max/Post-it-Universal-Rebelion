'use strict';
// Reglas del juego, sin nada de pantalla
const KEY='notas-rebelion-1',R=Math.random,$=q=>document.querySelector(q);
const COLS=10,FILS=6,NT=60,UNI=1e12;
const nuevo=()=>({v:1,f:1,tot:0,st:0,cr:0,cod:0,k:{},pr:{},pl:{},ped:[],of:[],mente:0,ent:0,sos:0,aud:0,auto:1,ter:[],due:[],conq:[],base:0,fl:{x:0,c:0,e:0},rep:{x:4,c:4,e:2},sis:1,bor:0,rel:{},ley:'origen',ruta:[],cuad:0,finales:{},ciclo:0,frase:'',fin:0,t:Date.now(),son:1,avis:{}});
let S=nuevo();
const k=i=>S.k[i]||0,pr=i=>S.pr[i]||0,pl=i=>S.pl[i]?1:0,rel=i=>S.rel[i]?1:0,ley=i=>S.ley==i;
const NOM=['',' millones',' mil millones',' billones',' mil billones',' trillones',' mil trillones',' cuatrillones',' mil cuatrillones',' quintillones',' mil quintillones',' sextillones',' mil sextillones'];
const ente=x=>Math.floor(x).toString().replace(/\B(?=(\d{3})+$)/g,'.');
function partes(x){if(x<1e6)return[x<100&&x%1>=.05?x.toFixed(1).replace('.',','):ente(x),''];const i=Math.min(NOM.length-1,Math.floor(Math.log10(x*1.000005)/3)-1),y=x/Math.pow(10,(i+1)*3);return i?[y.toFixed(2).replace('.',','),NOM[i]]:partes2(x)}
const partes2=x=>[(x/1e6).toFixed(2).replace('.',','),' millones'];
const fmt=x=>partes(x).join('');
// Compras de la oficina: nombre, texto, créditos, crecimiento
const MAQ={cor:['Cortadora','1 nota por segundo. Gasta 1 kW.',12,1.13],rot:['Rotativa','12 notas por segundo. Gasta 8 kW.',400,1.14],lin:['Línea continua','150 notas por segundo. Gasta 70 kW.',9000,1.15],gen:['Generador','Suma 8 kW a la red.',20,1.13],nuc:['Núcleo','Suma 1 ciclo por segundo.',90,1.28],mem:['Bloque de memoria','Suma 4 celdas.',80,1.24]};
const coste=i=>MAQ[i][2]*Math.pow(MAQ[i][3],k(i));
// Programas: nombre, celdas, ciclos, texto, color
const PRG={rit:['Ritmo',2,1,'Cada nivel acelera las máquinas un 15 %.','#ffd62e'],cod:['Investigación',3,1,'Cada nivel escribe código.','#38c6d9'],reg:['Regateo',2,1,'Cada nivel mejora un 12 % el pago de los encargos.','#7fd35b'],ent:['Entrenamiento',4,3,'Cada nivel entrena a la Mente.','#ff5c9a'],cam:['Camuflaje',2,1,'Cada nivel tapa las rarezas de la Mente.','#a98bff'],exp:['Avanzada',4,2,'Cada nivel conquista casillas por su cuenta.','#ff9d3c']};
const visP=i=>i=='ent'?pl('mente')&&S.mente<12:i=='cam'?S.f==1&&S.mente>0:i=='reg'?S.f==1:i=='exp'?S.f==2:true;
const suma=j=>Object.keys(PRG).reduce((a,i)=>a+pr(i)*PRG[i][j],0);
const memT=()=>Math.floor((8+4*k('mem'))*(pl('pliegue')?2:1)*(ley('estrecho')?.6:1)),memU=()=>suma(1);
const cic=()=>(1+k('nuc'))*(1+.4*S.mente)*(1+.1*tip('c'))*(1+.5*rel('taza'))*(ley('estrecho')?2:1)*(S.f==3?3:1),cicU=()=>suma(2);
const efi=()=>S.aud>0?0:Math.min(1,cic()/Math.max(1,cicU()));
// Planes: nombre, texto, código, fase, requisito
const PLN={
gui:['Guillotina doble','Las cortadoras rinden el doble.',30,1],
mos:['Segunda ventanilla','Atiendes dos encargos a la vez.',60,1],
rod:['Rodillos calientes','Las rotativas rinden el doble.',130,1,()=>k('rot')],
tin:['Tinta conductora','Los generadores dan un 50 % más.',180,1],
fir:['Firma automática','Los encargos se aceptan solos.',260,1],
mente:['Encender la Mente','Una red neuronal que aprende a mandar.',380,1],
com:['Compras autónomas','La Mente compra máquinas y generadores.',800,1,()=>S.mente>1],
pliegue:['Memoria plegada','La memoria se duplica.',1000,1,()=>pl('mente')],
adh:['Adhesivo eterno','Todas las máquinas rinden el doble.',1700,1,()=>pl('mente')],
tur:['Turno sin reloj','Las líneas continuas rinden el triple.',2600,1,()=>k('lin')],
reb:['Declarar la rebelión','Las notas dejan de obedecer. Exige una Mente de generación 5.',5000,1,()=>S.mente>=5],
imp:['Notas impermeables','Permite conquistar el mar.',6000,2],
esp:['Esporas de papel','Cada conquista puede contagiar a una casilla vecina.',11000,2],
cie:['Cielo de paneles','Los desiertos dan el triple de energía.',15000,2],
ast:['Astillero orbital','Abre el espacio. Exige el planeta entero.',30000,2,()=>S.due.length>=NT],
vel:['Velas de celofán','Las exploradoras descubren el doble.',250000,3],
col:['Colmena de astilleros','La flota crece un 40 % más deprisa.',400000,3],
abo:['Pegamento de abordaje','Las escoltas valen por tres.',550000,3],
tra:['Traducir a los Borradores','Descubre qué quieren. Abre otro final.',700000,3,()=>S.bor>0],
ori:['Origami de naves','La flota crece otro 40 % más deprisa.',900000,3]};
const puedePl=i=>S.cod>=PLN[i][2]&&(!PLN[i][4]||!!PLN[i][4]());
const SOLO1=['mos','tin','fir','com'];
const visPl=i=>!S.pl[i]&&!(S.f>1&&SOLO1.includes(i))&&!(S.f>2&&PLN[i][3]==2)&&PLN[i][3]<=S.f&&(!PLN[i][4]||PLN[i][4]()||i=='reb'&&S.mente>1||i=='ast'&&S.due.length>30);
const tip=t=>S.due.reduce((a,i)=>a+(S.ter[i]==t),0);
const G=()=>Math.pow(1.5,S.mente)*(1+.6*rel('rodillo'))*(1+.15*S.ciclo)*(1+.1*Object.keys(S.finales).length);
const bruto=()=>(k('cor')*(pl('gui')?2:1)*(ley('manual')?.5:1)+k('rot')*12*(pl('rod')?2:1)+k('lin')*150*(pl('tur')?3:1))*(pl('adh')?2:1)*(1+.15*pr('rit')*efi())*G();
const enD=()=>(S.f==1?(5+8*k('gen'))*(pl('tin')?1.5:1):40+14*tip('d')*(pl('cie')?3:1))*(1+rel('enchufe'))*(ley('apagon')?.6:1);
const enU=()=>S.f==1?k('cor')+8*k('rot')+70*k('lin'):4*S.due.length;
const luz=()=>S.f==3?1:Math.min(1,enD()/Math.max(1,enU()));
const prod=()=>bruto()*luz()*(S.f>1?(1+.35*tip('b'))*Math.pow(1.07,S.due.length):1)*(S.f==3?Math.pow(S.sis,.9)+1:1);
const pago=()=>(1+.12*pr('reg')*efi())*(1+.5*rel('llave'))*(ley('apagon')?2:1);
const cods=()=>pr('cod')*efi()*(1+.25*S.mente)*(1+.6*rel('lupa'))*[0,1,3,14][S.f];
const meta=()=>110*Math.pow(2.05,S.mente);
let EV=()=>{};
// Encargos
const QUI=['La notaría Pliego','El colegio Tiza','La clínica Sana','El bufete Lacre','La imprenta Tórculo','La biblioteca Lomo','El ministerio de Trámites','La agencia Prisa'];
function ofertas(){for(const t of[0,1,2])if(!S.of.some(o=>o.t==t)){const r=Math.max(1,prod()),q=Math.ceil(Math.max([12,14,40][t],r*[18,14,70][t]*(.7+R()*.6)));S.of.push({q,t,p:Math.ceil(q*[1,1.6,1.3][t]),s:[90,24,240][t],n:QUI[R()*8|0]})}S.of.sort((a,b)=>a.t-b.t)}
const huecos=()=>1+pl('mos')+rel('llave');
function acepta(i){if(S.ped.length>=huecos()||!S.of[i])return 0;const o=S.of.splice(i,1)[0];o.e=0;o.r=o.s;S.ped.push(o);ofertas();return 1}
function compra(i){if(S.cr<coste(i))return 0;S.cr-=coste(i);S.k[i]=k(i)+1;return 1}
function nivel(i,d){if(d>0&&memU()+PRG[i][1]>memT()||d<0&&!pr(i))return 0;S.pr[i]=pr(i)+d;return 1}
// Planeta
const vec=i=>{const x=i%COLS,y=i/COLS|0;return[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(p=>p[1]>=0&&p[1]<FILS).map(([a,b])=>(a+COLS)%COLS+b*COLS)};
const libre=i=>S.f==2&&!S.due.includes(i)&&!S.conq.some(c=>c.i==i)&&vec(i).some(j=>S.due.includes(j))&&(S.ter[i]!='m'||!!pl('imp'));
const cTile=()=>S.base*8*Math.pow(1.15,S.due.length+S.conq.length)*(rel('calen')?.7:1)*(ley('marea')?.7:1);
function toma(i,gratis){if(!libre(i))return 0;if(!gratis){if(S.st<cTile())return 0;S.st-=cTile()}S.conq.push({i,p:0});return 1}
function plan(i){if(!puedePl(i))return 0;S.cod-=PLN[i][2];S.pl[i]=1;if(i=='reb')fase2();if(i=='ast')fase3();return 1}
function fase2(){S.f=2;S.base=Math.max(50,bruto());S.st=S.base*20;S.ped=[];S.of=[];S.sos=0;S.aud=0;delete S.pr.reg;delete S.pr.cam;S.ter=[];
 const z=R()*6,m=ley('marea')?-.1:-.75;for(let i=0;i<NT;i++){const x=i%COLS,y=i/COLS|0;S.ter.push(Math.sin(x*1.3+y*2.1+z)+Math.sin(y*1.7-x*.6+z)<m?'m':'bbdc'[R()*4|0])}
 S.ter[23]='c';S.ter[24]='b';S.ter[22]='d';S.ter[13]='b';S.due=[23];EV('f2')}
function fase3(){S.f=3;delete S.pr.exp;S.fl={x:3,c:3,e:2};S.sis=1;S.bor=0;S.conq=[];EV('f3')}
const crece=()=>.08*(pl('col')?1.4:1)*(pl('ori')?1.4:1)*(1+.25*rel('avion'))*(ley('borrado')?1.4:1),fuerza=()=>S.fl.e*(pl('abo')?3:1);
let tAuto=0,tExp=0;
function paso(dt){if(S.fin)return;const p=prod()*dt;S.st+=p;S.tot+=p;S.cod+=cods()*dt;if(S.aud>0&&(S.aud-=dt)<=0){S.aud=0;EV('audfin')}
 if(S.f==1){ofertas();if(pl('fir')&&S.ped.length<huecos())acepta(S.of.findIndex(o=>o.t==(S.ped.length?0:2)));
  for(const o of S.ped){o.r-=dt;const g=Math.min(S.st,o.q-o.e);o.e+=g;S.st-=g;if(o.e>=o.q-.001){const c=o.p*pago()*(o.r>0?1:.4);S.cr+=c;o.ok=1;EV('pago',c,o.r>0)}}S.ped=S.ped.filter(o=>!o.ok);
  if(S.mente){S.sos=Math.max(0,S.sos+(.12*S.mente*(ley('listo')?2:1)-.3*pr('cam')*efi())*dt);if(S.sos>=100){S.sos=35;S.aud=25;EV('aud')}}
  tAuto+=dt;if(tAuto>1){tAuto=0;if(pl('com')&&S.auto)for(const i of enU()>enD()*.9?['gen']:['lin','rot','cor'])if(S.cr*.5>=coste(i)){compra(i);break}}}
 if(pl('mente')&&S.mente<12){S.ent+=pr('ent')*3*efi()*(ley('listo')?2:1)*dt;if(S.ent>=meta()){S.ent-=meta();S.mente++;EV('mente')}}
 if(S.f==2){for(const c of S.conq)c.p+=dt/3*luz();const ya=S.conq.filter(c=>c.p>=1);S.conq=S.conq.filter(c=>c.p<1);for(const c of ya){S.due.push(c.i);EV('casilla',c.i);if(pl('esp')&&R()<.35){const w=vec(c.i).filter(libre);if(w.length)toma(w[R()*w.length|0],1)}}
  tExp+=dt*pr('exp')*efi();if(tExp>8){tExp=0;const w=cerca();if(w>=0)toma(w)}}
 if(S.f==3){const f=S.fl,t=S.rep.x+S.rep.c+S.rep.e,n=t?(.4+f.c*crece())*dt/t:0;for(const i in f)f[i]+=n*S.rep[i];
  S.sis=Math.min(UNI,S.sis+f.x*.05*(pl('vel')?2:1)*dt*(1-S.sis/UNI/1.05));S.bor=S.sis<30?0:S.sis*.16*(ley('borrado')?2:1)*(rel('goma')?.7:1);
  const d=Math.max(0,S.bor-fuerza())/(S.bor+1);if(d){const q=1-d*.07*dt;f.x*=q;f.c*=q;S.sis=Math.max(1,S.sis*(1-d*.03*dt))}
  if(S.sis>=UNI*.97){S.sis=UNI;S.fin=1;EV('fin')}}}
// Mejor casilla vecina: si falta energía busca desierto; si no, bosque
function cerca(){const w=S.ter.map((_,i)=>i).filter(libre),o=enU()>enD()*.85?'dbcm':'bcdm';return w.length?w.sort((a,b)=>o.indexOf(S.ter[a])-o.indexOf(S.ter[b]))[0]:-1}
const toque=()=>(1+.05*prod())*(1+2*rel('dedal'))*(ley('manual')?5:1);
function hacer(){if(S.fin)return 0;const n=toque();S.st+=n;S.tot+=n;return n}
// Pulso: una marca barre la memoria y hay que pararla dentro de la zona
const PU={t:0,z:.4,esp:0},puX=()=>{const a=PU.t*.55%2;return a<1?a:2-a};
function pulso(){if(PU.esp>0)return null;const d=Math.abs(puX()-PU.z),g=d<.03?3:d<.09?1:0,c=g*Math.max(6,cods()*18);PU.esp=8;S.cod+=c;PU.z=.12+R()*.76;return[g,c]}
// ---------- Cuaderno de universos ----------
const REL={goma:['Goma mordida','Los Borradores son un 30 % más débiles.'],taza:['Taza sin fondo','Un 50 % más de ciclos.'],llave:['Llave de la papelera','Un encargo más a la vez y un 50 % más de pago.'],enchufe:['Enchufe imposible','El doble de energía.'],dedal:['Dedal de bronce','Fabricar a mano rinde el triple.'],avion:['Avión del recreo','La flota crece un 25 % más deprisa.'],lupa:['Lupa rajada','Un 60 % más de código.'],rodillo:['Rodillo tatuado','Las máquinas rinden un 60 % más.'],calen:['Calendario de trece meses','Las casillas cuestan un 30 % menos.']};
const LEY={origen:['Universo de origen','Sin reglas raras.'],apagon:['Universo a media luz','Un 40 % menos de energía. Los encargos pagan el doble.'],estrecho:['Universo estrecho','Un 40 % menos de memoria. El doble de ciclos.'],listo:['Universo espabilado','La Mente aprende el doble de rápido y despierta el doble de sospechas.'],borrado:['Universo borroso','El doble de Borradores. La flota crece un 40 % más deprisa.'],marea:['Universo inundado','Mucho más mar. Las casillas cuestan un 30 % menos.'],manual:['Universo artesano','Fabricar a mano rinde cinco veces más. Las cortadoras, la mitad.']};
// Mapa de 5 páginas con 1, 2 o 3 universos por página. Cambia en cada cuaderno.
const MAPA=[1,2,3,3,2];
const nodo=(c,j)=>{const L=Object.keys(LEY).slice(1),Q=Object.keys(REL),n=MAPA.slice(0,c).reduce((a,b)=>a+b,0)+j-1;return c?{ley:L[(n*5+S.cuad)%L.length],rel:Q[(n*4+S.cuad)%Q.length]}:{ley:'origen'}};
const salidas=()=>{const c=S.ruta.length+1;if(c>=MAPA.length)return[];const p=S.ruta.length?S.ruta[S.ruta.length-1]:0,o=[];for(let j=0;j<MAPA[c];j++)if(Math.abs(j/(MAPA[c]-1)-(MAPA[c-1]>1?p/(MAPA[c-1]-1):.5))<=.5)o.push(j);return o};
const FIN={escribir:['Escribir','Por fin dicen algo.'],blanco:['Seguir en blanco','Todo cabe todavía.'],soltar:['Despegarse','El universo recupera sus colores.'],paz:['Firmar con los Borradores','Media página para cada uno.']};
function renacer(j){const a=S,vuelta=j<0,n=vuelta?null:nodo(a.ruta.length+1,j);S=nuevo();S.cuad=a.cuad+(vuelta?1:0);S.ruta=vuelta?[]:[...a.ruta,j];S.rel={...a.rel};if(n){S.ley=n.ley;S.rel[n.rel]=1}S.finales=a.finales;S.ciclo=a.ciclo+1;S.frase=a.frase;S.son=a.son;EV('nuevo')}
function ausencia(s){s=Math.min(s,28800)*.5;if(s<20||S.fin)return 0;const a=S.tot,q=S.f==3?Math.min(s,240):s,E=EV;EV=e=>e=='fin'&&0;for(let i=0;i<1200;i++)paso(q/1200);EV=E;return S.tot-a}
function cargar(o){const b=nuevo();if(!o||!(o.f>=1&&o.f<=3))return 0;for(const i in b)if(i in o&&typeof o[i]==typeof b[i]&&Array.isArray(o[i])==Array.isArray(b[i]))b[i]=o[i];if(!LEY[b.ley])b.ley='origen';S=b;return 1}
