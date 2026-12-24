/* ---------- utilidades, persistencia y texturas ---------- */
var ST={c:{},p:{},ly:{}};
try{var raw=JSON.parse(localStorage.getItem('mcapp1'));if(raw){ST.c=raw.c||{};ST.p=raw.p||{};ST.ly=raw.ly||{}}}catch(e){}
function save(){try{localStorage.setItem('mcapp1',JSON.stringify(ST))}catch(e){}}
function rnd(s){return function(){s=(s*9301+49297)%233280;return s/233280}}
function px(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function col(b,v){return 'rgb('+Math.round(b[0]+v)+','+Math.round(b[1]+v)+','+Math.round(b[2]+v)+')'}
var BS={A:[150,155,160],B:[190,192,196],T:[140,100,64],M:[200,160,100],H:[110,170,70],F:[60,130,50],W:[78,52,30],D:[66,43,20],O:[110,78,44],Y:[214,176,64],R:[135,92,52],C:[238,178,206],G:[150,176,140],V:[135,135,140]};
function tex(c,t,x,y,s,seed){var n=8,p=s/n,r=rnd(seed||3),b=BS[t],i,j,k,d='rgba(0,0,0,0.28)';
for(i=0;i<n;i++)for(j=0;j<n;j++)px(c,x+i*p,y+j*p,p+0.5,p+0.5,col(b,(r()-0.5)*26));
if(t=='B'||t=='G'){px(c,x,y+3*p,s,p*0.7,d);px(c,x,y+7*p,s,p*0.7,d);for(j=0;j<3;j++){px(c,x+3*p,y+j*p,p*0.7,p,d);px(c,x+6*p,y+(4+j)*p,p*0.7,p,d)}}
if(t=='G'){for(k=0;k<9;k++)px(c,x+Math.floor(r()*8)*p,y+Math.floor(r()*8)*p,p,p,'rgba(50,120,40,0.55)')}
if(t=='V'){for(k=0;k<10;k++)px(c,x+Math.floor(r()*8)*p,y+Math.floor(r()*8)*p,p,p,'rgba(0,0,0,0.25)')}
if(t=='A'){for(k=0;k<7;k++)px(c,x+Math.floor(r()*7)*p,y+Math.floor(r()*7)*p,2*p,p,'rgba(0,0,0,0.22)')}
if(t=='T'){for(k=0;k<8;k++)px(c,x+Math.floor(r()*8)*p,y+Math.floor(r()*8)*p,p,p,'rgba(210,210,210,0.55)')}
if(t=='M'){px(c,x,y+2*p,s,p*0.7,d);px(c,x,y+5*p,s,p*0.7,d);px(c,x+4*p,y,p*0.7,2*p,d);px(c,x+p,y+3*p,p*0.7,2*p,d);px(c,x+6*p,y+6*p,p*0.7,2*p,d)}
if(t=='H'){for(k=0;k<8;k++)px(c,x+Math.floor(r()*8)*p,y+Math.floor(r()*8)*p,p,p,'rgba(0,60,0,0.25)')}
if(t=='F'){for(k=0;k<9;k++)px(c,x+Math.floor(r()*8)*p,y+Math.floor(r()*8)*p,p,p,'rgb(236,140,182)')}
if(t=='C'){for(k=0;k<10;k++)px(c,x+Math.floor(r()*8)*p,y+Math.floor(r()*8)*p,p,p,'rgba(255,255,255,0.55)')}
if(t=='W'){px(c,x+p,y,p*0.8,s,'rgba(0,0,0,0.3)');px(c,x+4*p,y,p*0.8,s,'rgba(0,0,0,0.25)');px(c,x+6*p,y,p*0.8,s,'rgba(0,0,0,0.3)')}
if(t=='D'){px(c,x,y+2*p,s,p*0.7,d);px(c,x,y+5*p,s,p*0.7,d)}
if(t=='O'){px(c,x+p,y+p,6*p,6*p,'rgba(0,0,0,0.15)');px(c,x+3*p,y+3*p,2*p,2*p,'rgba(255,255,255,0.15)')}
if(t=='Y'){px(c,x,y+2*p,s,p*0.8,d);px(c,x,y+6*p,s,p*0.8,d)}
if(t=='R'){px(c,x,y+p,s,p,'rgba(0,0,0,0.35)');px(c,x,y+6*p,s,p,'rgba(0,0,0,0.35)')}
c.strokeStyle='rgba(0,0,0,0.4)';c.lineWidth=1;c.strokeRect(x+0.5,y+0.5,s-1,s-1)}
var SWL=[];function sw(it){SWL.push(it);return '<canvas class="ic sw" width="28" height="28" data-i="'+(SWL.length-1)+'" style="width:28px;height:28px;border-width:1px"></canvas>'}
function paintSw(){document.querySelectorAll('canvas.sw').forEach(function(c){var it=SWL[+c.dataset.i],g=c.getContext('2d');if(it.t)tex(g,it.t,0,0,28,5);else{px(g,0,0,28,28,it.c||'#888');g.strokeStyle='rgba(0,0,0,.4)';g.strokeRect(.5,.5,27,27)}})}
function toast(t){var e=document.getElementById('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(function(){e.style.display='none'},2400)}

/* ---------- mapa del hábitat (canal) ---------- */
function isW(u,v){return (u>=2&&u<=4&&v>=7&&v<=17)||(u>=20&&u<=22&&v>=7&&v<=17)||(u>=5&&u<=19&&v>=15&&v<=17)}
function inDeck(u,v){return u>=10&&u<=14&&v>=14&&v<=18}
function bank(u,v){if(inDeck(u,v)||isW(u,v))return 0;if((u==1||u==23)&&v>=7&&v<=17)return 1;if(v==18&&u>=1&&u<=23)return 1;if((u==5||u==19)&&v>=7&&v<=14)return 2;if(v==14&&u>=5&&u<=19)return 2;if(v==6&&((u>=2&&u<=4)||(u>=20&&u<=22)))return 3;return 0}
function isFence(u,v){if(v==19&&u>=10&&u<=14)return false;return u==0||u==24||v==0||v==19}
function isPath(u,v){return u>=11&&u<=13&&v>=8&&v<=13}
var NW=0,B1=0,B2=0,B3=0,NF=0,u0,v0;
for(u0=0;u0<25;u0++)for(v0=0;v0<20;v0++){if(isW(u0,v0))NW++;var bb=bank(u0,v0);if(bb==1)B1++;if(bb==2)B2++;if(bb==3)B3++;if(isFence(u0,v0))NF++}
var NB=B1+B2+B3;
function plan(cv,stage,all,s){if(!cv)return;var g=cv.getContext('2d'),u,v;s=s||11;
px(g,0,0,cv.width,cv.height,'#12151d');
for(u=0;u<25;u++)for(v=0;v<20;v++){var f='#2f4b2a';
if(u>=6&&u<=18&&v>=1&&v<=7&&(all||stage>=2))f='#6b5d4c';
if(isW(u,v)){if(!all&&stage==3)f='#4b3722';else if(!all&&stage==4)f='#5a606e';else if(all||stage>=5)f='#2e6ea6'}
if(bank(u,v)&&(all||stage>=4))f='#566957';
if(inDeck(u,v)&&(all||stage>=6))f='#7a5630';
if(isFence(u,v)&&(all||stage>=7))f='#4d341f';
if(isPath(u,v)&&(all||stage>=8))f='#7d7262';
if(!all&&stage==2&&(u==0||u==24)&&(v==0||v==19))f='#f0c85a';
g.fillStyle=f;g.fillRect(u*s,v*s,s,s);g.strokeStyle='rgba(0,0,0,0.35)';g.strokeRect(u*s+0.5,v*s+0.5,s-1,s-1)}
g.fillStyle='#3b2716';g.fillRect(10*s,19*s,s,s);g.fillRect(14*s,19*s,s,s)}
var PR=['PGGGP','HBABH','FATAF','FBBAH','LTABL','HMMMF','FABTH','HBTAF','LAABL','FMMMH','FTBAF','HATBF','LBABL'],PM={P:'A',G:'A',H:'H',F:'H',L:'H',A:'A',B:'B',T:'T',M:'M'};
function pathPlan(cv){if(!cv)return;var g=cv.getContext('2d');PR.forEach(function(r,i){for(var j=0;j<5;j++)tex(g,PM[r[j]],j*20,i*20,20,i*7+j+1)})}

/* ---------- guía A: camino y entrada ---------- */
var GA=[
{t:'Marcar y excavar el terreno',i:'Dibuja el área de entrada (5 × 13 de camino útil) y retira 1 bloque de pasto donde irá el camino al ras del suelo.',v3:0,tk:['Elige el lugar a unos 5 bloques de tu casa.','Cuenta 5 de ancho y 13 de largo, y pon 1 antorcha en cada esquina (4 en total).','Excava 1 bloque de profundidad en la fila 0 (5 de ancho) y en el camino central (3 × 12) para que quede al ras del suelo.'],b:[{n:'Antorcha',q:4,c:'#ffcf5a',nt:'1 en cada esquina'},{n:'Pala',q:1,c:'#8a8a8a',tool:1}],med:['Camino útil: 5 × 13 (visor 3D: 7 × 15)','Excavación: 41 bloques (-1 de profundidad)','Antorchas: 4']},
{t:'El camino',i:'Rellena la zanja excavada con bloques. Copia el plano de abajo.',path:1,v3:1,tk:['Fila 0: pon adoquín en los 5 bloques.','Filas 5 y 9: pon tablas de abeto en los 3 bloques del centro (6 en total).','Las otras 10 filas del camino: mezcla 12 adoquín, 12 ladrillos de piedra y 6 tierra gruesa, copiando el plano.'],b:[{n:'Adoquín',q:17,t:'A',nt:'5 en la fila 0 + 12 en el camino'},{n:'Ladrillos de piedra',q:12,t:'B'},{n:'Tierra gruesa',q:6,t:'T'},{n:'Tablas de abeto',q:6,t:'M',nt:'filas 5 y 9'}],med:['Fila 0: 5 bloques de ancho','Camino: 3 de ancho × 12 de largo = 36 bloques','Altura: 0, queda al ras del suelo']},
{t:'Los dos postes',i:'Son 2 postes en la fila 0, uno en cada extremo.',lay:1,v3:6,tk:['En la fila 0, en el bloque de la izquierda y en el de la derecha, pon 1 ladrillo de piedra en cada uno (2).','Sobre cada ladrillo sube 4 troncos de roble oscuro (8 en total). Cada poste queda de 5 bloques de alto.'],b:[{n:'Ladrillos de piedra',q:2,t:'B',nt:'1 por poste'},{n:'Tronco de roble oscuro',q:8,t:'W',nt:'4 por poste'}],med:['Postes: 2, de 5 bloques de alto','Cada poste: 1 ladrillo + 4 troncos','Paso libre: 3 bloques entre postes']},
{t:'Vigas y tapa',i:'La parte de arriba del torii.',lay:1,v3:8,tk:['Viga baja: entre los postes, a la altura del bloque 4, pon 3 tablas de roble oscuro.','Viga larga: encima de los postes (bloque 6) pon 7 tablas de roble oscuro en fila. Sobresale 1 bloque a cada lado.','Tapa: sobre la viga larga pon losas de roble oscuro, 7 de ancho por 3 de fondo (21).'],b:[{n:'Tablas de roble oscuro',q:10,t:'D',nt:'3 viga baja + 7 viga larga'},{n:'Losa de roble oscuro',q:21,c:'#3a2410',nt:'7 × 3'}],med:['Viga baja: 3 tablas, bloque 4','Viga larga: 7 tablas, bloque 6','Tapa: 7 × 3 = 21 losas','Alto total: 6 bloques']},
{t:'Portones y linternas',i:'Esto cierra la entrada y la ilumina.',lay:1,v3:5,tk:['En la fila 0, entre los postes, pon 3 portones de abeto en el suelo.','Cuelga 1 linterna debajo de la viga baja a la izquierda del centro y otra a la derecha (2).','Prueba abrir y cerrar los portones. Déjalos siempre cerrados.'],b:[{n:'Portón de abeto',q:3,c:'#7a5a30'},{n:'Linterna',q:2,c:'#ffd54a',nt:'colgante'}],med:['Portones: 3, de 1 bloque de ancho','Linternas colgantes: 2']},
{t:'Decoración de la entrada',i:'Los detalles que la hacen ver bonita y antigua.',lay:1,v3:10,tk:['Pon 3 alfombras de musgo sobre las losas, separadas.','En la esquina izquierda de arriba, pon 2 hojas de cerezo en fila y 1 encima de una (3).','Pega 8 enredaderas en los postes y en la viga, y déjalas colgar.'],b:[{n:'Alfombra de musgo',q:3,c:'#5f9a32'},{n:'Hojas de cerezo',q:3,t:'C'},{n:'Enredaderas',q:8,c:'#4f8f3a'}],med:['Musgo: 3 alfombras','Hojas de cerezo: 3 bloques','Enredaderas: 8']},
{t:'Farolas y azaleas',i:'Los bordes del camino. Cuenta las filas desde la entrada (fila 0).',v3:3,tk:['Farolas de piedra (6): en las filas 4, 8 y 12, una a la izquierda y otra a la derecha del camino.','Cada farola es 1 muro de ladrillos de piedra con 1 linterna encima.','Azaleas floridas (8): a la izquierda en las filas 2, 6, 9 y 10; a la derecha en las filas 2, 5, 10 y 11. Ponlas sobre el pasto.'],b:[{n:'Muro de ladrillos de piedra',q:6,t:'B'},{n:'Linterna',q:6,c:'#ffd54a',nt:'sobre cada muro'},{n:'Azalea florida',q:8,t:'F'}],med:['Farolas: 6 (filas 4, 8 y 12)','Cada farola: muro + linterna','Azaleas: 8, 1 de alto']},
{t:'Bebedero, heno y barril',i:'Detalles finales alineados con el modelo 3D (cuadrícula 7 × 15 de la entrada).',v3:3,tk:['Bebedero: en el borde izquierdo junto al hábitat (B5 en el plano 3D), pon 1 caldero y llénalo de agua.','Heno: en el borde derecho junto al hábitat (F5 en el plano 3D), pon 2 fardos de heno, uno sobre otro.','Barril: en el borde derecho más abajo (F9 en el plano 3D).'],b:[{n:'Caldero',q:1,c:'#4a4a4a'},{n:'Cubo de agua',q:1,c:'#3f76e4',tool:1},{n:'Fardo de heno',q:2,t:'Y'},{n:'Barril',q:1,t:'R'}],med:['Bebedero: B5 (izquierda, 1 bloque)','Heno: F5 (derecha, 2 de alto)','Barril: F9 (derecha)']}];

/* ---------- guía B: canal, puente y valla ---------- */
var GB=[
{t:'Marcar el hábitat',i:'Marca el rectángulo grande, del lado opuesto a tu casa, pegado a la fila 0 de la entrada.',plan:2,v3:0,tk:['La entrada del camino queda en el centro del lado de abajo (bloque 13 de 25).','Cuenta 25 bloques de ancho y 20 hacia atrás (alejándote del camino).','Pon 1 antorcha en cada esquina (4 en total).'],b:[{n:'Antorcha',q:4,c:'#ffcf5a',nt:'1 en cada esquina'}],med:['Ancho: 25 bloques','Fondo: 20 bloques','Suelo total: 25 × 20 = 500 bloques']},
{t:'Cavar el canal',i:'Cava el canal en forma de U, de 2 bloques de profundidad (verás las cotas exactas en Capa 0: Excavación).',plan:3,v3:0,tk:['Canal izquierdo: 3 de ancho × 11 de largo. Deja 2 bloques libres hasta la valla izquierda y 7 hasta la de atrás.','Canal derecho: igual, 3 × 11, a 2 bloques de la valla derecha.','Canal del frente: 3 de ancho entre los dos canales, 15 de largo, dejando 1 bloque libre antes del borde de adelante.','Revisa que tenga 2 bloques de profundidad en todos lados.'],b:[{n:'Pala',q:1,c:'#8a8a8a',tool:1}],med:['Canal izq/der: 3 × 11 cada uno','Canal frente: 15 × 3','Profundidad: 2 bloques (-2)','Volumen: '+(NW*2)+' bloques de tierra']},
{t:'Fondo y orillas',i:'Grava en el fondo y orillas de piedra musgosa. Deja 5 bloques libres frente a la entrada para el puente.',plan:4,v3:1,tk:['Fondo: grava en todo el canal ('+NW+' bloques).','Orilla de afuera, 1 de ancho: izquierda 11, derecha 11, frente 18 (9 a cada lado del puente) = '+B1+'.','Orilla de adentro: izquierda 8, derecha 8, frente 8 (4 a cada lado del puente) = '+B2+'.','Tapas de atrás: 3 bloques cerrando cada canal ('+B3+' en total).'],b:[{n:'Grava',q:NW,t:'V',nt:'fondo'},{n:'Ladrillos de piedra musgosos',q:NB,t:'G',nt:B1+' afuera + '+B2+' adentro + '+B3+' tapas'}],med:['Fondo: '+NW+' de grava','Orilla afuera: '+B1,'Orilla adentro: '+B2,'Tapas: '+B3]},
{t:'Agua y plantas',i:'Llena el canal y ponle plantas para que se vea natural.',plan:5,v3:2,tk:['Con el cubo pon agua en cada bloque de arriba del canal: baja sola hasta el fondo. Truco: haz 2 fuentes juntas y el cubo da agua infinita.','Nenúfares: 8 sobre el agua, repartidos.','Bambú: 6 en el pasto junto a las orillas de adentro (3 a la izquierda, 3 a la derecha).'],b:[{n:'Cubo de agua',q:1,c:'#3f76e4',tool:1},{n:'Nenúfar',q:8,c:'#3d8f3a'},{n:'Bambú',q:6,c:'#6aa84f'}],med:['Agua: 2 bloques de profundidad','Nenúfares: 8','Bambú: 6']},
{t:'El puente',i:'Cruza el canal del frente, justo frente a la entrada. Es de 5 × 5 y los 3 del centro son el paso.',plan:6,v3:6,tk:['Cubierta: 25 tablas de roble oscuro (5 de ancho × 5 de largo), cubriendo las 2 orillas y los 3 bloques de agua.','Postes del lado del hábitat: en las 2 esquinas de adentro pon 2 troncos desollados uno sobre otro (4 troncos) y 1 linterna encima de cada poste.','Barandas: 4 vallas por lado, en el borde, desde el poste hasta la entrada (8). Deja libres los 3 del centro.'],b:[{n:'Tablas de roble oscuro',q:25,t:'D',nt:'5 × 5'},{n:'Tronco de roble oscuro desollado',q:4,t:'W'},{n:'Valla de roble oscuro',q:8,c:'#4a2f14',nt:'4 por lado'},{n:'Linterna',q:2,c:'#ffd54a'}],med:['Cubierta: 5 × 5 = 25','Paso libre: 3 de ancho','Postes: 2 de 2 bloques + linterna','Barandas: 8 vallas']},
{t:'La valla exterior',i:'Cierra todo el hábitat con vallas, dejando el hueco de la entrada.',plan:7,v3:5,tk:['Lado izquierdo: 20 vallas. Lado derecho: 20 vallas.','Lado de atrás: 23 vallas entre las dos esquinas.','Lado de adelante: 9 a la izquierda y 9 a la derecha de la entrada. Total: '+NF+'.','Pon 1 linterna encima de la valla de cada esquina (4).'],b:[{n:'Valla de roble oscuro',q:NF,c:'#4a2f14',nt:'20 + 20 + 23 + 18'},{n:'Linterna',q:4,c:'#ffd54a',nt:'esquinas'}],med:['Perímetro: 86 menos 5 entrada','Vallas: '+NF,'Altura: 1 bloque + linternas']},
{t:'Camino interior',i:'Del puente hasta donde irá el pabellón: 3 de ancho por 6 de largo.',plan:8,v3:3,tk:['Empieza justo después del puente, en el centro, y sigue hacia atrás 6 filas de 3 bloques.','Mezcla 6 adoquín, 6 ladrillos de piedra y 6 tierra gruesa, 1 de cada uno por fila.','Deja el resto del patio con pasto: ahí irán las gallinas.'],b:[{n:'Adoquín',q:6,t:'A'},{n:'Ladrillos de piedra',q:6,t:'B'},{n:'Tierra gruesa',q:6,t:'T'}],med:['Camino: 3 × 6 = 18 bloques','Altura: 0, al ras del suelo']}];

/* ---------- pabellón estilo pagoda: modelo por capas ---------- */
var PW=15,PD=9,PH=10,PX=[];
(function(){var y,z,x;for(y=0;y<PH;y++){PX[y]=[];for(z=0;z<PD;z++){PX[y][z]=[];for(x=0;x<PW;x++)PX[y][z][x]='.'}}
function set(x,y,z,t){PX[y][z][x]=t}
var pl=[1,4,7,10,13],xs=[2,3,5,6,8,9,11,12];
for(z=1;z<=7;z++)for(x=1;x<=13;x++)set(x,0,z,(x==1||x==13||z==1||z==7)?'B':'T');
for(y=1;y<=4;y++)pl.forEach(function(x){set(x,y,1,'O');set(x,y,7,'O')});
for(y=1;y<=3;y++)xs.forEach(function(x){set(x,y,1,'D')});
for(z=2;z<=6;z++){set(1,1,z,'F');set(13,1,z,'F')}
[4,6,8,10,12].forEach(function(x){set(x,1,2,'Y')});set(2,1,2,'K');
xs.forEach(function(x){set(x,4,1,'D');set(x,4,7,'D')});for(z=2;z<=6;z++){set(1,4,z,'D');set(13,4,z,'D')}
[3,6,9].forEach(function(x){set(x,3,7,'L')});
[[0,0],[14,0],[0,8],[14,8]].forEach(function(c){set(c[0],4,c[1],'L')});
function ring(y,k,t){for(z=k;z<=PD-1-k;z++)for(x=k;x<=PW-1-k;x++)if(x==k||x==PW-1-k||z==k||z==PD-1-k)set(x,y,z,t)}
ring(5,0,'E');ring(6,1,'E');ring(7,2,'E');
for(z=3;z<=5;z++)for(x=3;x<=11;x++)set(x,8,z,'P');
[[4,3],[9,3],[5,5],[11,5]].forEach(function(c){set(c[0],8,c[1],'M')});
for(x=4;x<=10;x++)set(x,9,4,'Z');set(7,9,4,'M');
[[0,0],[14,0],[0,8],[14,8]].forEach(function(c){set(c[0],6,c[1],'Z')})})();
var PN={B:'Ladrillos de piedra',T:'Tierra gruesa',O:'Tronco de roble oscuro',D:'Tablas de roble oscuro',F:'Valla de roble oscuro',Y:'Fardo de heno',K:'Cofre de huevos',L:'Linterna',E:'Escaleras de ladrillos de pizarra profunda',P:'Ladrillos de pizarra profunda',Z:'Losa de ladrillos de pizarra profunda',M:'Bloque de musgo'};
var PC={B:'#bfc1c4',T:'#8c6440',O:'#4e341e',D:'#5a3a22',F:'#6b4423',Y:'#d6b040',K:'#9a6a35',L:'#ffd54a',E:'#5d6470',P:'#474c56',Z:'#6a717e',M:'#5f9a32'};
var PT={B:'B',T:'T',O:'W',D:'D',Y:'Y'};
function pit(t,q,nt){var o={n:PN[t],q:q,nt:nt};if(PT[t])o.t=PT[t];else o.c=PC[t];return o}
function pcnt(ls,ts){var n=0;ls.forEach(function(L){for(var z=0;z<PD;z++)for(var x=0;x<PW;x++)if(ts.indexOf(PX[L-1][z][x])>=0)n++});return n}
function pitems(ls,ts){var o=[];ts.split('').forEach(function(t){var q=pcnt(ls,t);if(q)o.push(pit(t,q))});return o}
var c1B=pcnt([1],'B'),c1T=pcnt([1],'T'),cO=pcnt([2,3,4],'O'),cD=pcnt([2,3,4],'D'),cF=pcnt([2],'F'),cY=pcnt([2],'Y'),cO5=pcnt([5],'O'),cD5=pcnt([5],'D'),cL4=pcnt([4],'L'),cL5=pcnt([5],'L'),cE6=pcnt([6],'E'),cE7=pcnt([7],'E'),cZ7=pcnt([7],'Z'),cE8=pcnt([8],'E'),cP9=pcnt([9],'P'),cM9=pcnt([9],'M'),cZ10=pcnt([10],'Z'),cM10=pcnt([10],'M');
var GC=[
{t:'Marcar y base de piedra',i:'Excava 1 bloque en un rectángulo de 13 × 7 (aleros de 15 × 9 en el techo), pegado a la valla de atrás.',v3:1,tk:['Marca y excava 1 bloque en un rectángulo de 13 de ancho por 7 de fondo, pegado a la valla de atrás.','Borde: pon ladrillos de piedra en todo el contorno ('+c1B+' bloques).','Piso: rellena el centro con tierra gruesa ('+c1T+' bloques).'],b:pitems([1],'BT'),med:['Base: 13 × 7 (techo 15 × 9)','Altura: Nivel 0 (-1 excavado)','Ladrillos de piedra: '+c1B,'Tierra gruesa: '+c1T]},
{t:'Pilares y paredes',i:'Los 10 pilares suben primero 3 bloques. El cuarto tronco va en el paso de las vigas.',v3:4,tk:['Pilares: sobre el borde de piedra, 5 en el frente y 5 en el fondo, en las columnas 1, 4, 7, 10 y 13. Sube 3 troncos de roble oscuro en cada uno ('+cO+').','Pared de atrás: entre los pilares de atrás pon tablas de roble oscuro, 3 de alto ('+cD+').','Lados: entre los pilares de las esquinas pon vallas de roble oscuro, 1 de alto, 5 por lado ('+cF+').'],b:pitems([2,3,4],'OD').concat(pitems([2],'F')),med:['Pilares: 10 (4 de alto total)','Pared atrás: 8 × 3','Lados: vallas de 1 de alto']},
{t:'Nidos y cofre',i:'El interior: donde las gallinas ponen huevos y donde los guardas.',v3:2,tk:['Nidos: en la fila pegada a la pared de atrás, pon '+cY+' fardos de heno, en las columnas 4, 6, 8, 10 y 12.','Cofre de huevos: pon 1 cofre en la esquina izquierda de atrás (columna 2).'],b:pitems([2],'YK'),med:['Nidos: '+cY+' fardos de heno','Cofre: 1 (columna 2)']},
{t:'Vigas y linternas',i:'Aquí termina la estructura de madera.',v3:5,tk:['Cuarto tronco: sube 1 tronco más en cada uno de los 10 pilares ('+cO5+').','Vigas: entre los pilares, arriba del frente, del fondo y de los dos lados, pon tablas de roble oscuro ('+cD5+').','Linternas del frente: cuelga '+cL4+' linternas debajo de la viga del frente, en las columnas 3, 6 y 9.'],b:pitems([5],'OD').concat(pitems([4],'L')),med:['Pilares: 4 bloques de alto','Vigas: '+cD5+' tablas (altura 5)','Linternas frente: '+cL4]},
{t:'Techo: aleros',i:'El techo de pagoda con tejas de pizarra profunda. Las escaleras van con la parte alta hacia adentro.',v3:7,tk:['Alero (capa 6): rodea todo con escaleras, 1 bloque afuera de los pilares: un rectángulo de 15 × 9 ('+cE6+' escaleras).','Segundo anillo (capa 7): 13 × 7, 1 bloque hacia adentro y 1 más arriba ('+cE7+' escaleras).','Puntas de pagoda: pon 1 losa encima de cada esquina del alero ('+cZ7+' losas).','Linternas de las esquinas: cuelga '+cL5+' linternas debajo de las 4 esquinas del alero.'],b:pitems([6,7],'EZ').concat(pitems([5],'L')),med:['Alero: 15 × 9 bloques','Segundo anillo: 13 × 7','Linternas esquina: '+cL5]},
{t:'Techo: parte alta',i:'Cierra el techo y ponle el musgo.',v3:10,tk:['Tercer anillo (capa 8): 11 × 5, otro bloque hacia adentro y arriba ('+cE8+' escaleras).','Tapa (capa 9): rellena el centro de 9 × 3 con ladrillos de pizarra profunda ('+cP9+') y mezcla '+cM9+' bloques de musgo.','Punta (capa 10): pon '+cZ10+' losas en fila al centro y 1 bloque de musgo en el medio.'],b:pitems([8,9,10],'EPZM'),med:['Tercer anillo: 11 × 5','Tapa: 9 × 3','Punta: 7 de largo','Alto total: 10 capas']}];

/* ---------- modelos 3D + datos genéricos de excavación (M.dig) ---------- */
function newGrid(W,D,H){var X=[],y,z,x;for(y=0;y<H;y++){X[y]=[];for(z=0;z<D;z++){X[y][z]=[];for(x=0;x<W;x++)X[y][z][x]='.'}}return X}
function newDig(W,D){var G=[],z,x;for(z=0;z<D;z++){G[z]=[];for(x=0;x<W;x++)G[z][x]=0}return G}

var MODELS={};
var PDIG=newDig(PW,PD);
for(var pz=1;pz<=7;pz++)for(var px0=1;px0<=13;px0++)PDIG[pz][px0]=1;
MODELS.p={name:'Pabellón estilo pagoda',W:PW,D:PD,H:PH,X:PX,N:PN,C:PC,ord:'BTODFYKLEPZM',ground:true,slab:'Z',back:'fila 1 = fondo (valla de atrás)',front:'fila 9 = frente (puente)',
dig:{grid:PDIG,note:'Excava 1 bloque de profundidad para asentar la base de piedra y tierra gruesa al ras del suelo.',zones:[{k:'Base del pabellón',v:'13 de ancho × 7 de largo (-1 blq)'}]},
T:[['Base de piedra y piso','Borde de ladrillos de piedra y el centro de tierra gruesa.'],['Pilares, pared y nidos','Los 10 pilares empiezan a subir. Pared de atrás, vallas a los lados, nidos de heno y el cofre.'],['Pilares y pared','Segundo tronco de cada pilar y segunda fila de la pared de atrás.'],['Pilares, pared y linternas','Tercer tronco, última fila de la pared y 3 linternas colgando del frente.'],['Vigas','Cuarto tronco y las vigas que unen los pilares. Las 4 linternas de las esquinas se cuelgan al terminar el alero.'],['Alero del techo','Anillo grande de escaleras de pizarra profunda, de 15 x 9.'],['Segundo escalón','Anillo de 13 x 7, un bloque hacia adentro y uno más arriba. Las 4 losas de las esquinas levantan la punta como pagoda.'],['Tercer escalón','Anillo de 11 x 5, otro bloque hacia adentro y arriba.'],['Techo cerrado con musgo','Relleno de 9 x 3 con ladrillos de pizarra profunda y 4 bloques de musgo.'],['Punta del techo','7 losas en fila con un bloque de musgo en el medio.']]};

var EX=newGrid(7,15,10),EDIG=newDig(7,15);
(function(){var E=[['.......','.AAAAA.','.......'],['.......','.BGGGB.','.......'],['.......','.O...O.','.......'],['.......','.OL.LO.','.......'],['.......','.ODDDO.','.......'],['.......','.O...O.','.......'],['.......','DDDDDDD','.......'],['SSSSSSS','SSSSSSS','SSSSSSS'],['.....M.','CC.M...','.....M.'],['.......','C......','.......']],j,i,r,mp={A:'A',B:'B',T:'T',M:'N'};
E.forEach(function(L,n){for(j=0;j<3;j++)for(i=0;i<7;i++)if(L[j][i]!='.')EX[n][j][i]=L[j][i]});
for(i=1;i<=5;i++)EDIG[1][i]=1;
for(r=1;r<=12;r++)for(i=1;i<=3;i++){EX[0][1+r][i+1]=mp[PR[r][i]];EDIG[1+r][i+1]=1}
[4,8,12].forEach(function(r){[1,5].forEach(function(x){EX[1][1+r][x]='U';EX[2][1+r][x]='L'})});
[2,6,9,10].forEach(function(r){EX[1][1+r][1]='F'});[2,5,10,11].forEach(function(r){EX[1][1+r][5]='F'});
EX[1][4][1]='Q';EX[1][4][5]='Y';EX[2][4][5]='Y';EX[1][8][5]='R'})();
MODELS.e={name:'Camino y entrada',W:7,D:15,H:10,X:EX,ground:true,slab:'S',back:'fila 1 = lado del hábitat',front:'fila 15 = lado de tu casa',ord:'ABTNGODSLMCUFQYR',
dig:{grid:EDIG,note:'Retira 1 bloque de pasto en la fila de entrada y el camino central antes de colocar el adoquín.',zones:[{k:'Acceso / Fila 0 (Cols B–F)',v:'5 de ancho × 1 de largo (-1 blq)'},{k:'Camino central (Cols C–E)',v:'3 de ancho × 12 de largo (-1 blq)'}]},
N:{A:'Adoquín',B:'Ladrillos de piedra',T:'Tierra gruesa',N:'Tablas de abeto',G:'Portón de abeto',O:'Tronco de roble oscuro',D:'Tablas de roble oscuro',S:'Losa de roble oscuro',L:'Linterna',M:'Alfombra de musgo',C:'Hojas de cerezo',U:'Muro de ladrillos de piedra',F:'Azalea florida',Q:'Caldero con agua',Y:'Fardo de heno',R:'Barril'},
C:{A:'#9aa0a6',B:'#bfc1c4',T:'#8c6440',N:'#c8a064',G:'#8a6a3a',O:'#4e341e',D:'#5a3a22',S:'#3a2410',L:'#ffd54a',M:'#5f9a32',C:'#ee9fc2',U:'#aeb0b4',F:'#d96fa4',Q:'#4a4a4a',Y:'#d6b040',R:'#87603a'},
T:[['Suelo: camino y fila 0','Adoquín en la fila 0 y el camino de 3 de ancho con adoquín, ladrillos, tierra y tablas de abeto.'],['Base de postes, portones y farolas','2 ladrillos de piedra, 3 portones, los muros de las 6 farolas, las azaleas, el caldero, el heno y el barril.'],['Primer tronco y linternas de farola','Primer tronco de cada poste, las 6 linternas sobre los muros y el segundo fardo de heno.'],['Segundo tronco y linternas colgantes','Segundo tronco. Las 2 linternas cuelgan debajo de la viga baja.'],['Tercer tronco y viga baja','La viga baja de 3 tablas marca el techo del paso: quedan 3 bloques libres.'],['Cuarto tronco','Los postes terminan: 5 bloques de alto en total.'],['Viga larga','7 tablas de roble oscuro. Sobresale 1 bloque a cada lado.'],['Tapa de losas','21 losas, 7 de ancho por 3 de fondo.'],['Musgo y hojas','3 alfombras de musgo y 2 hojas de cerezo.'],['Última hoja','1 hoja de cerezo encima de las otras.']]};

var HX=newGrid(25,20,6),HDIG=newDig(25,20);
(function(){var u,v,pr=['BAT','ATB','TBA','BAT','ATB','TBA'];
for(v=0;v<20;v++)for(u=0;u<25;u++){if(isW(u,v)){HX[0][v][u]='V';HX[1][v][u]='W';HDIG[v][u]=2}
var b=bank(u,v);if(b)HX[2][v][u]='G';if(inDeck(u,v))HX[2][v][u]='D';if(isPath(u,v))HX[2][v][u]=pr[13-v][u-11];if(isFence(u,v))HX[3][v][u]='F'}
[[3,9],[3,13],[21,10],[21,14],[7,16],[9,16],[15,16],[17,16]].forEach(function(c){HX[2][c[1]][c[0]]='N'});
[[6,8],[6,10],[6,12],[18,8],[18,10],[18,12]].forEach(function(c){HX[2][c[1]][c[0]]='K'});
[10,14].forEach(function(x){for(v=15;v<=18;v++)HX[3][v][x]='F';HX[3][14][x]='O';HX[4][14][x]='O';HX[5][14][x]='L'});
[[0,0],[24,0],[0,19],[24,19]].forEach(function(c){HX[4][c[1]][c[0]]='L'})})();
MODELS.h={name:'Canal, puente y valla',W:25,D:20,H:6,X:HX,ground:true,slab:'',back:'fila 1 = valla de atrás',front:'fila 20 = frente (entrada)',ord:'VWGDABTNKFOL',
dig:{grid:HDIG,note:'Excava el canal en forma de U a 2 bloques de profundidad antes de colocar la grava del fondo.',zones:[{k:'Canal izquierdo y derecho',v:'3 de ancho × 11 de largo (-2 blq)'},{k:'Canal frontal',v:'15 de ancho × 3 de largo (-2 blq)'}]},
N:{V:'Grava',W:'Agua (con el cubo)',G:'Ladrillos de piedra musgosos',D:'Tablas de roble oscuro',A:'Adoquín',B:'Ladrillos de piedra',T:'Tierra gruesa',N:'Nenúfar',K:'Bambú',F:'Valla de roble oscuro',O:'Tronco de roble oscuro desollado',L:'Linterna'},
C:{V:'#878790',W:'#3f76e4',G:'#9fb08f',D:'#5a3a22',A:'#9aa0a6',B:'#bfc1c4',T:'#8c6440',N:'#3d8f3a',K:'#6aa84f',F:'#6b4423',O:'#4e341e',L:'#ffd54a'},
T:[['Fondo del canal','Grava en todo el fondo del canal en forma de U.'],['Agua del canal','El agua llena el canal. Se pone con el cubo.'],['Superficie: orillas, puente y camino','Orillas de piedra musgosa, el puente de 5 x 5, el camino interior, los nenúfares y el bambú.'],['Vallas, barandas y primer tronco','La valla de todo el hábitat, las barandas del puente y el primer tronco de los 2 postes.'],['Segundo tronco y linternas de esquina','Segundo tronco de los postes del puente y 1 linterna sobre la valla de cada esquina.'],['Linternas del puente','1 linterna encima de cada poste del puente.']]};

(function(){for(var k in MODELS){var M=MODELS[k];M.V=[];for(var y=0;y<M.H;y++)for(var z=0;z<M.D;z++)for(var x=0;x<M.W;x++)if(M.X[y][z][x]!='.')M.V.push({x:x,y:y,z:z,t:M.X[y][z][x]})}})();

/* ---------- utilidades de excavación genéricas ---------- */
function digStats(M){
  if(!M.dig)return null;
  var g=M.dig.grid,area=0,vol=0,maxD=0,minD=99,minX=999,maxX=-1,minZ=999,maxZ=-1,byD={};
  for(var z=0;z<M.D;z++)for(var x=0;x<M.W;x++){
    var d=g[z][x]||0;
    if(d>0){
      area++;vol+=d;
      if(d>maxD)maxD=d;if(d<minD)minD=d;
      if(x<minX)minX=x;if(x>maxX)maxX=x;
      if(z<minZ)minZ=z;if(z>maxZ)maxZ=z;
      byD[d]=(byD[d]||0)+1;
    }
  }
  return {area:area,vol:vol,maxD:maxD,minD:minD==99?0:minD,w:maxX>=minX?maxX-minX+1:0,l:maxZ>=minZ?maxZ-minZ+1:0,minX:minX,maxX:maxX,minZ:minZ,maxZ:maxZ,byD:byD};
}

/* ---------- visor 3D (bloques + excavación con cotas) ---------- */
function shade(hex,f){var n=parseInt(hex.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;return 'rgb('+Math.round(r*f)+','+Math.round(g*f)+','+Math.round(b*f)+')'}
function lum(hex){var n=parseInt(hex.slice(1),16);return (((n>>16)&255)*0.3+((n>>8)&255)*0.59+(n&255)*0.11)}
function rotCoord(x,z,W,D,rot){
  if(rot==1)return {x:D-1-z,z:x};
  if(rot==2)return {x:W-1-x,z:D-1-z};
  if(rot==3)return {x:z,z:W-1-x};
  return {x:x,z:z};
}
var COLS='ABCDEFGHIJKLMNOPQRSTUVWXY';

function isoDrawDig(cv,M,rot){
  rot=((rot||0)%4+4)%4;
  var rW=(rot%2==1)?M.D:M.W,rD=(rot%2==1)?M.W:M.D;
  var c=cv.getContext('2d'),W=cv.width,H=cv.height;
  var hw=Math.max(7,Math.min(18,Math.floor((W-120)/(rW+rD)))),hh=hw/2,cb=Math.max(8,Math.round(hw*0.85));
  px(c,0,0,W,H,'#111318');
  c.strokeStyle='rgba(255,255,255,0.035)';c.lineWidth=1;
  for(var gx=0;gx<W;gx+=24){c.beginPath();c.moveTo(gx,0);c.lineTo(gx,H);c.stroke()}
  for(var gy=0;gy<H;gy+=24){c.beginPath();c.moveTo(0,gy);c.lineTo(W,gy);c.stroke()}

  var st=digStats(M),baseThick=Math.max(1.2,st.maxD+0.6);
  var ox=rD*hw+(W-(rW+rD)*hw)/2,oy=(H-((rW+rD)*hh+baseThick*cb))/2+10;
  function P(x,z,y){return [(x-z)*hw+ox,(x+z)*hh-y*cb+oy]}
  function poly(a,f,sk,lw){
    c.beginPath();c.moveTo(a[0][0],a[0][1]);
    for(var i=1;i<a.length;i++)c.lineTo(a[i][0],a[i][1]);
    c.closePath();c.fillStyle=f;c.fill();
    if(sk){c.strokeStyle=sk;c.lineWidth=lw||0.8;c.stroke()}
  }

  var RG=[],rz,rx;
  for(rz=0;rz<rD;rz++){RG[rz]=[];for(rx=0;rx<rW;rx++)RG[rz][rx]=0}
  for(var z=0;z<M.D;z++)for(var x=0;x<M.W;x++){
    var rc=rotCoord(x,z,M.W,M.D,rot);
    RG[rc.z][rc.x]=M.dig.grid[z][x]||0;
  }

  poly([P(0,rD,-baseThick),P(rW,rD,-baseThick),P(rW,rD,0),P(0,rD,0)],'#523824','rgba(0,0,0,0.45)',1);
  poly([P(rW,0,-baseThick),P(rW,rD,-baseThick),P(rW,rD,0),P(rW,0,0)],'#3e2919','rgba(0,0,0,0.45)',1);

  var minX=999,maxX=-1,minZ=999,maxZ=-1,midList=[];
  for(rz=0;rz<rD;rz++){
    for(rx=0;rx<rW;rx++){
      var d=RG[rz][rx];
      if(d===0){
        poly([P(rx,rz,0),P(rx+1,rz,0),P(rx+1,rz+1,0),P(rx,rz+1,0)],'#4b7b35','rgba(0,0,0,0.22)',0.65);
      }else{
        if(rx<minX)minX=rx;if(rx>maxX)maxX=rx;
        if(rz<minZ)minZ=rz;if(rz>maxZ)maxZ=rz;
        midList.push({x:rx,z:rz,d:d});
        var dBack=rz>0?RG[rz-1][rx]:0;
        if(dBack<d){
          poly([P(rx,rz,-d),P(rx+1,rz,-d),P(rx+1,rz,-dBack),P(rx,rz,-dBack)],'#6d4b2d','rgba(245,158,11,0.55)',0.8);
          for(var lv=dBack+1;lv<d;lv++){
            var a1=P(rx,rz,-lv),a2=P(rx+1,rz,-lv);
            c.beginPath();c.moveTo(a1[0],a1[1]);c.lineTo(a2[0],a2[1]);c.strokeStyle='rgba(245,158,11,0.45)';c.lineWidth=0.7;c.stroke();
          }
        }
        var dLeft=rx>0?RG[rz][rx-1]:0;
        if(dLeft<d){
          poly([P(rx,rz,-d),P(rx,rz+1,-d),P(rx,rz+1,-dLeft),P(rx,rz,-dLeft)],'#573a21','rgba(245,158,11,0.55)',0.8);
          for(var lv2=dLeft+1;lv2<d;lv2++){
            var b1=P(rx,rz,-lv2),b2=P(rx,rz+1,-lv2);
            c.beginPath();c.moveTo(b1[0],b1[1]);c.lineTo(b2[0],b2[1]);c.strokeStyle='rgba(245,158,11,0.45)';c.lineWidth=0.7;c.stroke();
          }
        }
        var floorCol=d>=2?'#754b22':'#8c5e31';
        poly([P(rx,rz,-d),P(rx+1,rz,-d),P(rx+1,rz+1,-d),P(rx,rz+1,-d)],floorCol,'#f59e0b',1.05);
      }
    }
  }

  c.save();c.setLineDash([4,3]);c.strokeStyle='#fbbf24';c.lineWidth=1.4;
  for(rz=0;rz<rD;rz++)for(rx=0;rx<rW;rx++){
    if(RG[rz][rx]===0)continue;
    if(rz===0||RG[rz-1][rx]===0){var p1=P(rx,rz,0),p2=P(rx+1,rz,0);c.beginPath();c.moveTo(p1[0],p1[1]);c.lineTo(p2[0],p2[1]);c.stroke()}
    if(rz===rD-1||RG[rz+1][rx]===0){var p3=P(rx,rz+1,0),p4=P(rx+1,rz+1,0);c.beginPath();c.moveTo(p3[0],p3[1]);c.lineTo(p4[0],p4[1]);c.stroke()}
    if(rx===0||RG[rz][rx-1]===0){var p5=P(rx,rz,0),p6=P(rx,rz+1,0);c.beginPath();c.moveTo(p5[0],p5[1]);c.lineTo(p6[0],p6[1]);c.stroke()}
    if(rx===rW-1||RG[rz][rx+1]===0){var p7=P(rx+1,rz,0),p8=P(rx+1,rz+1,0);c.beginPath();c.moveTo(p7[0],p7[1]);c.lineTo(p8[0],p8[1]);c.stroke()}
  }
  c.restore();

  c.fillStyle='#949ba8';c.font='600 9.5px Inter,sans-serif';c.textAlign='center';c.textBaseline='middle';
  var stepX=rW>16?2:1,stepZ=rD>16?2:1;
  for(rx=0;rx<rW;rx+=stepX){
    var lp=P(rx+0.5,rD+0.55,-baseThick*0.1);
    c.fillText(rot%2===0?COLS[rx]:(rx+1),lp[0],lp[1]+6);
  }
  for(rz=0;rz<rD;rz+=stepZ){
    var rp=P(rW+0.6,rz+0.5,-baseThick*0.1);
    c.fillText(rot%2===0?(rz+1):COLS[rz],rp[0],rp[1]+6);
  }

  if(maxX>=minX){
    var digW=maxX-minX+1,digL=maxZ-minZ+1;
    function drawBadge(pt,txt,bg,bd,fg){
      c.font='700 10px Inter,sans-serif';
      var tw=c.measureText(txt).width+14,th=20,bx=Math.max(8,Math.min(W-tw-8,pt[0]-tw/2)),by=Math.max(8,Math.min(H-th-8,pt[1]-th/2));
      c.fillStyle=bg||'#181b23';c.strokeStyle=bd||'#f59e0b';c.lineWidth=1.1;
      c.beginPath();c.roundRect(bx,by,tw,th,5);c.fill();c.stroke();
      c.fillStyle=fg||'#fde68a';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,bx+tw/2,by+th/2+0.5);
    }
    var wx1=P(minX,minZ-0.35,0.2),wx2=P(maxX+1,minZ-0.35,0.2);
    c.strokeStyle='#fbbf24';c.lineWidth=1.2;c.beginPath();c.moveTo(wx1[0],wx1[1]);c.lineTo(wx2[0],wx2[1]);c.stroke();
    drawBadge([(wx1[0]+wx2[0])/2-14,(wx1[1]+wx2[1])/2-14],'↔ Ancho: '+digW+' blq');

    var lx1=P(maxX+1.35,minZ,0.2),lx2=P(maxX+1.35,maxZ+1,0.2);
    c.strokeStyle='#fbbf24';c.lineWidth=1.2;c.beginPath();c.moveTo(lx1[0],lx1[1]);c.lineTo(lx2[0],lx2[1]);c.stroke();
    drawBadge([(lx1[0]+lx2[0])/2+28,(lx1[1]+lx2[1])/2-10],'↕ Largo: '+digL+' blq');

    var mid=midList[Math.floor(midList.length/2)];
    if(mid){
      var mp=P(mid.x+0.5,mid.z+0.5,-mid.d);
      var dTxt=st.minD===st.maxD?('-'+st.maxD+' blq'):('-'+st.minD+' a -'+st.maxD+' blq');
      drawBadge([mp[0],mp[1]],dTxt,'#291f14','#f59e0b','#fde68a');
    }
  }
}

function isoDraw(cv,M,N,ex,solo,rot){
  if(N===0&&M.dig){isoDrawDig(cv,M,rot);return}
  rot=((rot||0)%4+4)%4;
  var rW=(rot%2==1)?M.D:M.W,rD=(rot%2==1)?M.W:M.D;
  var c=cv.getContext('2d'),W=cv.width,H=cv.height;
  var hw=Math.max(7,Math.min(16,Math.floor((W-60)/(rW+rD)))),hh=hw/2,cb=hw+1,sp=ex?cb*1.45:cb;
  px(c,0,0,W,H,'#111318');
  c.strokeStyle='rgba(255,255,255,0.035)';c.lineWidth=1;
  for(var gx=0;gx<W;gx+=24){c.beginPath();c.moveTo(gx,0);c.lineTo(gx,H);c.stroke()}
  for(var gy=0;gy<H;gy+=24){c.beginPath();c.moveTo(0,gy);c.lineTo(W,gy);c.stroke()}
  var effH=Math.max(3,Math.min(M.H,N+1));
  var ox=rD*hw+(W-(rW+rD)*hw)/2,oy=effH*sp+(H-((rW+rD)*hh+effH*sp))/2+4;
  function P(x,z,yb,hg){return [(x-z)*hw+ox,(x+z)*hh-yb*sp-hg*cb+oy]}
  function poly(a,f,st){c.beginPath();c.moveTo(a[0][0],a[0][1]);for(var i=1;i<a.length;i++)c.lineTo(a[i][0],a[i][1]);c.closePath();c.fillStyle=f;c.fill();c.strokeStyle=st||'rgba(0,0,0,0.38)';c.lineWidth=st?1.5:0.6;c.stroke()}
  if(M.ground)poly([P(0,0,0,0),P(rW,0,0,0),P(rW,rD,0,0),P(0,rD,0,0)],'#233626','rgba(124,108,240,0.32)');
  var list=[];
  M.V.forEach(function(v){
    if(v.y>=N)return;
    if(solo&&v.y!=N-1)return;
    var rc=rotCoord(v.x,v.z,M.W,M.D,rot);
    list.push({x:rc.x,z:rc.z,y:v.y,t:v.t});
  });
  list.sort(function(a,b){return (a.x+a.z)-(b.x+b.z)||a.y-b.y});
  list.forEach(function(v){
    var hg=(M.slab&&M.slab.indexOf(v.t)>=0)?0.5:1,x=v.x,z=v.z,y=v.y,cur=(v.y==N-1),base=M.C[v.t],st=cur?'#b8afff':null;
    poly([P(x,z+1,y,0),P(x+1,z+1,y,0),P(x+1,z+1,y,hg),P(x,z+1,y,hg)],shade(base,0.82),st);
    poly([P(x+1,z,y,0),P(x+1,z+1,y,0),P(x+1,z+1,y,hg),P(x+1,z,y,hg)],shade(base,0.62),st);
    poly([P(x,z,y,hg),P(x+1,z,y,hg),P(x+1,z+1,y,hg),P(x,z+1,y,hg)],shade(base,1.08),st);
  });
}

function pPlanDig(cv,M){
  var s=Math.min(24,Math.floor(380/M.W)),gx=26,gy=22,c=cv.getContext('2d'),i,j;
  cv.width=Math.max(360,gx+M.W*s+16);
  cv.height=gy+M.D*s+22;
  px(c,0,0,cv.width,cv.height,'#111318');
  c.fillStyle='#949ba8';c.font='600 10.5px Inter,sans-serif';c.textAlign='center';c.textBaseline='middle';
  for(i=0;i<M.W;i++)c.fillText(COLS[i],gx+i*s+s/2,11);
  for(j=0;j<M.D;j++)c.fillText(j+1,13,gy+j*s+s/2);
  for(j=0;j<M.D;j++)for(i=0;i<M.W;i++){
    var d=M.dig.grid[j][i]||0,x=gx+i*s,y=gy+j*s;
    if(d===0){
      px(c,x,y,s,s,'#284024');
      c.strokeStyle='rgba(0,0,0,0.35)';c.lineWidth=0.8;c.strokeRect(x+0.5,y+0.5,s-1,s-1);
    }else{
      px(c,x,y,s,s,d>=2?'#4f2f12':'#6b441e');
      c.strokeStyle='#f59e0b';c.lineWidth=1;c.strokeRect(x+0.5,y+0.5,s-1,s-1);
      c.fillStyle='#fde68a';c.font='700 '+(s>=18?10:8)+'px Inter,sans-serif';
      c.fillText('-'+d,x+s/2,y+s/2+0.5);
    }
  }
  c.fillStyle='#949ba8';c.font='10.5px Inter,sans-serif';c.textAlign='left';c.fillText(M.back,gx,gy+M.D*s+13);
  c.textAlign='right';c.fillText(M.front,gx+M.W*s,gy+M.D*s+13);
}

function pPlan(cv,M,N){
  if(N===0&&M.dig){pPlanDig(cv,M);return}
  var s=Math.min(22,Math.floor(380/M.W)),gx=24,gy=20,c=cv.getContext('2d'),i,j;
  cv.width=Math.max(360,gx+M.W*s+16);
  cv.height=gy+M.D*s+20;
  px(c,0,0,cv.width,cv.height,'#ece9e0');
  c.fillStyle='#444';c.font='11px sans-serif';c.textAlign='center';c.textBaseline='middle';
  for(i=0;i<M.W;i++)c.fillText(COLS[i],gx+i*s+s/2,10);
  for(j=0;j<M.D;j++)c.fillText(j+1,11,gy+j*s+s/2);
  for(j=0;j<M.D;j++)for(i=0;i<M.W;i++){px(c,gx+i*s,gy+j*s,s,s,'rgba(120,120,120,0.08)');c.strokeStyle='rgba(120,120,120,0.35)';c.lineWidth=1;c.strokeRect(gx+i*s+0.5,gy+j*s+0.5,s-1,s-1)}
  function cells(L,al){c.globalAlpha=al;for(var j=0;j<M.D;j++)for(var i=0;i<M.W;i++){var t=M.X[L][j][i];if(t=='.')continue;px(c,gx+i*s,gy+j*s,s,s,M.C[t]);c.strokeStyle='rgba(0,0,0,0.4)';c.strokeRect(gx+i*s+0.5,gy+j*s+0.5,s-1,s-1);if(al==1){c.fillStyle=lum(M.C[t])>140?'#222':'#fff';c.font='bold '+(s>=16?11:9)+'px sans-serif';c.fillText(t,gx+i*s+s/2,gy+j*s+s/2+1)}}c.globalAlpha=1}
  if(N>1)cells(N-2,0.28);cells(N-1,1);
  c.fillStyle='#666';c.font='11px sans-serif';c.textAlign='left';c.fillText(M.back,gx,gy+M.D*s+12);c.textAlign='right';c.fillText(M.front,gx+M.W*s,gy+M.D*s+12);
}

function pCounts(M,N){var m={},t;for(var j=0;j<M.D;j++)for(var i=0;i<M.W;i++){t=M.X[N-1][j][i];if(t!='.')m[t]=(m[t]||0)+1}return m}
function chip(M,t){return '<span style="width:24px;height:24px;border-radius:6px;background:'+M.C[t]+';border:1px solid rgba(255,255,255,.2);flex-shrink:0;text-align:center;font-size:12px;font-weight:700;line-height:22px;color:'+(lum(M.C[t])>140?'#222':'#fff')+'">'+t+'</span>'}

function pLayerInfo(M,N){
  if(N===0&&M.dig){
    var st=digStats(M);
    var dTxt=st.minD===st.maxD?('-'+st.maxD+' bloque'+(st.maxD>1?'s':'')):('-'+st.minD+' a -'+st.maxD+' bloques');
    var h='<div class="gd-box-hd" style="margin-bottom:6px"><span class="gd-box-lbl">Capa 0 de '+M.H+': Excavación</span></div>'
      +'<p class="tx" style="margin:0 0 12px">'+M.dig.note+'</p>'
      +'<div class="p3-tool-box"><div><b>Pala recomendada · '+st.vol+' bloques</b><span>Retira tierra y pasto antes de colocar la Capa 1</span></div></div>'
      +'<div style="margin-top:10px">';
    (M.dig.zones||[]).forEach(function(z){
      h+='<div class="p3-dig-row"><span>'+z.k+'</span><b>'+z.v+'</b></div>';
    });
    h+='<div class="p3-dig-row"><span>Profundidad</span><b>'+dTxt+'</b></div>'
      +'<div class="p3-dig-row"><span>Superficie / Volumen</span><b>'+st.area+' m² · '+st.vol+' bloques</b></div>'
      +'</div>'
      +'<button type="button" class="p3-next-btn" onclick="setLy(1)">Siguiente: Colocar Capa 1 →</button>';
    return h;
  }
  var m=pCounts(M,N),h='<div class="gd-box-hd" style="margin-bottom:6px"><span class="gd-box-lbl">Capa '+N+' de '+M.H+': '+M.T[N-1][0]+'</span></div>'
    +'<p class="tx" style="margin:0 0 10px">'+M.T[N-1][1]+'</p>',tot=0;
  Object.keys(m).forEach(function(t){if(t!='W')tot+=m[t];h+='<div class="bl">'+chip(M,t)+'<span class="grow">'+M.N[t]+'</span><b>x '+m[t]+'</b></div>'});
  return h+'<div class="tot">Total de la capa: '+tot+' bloques</div>';
}

var ANG=['0° (N)','90° (E)','180° (S)','270° (O)'];
function toggleLayerDone(){
  var k=V.m+':'+V.ly;
  ST.ly[k]=!ST.ly[k];save();updP3d();
  toast(ST.ly[k]?'Capa marcada como lista':'Marca quitada');
}
function updP3d(){
  var M=MODELS[V.m],minL=M.dig?0:1,N=Math.max(minL,Math.min(M.H,V.ly)),rot=((V.rot||0)%4+4)%4;
  V.ly=N;
  if(V.tab=='3d'){var cv=document.getElementById('ic');if(cv)isoDraw(cv,M,N,V.ex,V.solo,rot)}
  else if(V.tab=='pl'){
    var pc=document.getElementById('pc'),stBox=document.getElementById('p3-stage');
    if(stBox)stBox.className='p3-stage'+(N===0&&M.dig?'':' light');
    if(pc)pPlan(pc,M,N);
  }
  var e=document.getElementById('linfo');if(e)e.innerHTML=pLayerInfo(M,N);
  var r=document.getElementById('rg');if(r)r.value=N;
  var lb=document.getElementById('lbn');if(lb)lb.textContent=N===0?('Capa 0 de '+M.H+' · Excavación'):('Capa '+N+' de '+M.H);
  var bn=document.getElementById('p3d-banner');
  if(bn){
    bn.className='p3-banner'+(N===0&&M.dig?' dig':'');
    bn.innerHTML=N===0&&M.dig
      ?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg><span><b>FASE DE EXCAVACIÓN:</b> Remueve el volumen marcado en naranja antes de colocar bloques. Cuenta el ancho y largo en la cuadrícula 1×1.</span>'
      :'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg><span><b>Visor por capas:</b> sube nivel por nivel y gira en 4 ángulos sin perder tu posición.</span>';
  }
  var mk=document.getElementById('p3d-mark');
  if(mk){
    var isD=!!ST.ly[V.m+':'+N];
    mk.className='p3-mark'+(isD?' done':'');
    mk.textContent=isD?(N===0?'✓ Excavación lista':'✓ Capa lista'):(N===0?'✓ Marcar excavación lista':'✓ Marcar capa lista');
  }
  var a=document.getElementById('bex');if(a)a.className='p3-act-btn'+(V.ex?' on':'');
  var b=document.getElementById('bso');if(b)b.className='p3-act-btn'+(V.solo?' on':'');
  [0,1,2,3].forEach(function(i){var ab=document.getElementById('rot'+i);if(ab)ab.className='p3-ang-btn'+(rot==i?' on':'')});
}
function setLy(v){var M=MODELS[V.m],minL=M.dig?0:1;V.ly=Math.max(minL,Math.min(M.H,+v));updP3d()}
function togg(k){V[k]=!V[k];updP3d()}
function rot3d(d){V.rot=(((V.rot||0)+d)%4+4)%4;updP3d()}
function setRot(r){V.rot=((r%4)+4)%4;updP3d()}

function screenP3d(){
  var M=MODELS[V.m],minL=M.dig?0:1,N=Math.max(minL,Math.min(M.H,V.ly)),rot=((V.rot||0)%4+4)%4;
  var back=V.from=='proj'?"go('proj')":"go('guide',{g:'"+V.g+"',n:"+V.n+"})";
  var h='<header class="pj-top">'
      +'<div class="pj-top-left">'
        +'<button type="button" class="pj-back" onclick="'+back+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>Atrás</button>'
        +'<div class="pj-crumb"><span class="pj-crumb-mut">Hábitat de gallinas</span><span class="pj-crumb-sep">/</span><span class="pj-crumb-cur">'+M.name+'</span></div>'
        +'<span class="pj-dim-pill">'+M.W+' × '+M.D+' · '+M.H+' capas</span>'
      +'</div>'
      +'<div class="pj-top-right">'
        +'<div class="steve-av wc-top-av" onclick="go(\'prog\')" title="Mi progreso"><svg viewBox="0 0 8 8"><use href="#steve-face"/></svg></div>'
      +'</div>'
    +'</header>'
    +'<main class="p3-main">'
      +'<div class="tabs">'
        +'<button type="button" class="'+(V.tab=='3d'?'on':'')+'" onclick="go(\'p3d\',{tab:\'3d\'})">3D por capas</button>'
        +'<button type="button" class="'+(V.tab=='pl'?'on':'')+'" onclick="go(\'p3d\',{tab:\'pl\'})">Plano</button>'
        +'<button type="button" class="'+(V.tab=='bl'?'on':'')+'" onclick="go(\'p3d\',{tab:\'bl\'})">Bloques</button>'
      +'</div>';

  if(V.tab=='bl'){
    var m={};
    for(var L=1;L<=M.H;L++){var q=pCounts(M,L);Object.keys(q).forEach(function(t){m[t]=m[t]||{q:0,l:[]};m[t].q+=q[t];m[t].l.push(L)})}
    h+='<section class="p3-card"><div class="gd-box-hd"><span class="gd-box-lbl">Desglose total de bloques</span></div>'
      +'<table><tr><th></th><th>Bloque</th><th style="text-align:right">Cant.</th><th>Capas</th></tr>';
    var tt=0;
    M.ord.split('').forEach(function(t){if(m[t]){if(t!='W')tt+=m[t].q;h+='<tr><td>'+chip(M,t)+'</td><td>'+M.N[t]+'</td><td class="n">'+m[t].q+'</td><td>'+m[t].l.join(', ')+'</td></tr>'}});
    return h+'<tr><td></td><td><b>Total</b></td><td class="n">'+tt+'</td><td></td></tr></table></section></main>'+bnav();
  }

  h+='<div class="p3-grid">'
      +'<section class="p3-card">'
        +'<div id="p3d-banner" class="p3-banner"></div>'
        +'<div id="p3-stage" class="p3-stage'+(V.tab=='pl'&&N>0?' light':'')+'">'
          +(V.tab=='3d'?'<canvas id="ic" width="540" height="330"></canvas>':'<canvas id="pc" width="420" height="300"></canvas>')
        +'</div>'
        +'<div class="p3-ctrl">'
          +'<span id="lbn" class="p3-lbl">Capa '+N+' de '+M.H+'</span>'
          +'<div class="p3-step-btns"><button type="button" class="p3-step-btn" onclick="setLy(V.ly-1)">-</button><button type="button" class="p3-step-btn" onclick="setLy(V.ly+1)">+</button></div>'
          +'<input id="rg" class="p3-range" type="range" min="'+minL+'" max="'+M.H+'" value="'+N+'" oninput="setLy(this.value)">'
          +'<button id="p3d-mark" type="button" class="p3-mark" onclick="toggleLayerDone()">✓ Marcar capa lista</button>'
        +'</div>'
      +'</section>'

      +'<aside class="p3-side">';

  if(V.tab=='3d'){
    h+='<section class="p3-card">'
        +'<div class="gd-box-hd" style="margin-bottom:2px"><span class="gd-box-lbl">Rotación y vista</span></div>'
        +'<div class="p3-ang-grid">';
    [0,1,2,3].forEach(function(a){h+='<button id="rot'+a+'" type="button" class="p3-ang-btn'+(rot==a?' on':'')+'" onclick="setRot('+a+')">'+ANG[a]+'</button>'});
    h+='</div>'
        +'<div class="p3-btn-row"><button type="button" class="p3-act-btn" onclick="rot3d(-1)">Girar -90°</button><button type="button" class="p3-act-btn" onclick="rot3d(1)">Girar +90°</button></div>'
        +'<div class="p3-btn-row"><button id="bex" type="button" class="p3-act-btn'+(V.ex?' on':'')+'" onclick="togg(\'ex\')">Separar capas</button><button id="bso" type="button" class="p3-act-btn'+(V.solo?' on':'')+'" onclick="togg(\'solo\')">Solo esta capa</button></div>'
      +'</section>';
  }

  h+='<section class="p3-card" id="linfo">'+pLayerInfo(M,N)+'</section>'
      +'</aside>'
    +'</div></main>'+bnav();
  return h;
}

/* ---------- progreso y agregación de guías ---------- */
var G={a:{name:'Camino y entrada',sub:'Torii rústico · 7 x 15 (paso 5 x 13)',steps:GA,ic:['A','B']},b:{name:'Canal, puente y valla',sub:'Hábitat 25 x 20',steps:GB,ic:['V','G']},c:{name:'Pabellón estilo pagoda',sub:'15 x 9 con aleros · 10 capas',steps:GC,ic:['W','D']}};
function agg(g){var m={},o=[];G[g].steps.forEach(function(s){(s.b||[]).forEach(function(it){if(!m[it.n]){m[it.n]={n:it.n,q:0,t:it.t,c:it.c,tool:it.tool};o.push(m[it.n])}if(it.tool)m[it.n].q=1;else m[it.n].q+=it.q})});return o}
function steps(g){var a=agg(g);return [{t:'Materiales',i:'Consigue estos bloques (las herramientas no suman al total). Marca cada uno cuando lo tengas.',mat:1,tk:a.map(function(x){return x.n}),b:a}].concat(G[g].steps)}
function ck(k){return !!ST.c[k]}
function stepDone(g,n){var s=steps(g)[n],i;for(i=0;i<s.tk.length;i++)if(!ck(g+':'+n+':'+i))return false;return true}
function gProg(g){var st=steps(g),d=0;st.forEach(function(s,n){if(stepDone(g,n))d++});return d/st.length}
function gTotal(g){var t=0;agg(g).forEach(function(x){if(!x.tool)t+=x.q});return t}

/* ---------- plano por capas de la entrada ---------- */
var NM={A:'Adoquín',B:'Ladrillos de piedra',G:'Portón de abeto',O:'Tronco de roble oscuro',L:'Linterna colgante',D:'Tablas de roble oscuro',S:'Losa de roble oscuro',M:'Alfombra de musgo',C:'Hojas de cerezo'};
function topc(c,t,x,y,s,seed){var p=s/8;
if(t=='A'||t=='B'||t=='D'||t=='C'||t=='O')tex(c,t,x,y,s,seed);
else if(t=='S'){tex(c,'D',x,y,s,seed);px(c,x,y,s,s,'rgba(60,30,10,0.35)');c.fillStyle='#fff';c.font='bold '+(s*0.4)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('1/2',x+s/2,y+s/2)}
else if(t=='G'){px(c,x,y,s,s,'#9a7a4a');px(c,x,y+3*p,s,2*p,'#5e3b19');px(c,x,y+p,p,6*p,'#5e3b19');px(c,x+7*p,y+p,p,6*p,'#5e3b19');c.strokeStyle='rgba(0,0,0,0.4)';c.strokeRect(x+0.5,y+0.5,s-1,s-1)}
else if(t=='L'){px(c,x,y,s,s,'rgba(120,120,120,0.12)');c.fillStyle='#ffd54a';c.strokeStyle='#8a6a00';c.lineWidth=2;c.beginPath();c.arc(x+s/2,y+s/2,s*0.28,0,7);c.fill();c.stroke();c.strokeStyle='rgba(0,0,0,0.3)';c.lineWidth=1;c.strokeRect(x+0.5,y+0.5,s-1,s-1)}
else if(t=='M'){tex(c,'H',x,y,s,seed);px(c,x,y,s,s,'rgba(30,110,30,0.45)');c.strokeStyle='rgba(0,0,0,0.4)';c.strokeRect(x+0.5,y+0.5,s-1,s-1)}}
var LAY=[
{t:'Suelo',s:'Cambia el pasto por adoquín.',r:['.......','.AAAAA.','.......'],tip:'Son los 5 bloques de la fila 0 del camino. Quedan al ras del suelo.'},
{t:'Base de postes y portones',s:'La primera capa sobre el suelo.',r:['.......','.BGGGB.','.......'],tip:'Pon primero los 2 ladrillos de piedra (B2 y F2). Los 3 portones van en el suelo entre ellos. Déjalos cerrados.'},
{t:'Primer tronco',s:'Los postes empiezan a subir.',r:['.......','.O...O.','.......'],tip:'Pon 1 tronco de roble oscuro encima de cada ladrillo.'},
{t:'Segundo tronco y linternas',s:'Aquí cuelgan las linternas.',r:['.......','.OL.LO.','.......'],tip:'Truco: primero pon la viga baja de la capa 4 y después cuelga las linternas debajo, pegadas a la viga y mirando hacia abajo.'},
{t:'Tercer tronco y viga baja',s:'La viga baja marca el techo del paso.',r:['.......','.ODDDO.','.......'],tip:'Desde el suelo hasta debajo de esta viga quedan 3 bloques libres: ese es el paso (3 de ancho x 3 de alto).'},
{t:'Cuarto tronco',s:'Los postes terminan aquí.',r:['.......','.O...O.','.......'],tip:'Cada poste queda de 5 bloques: 1 ladrillo y 4 troncos.'},
{t:'Viga larga',s:'La viga más larga de arriba.',r:['.......','DDDDDDD','.......'],tip:'Mide 7 bloques: sobresale 1 bloque a cada lado de los postes.'},
{t:'Tapa de losas',s:'El techito de la viga.',r:['SSSSSSS','SSSSSSS','SSSSSSS'],tip:'Pon las losas en la mitad de abajo del bloque. En las filas 1 y 3 no hay bloque debajo: usa un bloque temporal y luego quítalo.'},
{t:'Musgo y hojas',s:'Los primeros detalles de arriba.',r:['.....M.','CC.M...','.....M.'],tip:'Las hojas de cerezo van en A2 y B2. Pon las 3 alfombras de musgo en F1, D2 y F3.'},
{t:'Última hoja',s:'El detalle final.',r:['.......','C......','.......'],tip:'Pon 1 hoja de cerezo encima de la hoja de A2. Después pega las 8 enredaderas en los postes y la viga.'}];
function coords(r,t){var a=[],i,j;for(j=0;j<3;j++)for(i=0;i<7;i++)if(r[j][i]==t)a.push('ABCDEFG'[i]+(j+1));return a}
function drawLayer(cv,cur){var L=LAY[cur],c=cv.getContext('2d'),CS=40,gx=24,gy=22,i,j;
px(c,0,0,320,170,'#ece9e0');c.fillStyle='#444';c.font='12px sans-serif';c.textAlign='center';c.textBaseline='middle';
for(i=0;i<7;i++)c.fillText('ABCDEFG'[i],gx+i*CS+CS/2,11);for(j=0;j<3;j++)c.fillText(j+1,12,gy+j*CS+CS/2);
for(j=0;j<3;j++)for(i=0;i<7;i++){px(c,gx+i*CS,gy+j*CS,CS,CS,'rgba(120,120,120,0.08)');c.strokeStyle='rgba(120,120,120,0.35)';c.lineWidth=1;c.strokeRect(gx+i*CS+0.5,gy+j*CS+0.5,CS-1,CS-1)}
if(cur>0){var P=LAY[cur-1];c.globalAlpha=0.3;for(j=0;j<3;j++)for(i=0;i<7;i++)if(P.r[j][i]!='.')topc(c,P.r[j][i],gx+i*CS,gy+j*CS,CS,i*3+j);c.globalAlpha=1}
for(j=0;j<3;j++)for(i=0;i<7;i++)if(L.r[j][i]!='.')topc(c,L.r[j][i],gx+i*CS,gy+j*CS,CS,i*5+j+cur);
c.fillStyle='#666';c.font='11px sans-serif';c.textAlign='left';c.fillText('fila 1 = lado del hábitat',gx,gy+3*CS+14);c.textAlign='right';c.fillText('fila 3 = lado de tu casa',gx+7*CS,gy+3*CS+14)}
function drawFront(cv){var c=cv.getContext('2d'),gx=24,gy=22,cs=30,n,i,j;px(c,0,0,340,332,'#ece9e0');
for(n=0;n<=9;n++){var y=gy+(9-n)*cs;c.fillStyle='#444';c.font='11px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,12,y+cs/2);px(c,gx,y,7*cs,cs,'rgba(120,120,120,0.07)');
for(i=0;i<7;i++){var t='.';for(j=0;j<3;j++){if(LAY[n].r[j][i]!='.'){t=LAY[n].r[j][i];break}}var x=gx+i*cs;
if(t=='A'||t=='B'||t=='D'||t=='C')tex(c,t,x,y,cs,i+n);else if(t=='O')tex(c,'W',x,y,cs,i+n);
else if(t=='S'){px(c,x,y+cs/2,cs,cs/2,'#3a2410');c.strokeStyle='rgba(0,0,0,0.5)';c.strokeRect(x+0.5,y+cs/2+0.5,cs-1,cs/2-1)}
else if(t=='G'){var p=cs/8;px(c,x,y+p,p*1.2,6*p,'#7a5a30');px(c,x+cs-p*1.2,y+p,p*1.2,6*p,'#7a5a30');px(c,x+3.4*p,y+2*p,p*1.2,4*p,'#7a5a30');px(c,x,y+2*p,cs,p*1.3,'#7a5a30');px(c,x,y+5*p,cs,p*1.3,'#7a5a30')}
else if(t=='L'){px(c,x+cs/2-1,y,2,cs*0.25,'#444');px(c,x+cs*0.3,y+cs*0.25,cs*0.4,cs*0.45,'#444');px(c,x+cs*0.38,y+cs*0.33,cs*0.24,cs*0.29,'#ffd54a')}
else if(t=='M')px(c,x,y+cs*0.85,cs,cs*0.15,'#3d8f3a')}}
c.fillStyle='#4a6a8a';c.strokeStyle='#4a6a8a';c.lineWidth=1.5;c.font='11px sans-serif';
c.beginPath();c.moveTo(gx,16);c.lineTo(gx+7*cs,16);c.moveTo(gx,12);c.lineTo(gx,20);c.moveTo(gx+7*cs,12);c.lineTo(gx+7*cs,20);c.stroke();c.textAlign='center';c.fillText('Ancho arriba: 7',gx+3.5*cs,8);
function br(a,b,t){var y1=gy+(9-b)*cs+2,y2=gy+(9-a)*cs+cs-2,x=gx+7*cs+8;c.beginPath();c.moveTo(x,y1);c.lineTo(x+5,y1);c.lineTo(x+5,y2);c.lineTo(x,y2);c.stroke();c.textAlign='left';c.fillText(t,x+10,(y1+y2)/2)}
br(1,5,'Poste: 5');br(6,6,'Viga larga');br(7,7,'Tapa 7 x 3');br(8,9,'Hojas');
c.setLineDash([4,3]);c.strokeStyle='#d32f2f';c.strokeRect(gx+2*cs+1,gy+6*cs+1,3*cs-2,3*cs-2);c.setLineDash([]);
c.fillStyle='#d32f2f';c.textAlign='center';c.font='bold 11px sans-serif';c.fillText('Paso libre',gx+3.5*cs,gy+7*cs+cs/2-7);c.fillText('3 x 3',gx+3.5*cs,gy+7*cs+cs/2+7)}

/* ---------- navegación y barra lateral ---------- */
var V={s:'welcome',g:'a',n:0,tab:'cap',ly:0,ex:false,solo:false,rot:0,m:'p',from:'guide'};
function go(s,o){V.s=s;if(o)for(var k in o)V[k]=o[k];render();window.scrollTo(0,0)}
function hdr(title,sub,back){return '<div class="top">'+(back?'<button class="bk" onclick="'+back+'">Atrás</button>':'')+'<h1>'+title+(sub?'<span class="sub">'+sub+'</span>':'')+'</h1></div>'}
function pct(x){return Math.round(x*100)}

function wcSearch(e,el){
  if(e.key!=='Enter')return;
  var q=(el.value||'').toLowerCase().trim();
  if(!q)return;
  if(q.indexOf('excav')>=0||q.indexOf('cavar')>=0)go('p3d',{m:'e',ly:0,tab:'3d',rot:0,from:'proj'});
  else if(q.indexOf('pabell')>=0||q.indexOf('pagoda')>=0)go('p3d',{m:'p',ly:0,tab:'3d',rot:0,from:'proj'});
  else if(q.indexOf('canal')>=0||q.indexOf('puente')>=0||q.indexOf('valla')>=0)go('p3d',{m:'h',ly:0,tab:'3d',rot:0,from:'proj'});
  else if(q.indexOf('entrada')>=0||q.indexOf('camino')>=0||q.indexOf('torii')>=0)go('p3d',{m:'e',ly:0,tab:'3d',rot:0,from:'proj'});
  else if(q.indexOf('gallina')>=0)go('proj');
  else if(q.indexOf('mat')>=0||q.indexOf('inv')>=0||q.indexOf('bloque')>=0)go('mats');
  else if(q.indexOf('prog')>=0||q.indexOf('avance')>=0)go('prog');
  else go('home');
}

function bnav(){
  var s=V.s,h=(s=='proj'||s=='guide'||s=='layers'||s=='p3d')?'on':'';
  return '<nav class="bn">'
    +'<div class="bn-brand">'
      +'<svg class="bn-logo" viewBox="0 0 36 36" fill="none">'
        +'<polygon points="18,4 31,11.5 31,24.5 18,32 5,24.5 5,11.5" stroke="#7c6cf0" stroke-width="1.8" fill="#1e1c36"/>'
        +'<polyline points="5,11.5 18,19 31,11.5" stroke="#7c6cf0" stroke-width="1.6"/>'
        +'<line x1="18" y1="19" x2="18" y2="32" stroke="#7c6cf0" stroke-width="1.6"/>'
        +'<circle cx="18" cy="4" r="2.2" fill="#9d8ffc"/><circle cx="31" cy="11.5" r="2.2" fill="#9d8ffc"/><circle cx="5" cy="11.5" r="2.2" fill="#9d8ffc"/><circle cx="18" cy="19" r="2.2" fill="#ffffff"/><circle cx="18" cy="32" r="2.2" fill="#9d8ffc"/>'
      +'</svg>'
      +'<div class="bn-btxt"><span class="bn-btitle">Mis construcciones</span><span class="bn-bsub">Launcher de planos</span></div>'
    +'</div>'
    +'<div class="bn-nav">'
      +'<button class="bn-btn '+(s=='welcome'?'on':'')+'" onclick="go(\'welcome\')"><span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/></svg><span>Portada</span></span></button>'
      +'<button class="bn-btn '+(s=='home'||h?'on':'')+'" onclick="go(\'home\')"><span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg><span>Proyectos</span></span><span class="bn-badge">3</span></button>'
      +'<button class="bn-btn '+(s=='mats'?'on':'')+'" onclick="go(\'mats\')"><span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg><span>Materiales</span></span></button>'
      +'<button class="bn-btn '+(s=='prog'?'on':'')+'" onclick="go(\'prog\')"><span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="8.5 12.5 11 15 15.5 9.5"/></svg><span>Mi progreso</span></span></button>'
      +'<div class="bn-extra">'
        +'<div class="bn-div"></div>'
        +'<button class="bn-btn" onclick="go(\'proj\')"><span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg><span>Esquemas locales</span></span></button>'
        +'<button class="bn-btn" onclick="go(\'prog\')"><span class="bn-btn-left"><svg class="bn-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg><span>Configuración</span></span></button>'
      +'</div>'
    +'</div>'
    +'<div class="bn-foot">'
      +'<div class="bn-user">'
        +'<div class="bn-uleft"><div class="steve-av"><svg viewBox="0 0 8 8"><use href="#steve-face"/></svg></div><div class="bn-umeta"><span class="bn-uname">Steve</span><span class="bn-ustatus"><span class="bn-dot"></span>En línea</span></div></div>'
        +'<div class="bn-uright"><span class="bn-role">Constructor</span><span class="bn-ver">v1.5.0</span></div>'
      +'</div>'
    +'</div>'
  +'</nav>';
}

/* ---------- pantalla: Portada ---------- */
function screenWelcome(){
  var p=(gProg('a')+gProg('b')+gProg('c'))/3,tot=gTotal('a')+gTotal('b')+gTotal('c');
  return '<header class="wc-top">'
      +'<div class="wc-crumb"><span class="wc-crumb-mut">Portada</span><span class="wc-crumb-sep">/</span><span class="wc-crumb-cur">Panel principal</span></div>'
      +'<div class="wc-actions">'
        +'<label class="wc-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="text" placeholder="Buscar planos, excavación, capas..." onkeydown="wcSearch(event,this)"></label>'
        +'<button class="wc-icbtn" type="button" aria-label="Estado" onclick="toast(\'Avance global: '+pct(p)+'% · '+tot+' bloques en planos\')"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></button>'
        +'<div class="wc-sync"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>Sincronizado con juego</div>'
        +'<div class="steve-av wc-top-av" onclick="go(\'prog\')" title="Mi progreso"><svg viewBox="0 0 8 8"><use href="#steve-face"/></svg></div>'
      +'</div>'
    +'</header>'
    +'<main class="wc-main">'
      +'<div class="wc-grid">'
        +'<section class="wc-card wc-hero">'
          +'<div class="wc-hero-copy">'
            +'<h1 class="wc-hero-title">Construye sin<br>perderte</h1>'
            +'<p class="wc-hero-desc">Sigue tus planos de Minecraft capa por capa. Visualiza excavaciones en 3D con cotas exactas, organiza materiales y controla cada nivel.</p>'
            +'<button class="wc-cta" type="button" onclick="go(\'home\')">Entrar a mis proyectos<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></button>'
          +'</div>'
          +'<div class="wc-hero-vis" aria-hidden="true">'
            +'<svg viewBox="0 0 330 246" fill="none">'
              +'<polygon points="180,92 292,156 184,220 72,156" fill="#171924" stroke="#3c425c" stroke-width="1"/>'
              +'<g stroke="#292e42" stroke-width="0.8"><line x1="90" y1="145" x2="202" y2="209"/><line x1="108" y1="134" x2="220" y2="198"/><line x1="126" y1="124" x2="238" y2="188"/><line x1="144" y1="113" x2="256" y2="177"/><line x1="162" y1="102" x2="274" y2="166"/><line x1="90" y1="166" x2="198" y2="102"/><line x1="108" y1="177" x2="216" y2="113"/><line x1="126" y1="188" x2="234" y2="124"/><line x1="144" y1="198" x2="252" y2="134"/><line x1="162" y1="209" x2="270" y2="145"/></g>'
              +'<g stroke="#9299ad" stroke-width="1.2" stroke-linecap="round"><line x1="72" y1="156" x2="72" y2="38"/><polyline points="68,43 72,37 76,43" fill="none"/><line x1="72" y1="156" x2="193" y2="225"/><polyline points="187,226 194,226 191,219" fill="none"/><line x1="184" y1="220" x2="301" y2="151"/><polyline points="295,150 302,150 299,157" fill="none"/></g>'
              +'<text x="57" y="42" fill="#949ba8" font-size="10" font-family="Inter,sans-serif" font-weight="600">Y</text><text x="198" y="233" fill="#949ba8" font-size="10" font-family="Inter,sans-serif" font-weight="600">X</text><text x="306" y="149" fill="#949ba8" font-size="10" font-family="Inter,sans-serif" font-weight="600">Z</text>'
              +'<polygon points="134,154 182,182 182,171 134,143" fill="#322c5e" stroke="#8e7ff5" stroke-width="1.2"/><polygon points="182,182 230,154 230,143 182,171" fill="#231f42" stroke="#8e7ff5" stroke-width="1.2"/><polygon points="182,115 230,143 182,171 134,143" fill="#3b346e" stroke="#8e7ff5" stroke-width="1.1"/>'
              +'<polygon points="142,143 182,166 182,92 142,69" fill="#352f64" stroke="#9889f7" stroke-width="1.25"/><polygon points="182,166 222,143 222,69 182,92" fill="#262248" stroke="#9889f7" stroke-width="1.25"/>'
              +'<path d="M156,133 L156,115 C156,110 166,116 166,121 L166,139 Z" fill="#1c1936" stroke="#a294f9" stroke-width="1.1"/><path d="M198,139 L198,121 C198,116 208,110 208,115 L208,133 Z" fill="#17142e" stroke="#a294f9" stroke-width="1.1"/>'
              +'<polygon points="182,40 228,66 182,92 136,66" fill="#2c2754" stroke="#9d8ffc" stroke-width="1.2"/><polygon points="136,66 182,92 182,80 136,54" fill="#3d3673" stroke="#a395fa" stroke-width="1.2"/><polygon points="182,92 228,66 228,54 182,80" fill="#28234c" stroke="#a395fa" stroke-width="1.2"/>'
              +'<polygon points="278,98 291,105.5 278,113 265,105.5" fill="#473f85" stroke="#afa2fc" stroke-width="1.1"/><polygon points="265,105.5 278,113 278,128 265,120.5" fill="#352f66" stroke="#afa2fc" stroke-width="1.1"/><polygon points="278,113 291,105.5 291,120.5 278,128" fill="#252147" stroke="#afa2fc" stroke-width="1.1"/>'
            +'</svg>'
          +'</div>'
        +'</section>'
        +'<aside class="wc-card wc-env">'
          +'<div>'
            +'<h2 class="wc-env-hd">Estado del entorno</h2>'
            +'<div class="wc-env-list">'
              +'<div class="wc-env-item"><div class="wc-env-ic ok"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="#19422e"/><polyline points="8.5 12.3 11 14.8 15.8 9.5"/></svg></div><div><div class="wc-env-t">Local · PWA</div><div class="wc-env-s">Aplicación lista sin conexión</div></div></div>'
              +'<div class="wc-env-item"><div class="wc-env-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M20 12c0 1.66-3.58 3-8 3s-8-1.34-8-3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/></svg></div><div><div class="wc-env-t">localStorage</div><div class="wc-env-s">Avance '+pct(p)+'% · Guardado local</div></div></div>'
              +'<div class="wc-env-item"><div class="wc-env-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg></div><div><div class="wc-env-t">4 ángulos + Excavación</div><div class="wc-env-s">Vistas ortográficas y 3D activas</div></div></div>'
            +'</div>'
          +'</div>'
          +'<div class="wc-env-ft">Sincronización activa · '+tot+' bloques en planos</div>'
        +'</aside>'
      +'</div>'
      +'<section class="wc-feats">'
        +'<article class="wc-card wc-feat" onclick="go(\'home\')">'
          +'<div class="wc-feat-ill" aria-hidden="true"><svg viewBox="0 0 180 120" fill="none"><rect x="44" y="18" width="98" height="86" rx="3" fill="#1e1c36" stroke="#7c6cf0" stroke-width="1.6"/><rect x="30" y="12" width="16" height="92" rx="8" fill="#28244a" stroke="#8b7cf6" stroke-width="1.6"/><path d="M75,88 L75,44 L81,44 L81,50 L89,50 L89,44 L97,44 L97,50 L105,50 L105,44 L111,44 L111,88 Z" fill="#2b2652" stroke="#a698fc" stroke-width="1.5"/></svg></div>'
          +'<h3 class="wc-feat-t">1. Elegir plano</h3>'
          +'<p class="wc-feat-d">Abre tus esquemas locales y sigue las guías paso a paso desde tu galería.</p>'
          +'<span class="wc-tag">3 construcciones activas</span>'
        +'</article>'
        +'<article class="wc-card wc-feat" onclick="go(\'p3d\',{m:\'e\',ly:0,tab:\'3d\',rot:0,from:\'proj\'})">'
          +'<div class="wc-feat-ill" aria-hidden="true"><svg viewBox="0 0 245 120" fill="none"><g transform="translate(0,46)"><polygon points="68,20 104,39 68,58 32,39" fill="#323646" stroke="#7c6cf0" stroke-width="1.4"/></g><g transform="translate(0,23)"><polygon points="68,20 104,39 68,58 32,39" fill="#393e52" stroke="#8f80f7" stroke-width="1.4"/></g><g><polygon points="68,18 104,37 68,56 32,37" fill="#43485c" stroke="#a294fa" stroke-width="1.4"/></g><rect x="125" y="42" width="110" height="40" rx="7" fill="#202431" stroke="#32384c" stroke-width="1.2"/><text x="135" y="58" fill="#cbd0dc" font-size="10" font-family="Inter,sans-serif" font-weight="500">Capa 0 → 10</text><line x1="135" y1="70" x2="223" y2="70" stroke="#343a4f" stroke-width="3" stroke-linecap="round"/><line x1="135" y1="70" x2="188" y2="70" stroke="#7c6cf0" stroke-width="3" stroke-linecap="round"/><circle cx="188" cy="70" r="4.2" fill="#a597ff"/></svg></div>'
          +'<h3 class="wc-feat-t">2. Revisar capas</h3>'
          +'<p class="wc-feat-d">Visualiza excavación (Capa 0) y cada nivel en 3D con cotas y 4 ángulos.</p>'
        +'</article>'
        +'<article class="wc-card wc-feat" onclick="go(\'mats\')">'
          +'<div class="wc-feat-ill" aria-hidden="true"><svg viewBox="0 0 220 120" fill="none"><polygon points="72,24 108,42 72,60 36,42" fill="#b97b33" stroke="#2c241d" stroke-width="1.8"/><polygon points="36,42 72,60 72,102 36,84" fill="#9c6425" stroke="#2c241d" stroke-width="1.8"/><polygon points="72,60 108,42 108,84 72,102" fill="#7c4e1c" stroke="#2c241d" stroke-width="1.8"/><rect x="112" y="14" width="76" height="92" rx="8" fill="#1f2330" stroke="#32384c" stroke-width="1.3"/><rect x="121" y="24" width="13" height="13" rx="3" fill="#7c6cf0"/><rect x="121" y="45" width="13" height="13" rx="3" fill="#7c6cf0"/><text x="137" y="96.5" fill="#cbd0dc" font-size="10.5" font-family="Inter,sans-serif" font-weight="600">64/64</text></svg></div>'
          +'<h3 class="wc-feat-t">3. Marcar inventario</h3>'
          +'<p class="wc-feat-d">Lista de materiales y bloques requeridos para tu proyecto.</p>'
        +'</article>'
      +'</section>'
    +'</main>'+bnav();
}

/* ---------- escenas 3D de respaldo y pantalla: Proyectos ---------- */
function drawMcScene(id,kind){
  var cv=document.getElementById(id);if(!cv)return;
  var c=cv.getContext('2d'),W=cv.width,H=cv.height;
  var sky=c.createLinearGradient(0,0,0,90);
  sky.addColorStop(0,'#74abff');sky.addColorStop(1,'#b8d8ff');
  c.fillStyle=sky;c.fillRect(0,0,W,95);
  px(c,0,66,W,H-66,'#5c9338');
  var ox=200,oy=78,hw=12,hh=6,vh=9.5;
  function P(x,z,y){return [(x-z)*hw+ox,(x+z)*hh-y*vh+oy]}
  function poly(pts,f,st){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fillStyle=f;c.fill();if(st){c.strokeStyle=st;c.lineWidth=0.6;c.stroke()}}
  function box(x,z,y,w,d,h,colHex,noLine){var st=noLine?null:'rgba(0,0,0,0.22)';poly([P(x,z+d,y),P(x+w,z+d,y),P(x+w,z+d,y+h),P(x,z+d,y+h)],shade(colHex,0.78),st);poly([P(x+w,z,y),P(x+w,z+d,y),P(x+w,z+d,y+h),P(x+w,z,y+h)],shade(colHex,0.62),st);poly([P(x,z,y+h),P(x+w,z,y+h),P(x+w,z+d,y+h),P(x,z+d,y+h)],colHex,st)}
  box(-2.5,-2.5,-0.5,19,19,0.5,'#6ba343',true);
  [[-2.2,1],[-2.2,6.5],[-2.2,11.5],[1.5,-2.2],[7.5,-2.2],[12.5,-2.2]].forEach(function(t){box(t[0],t[1],0,0.9,0.9,2,'#5c3d22');box(t[0]-0.9,t[1]-0.9,2,2.7,2.7,1.8,'#3f782c');box(t[0]-0.4,t[1]-0.4,3.8,1.7,1.7,1,'#4b8b35')});
  if(kind=='gallinas'){
    box(0.8,0.8,-0.08,12.4,12.4,0.12,'#72ad47');box(2,5,-0.3,2,6,0.34,'#3d7ee3');box(10,5,-0.3,2,6,0.34,'#3d7ee3');box(4,9,-0.3,6,2,0.34,'#3d7ee3');box(5.5,8.5,0,3,3,0.35,'#7a5430');
    box(3.5,1.5,0,7,4,0.4,'#9fa3ad');[[4,2],[9.5,2],[4,4.8],[9.5,4.8]].forEach(function(p){box(p[0],p[1],0.4,0.6,0.6,2.5,'#4d331d')});
    box(3,1,2.9,8,5,0.55,'#555c69');box(4,1.7,3.45,6,3.6,0.55,'#626a78');box(5,2.4,4,4,2.2,0.5,'#484e59');
    box(0.5,0.5,0,13,0.3,0.9,'#6e4927');box(0.5,0.5,0,0.3,13,0.9,'#6e4927');box(13.2,0.5,0,0.3,13,0.9,'#6e4927');box(0.5,13.2,0,4.8,0.3,0.9,'#6e4927');box(8.7,13.2,0,4.8,0.3,0.9,'#6e4927');
    box(5.3,13,0,0.6,0.6,3.4,'#4a301a');box(8.1,13,0,0.6,0.6,3.4,'#4a301a');box(4.6,12.8,3.4,4.8,1,0.5,'#3b2412');
    [[2.4,11.3],[10.8,11.5],[7,6.6],[2.8,3.6]].forEach(function(m){box(m[0],m[1],0,0.7,0.9,0.7,'#f3f4f6');box(m[0]+0.1,m[1]+0.7,0.5,0.5,0.4,0.5,'#ffffff');box(m[0]+0.2,m[1]+1.1,0.6,0.3,0.2,0.2,'#eab308',true)});
  }else if(kind=='vacas'){
    box(0.8,0.8,-0.08,12.4,12.4,0.12,'#758f43');box(3,5,-0.06,8,7,0.12,'#8a6743');
    box(2,1.5,0,9.5,4.5,3.1,'#8c663b');box(2.5,2,0,8.5,4.2,2.7,'#5e4326');box(3,2.3,0,1.5,1.5,1.6,'#d9b23f');box(4.6,2.3,0,1.5,1.5,1,'#d9b23f');box(9.4,4.2,0,1.2,1.2,0.9,'#4b5563');
    box(1.5,1,3.1,10.5,5.5,0.55,'#a87e4b');box(2.2,1.6,3.65,9.1,4.3,0.55,'#b68b56');box(3,2.2,4.2,7.5,3.1,0.5,'#c29760');
    box(1.5,6.8,0,2,4,2.1,'#7c5832');box(1.2,6.5,2.1,2.6,4.6,0.4,'#a87e4b');
    box(0.8,0.8,0,12.4,0.3,0.9,'#967042');box(0.8,0.8,0,0.3,12.4,0.9,'#967042');box(12.9,0.8,0,0.3,12.4,0.9,'#967042');box(0.8,12.9,0,12.4,0.3,0.9,'#967042');
    [[5.2,7.5],[8.2,8.8],[6.4,10.3]].forEach(function(m){box(m[0],m[1],0,1.1,1.7,1.1,'#4d3423');box(m[0]+0.2,m[1]+0.4,1.1,0.7,0.6,0.08,'#e5e7eb',true);box(m[0]+0.15,m[1]+1.5,0.5,0.8,0.6,0.8,'#5c3f2b')});
  }else{
    box(0.8,0.8,-0.08,6,12.4,0.12,'#785334');box(2,4,-0.06,3.8,7,0.12,'#5e3e24');box(6.8,0.8,-0.08,6.4,12.4,0.12,'#6da844');
    box(4.5,1.2,0,5.5,3.5,2.3,'#7a5530');box(4,0.9,2.3,6.5,4.2,0.5,'#ad834e');box(4.6,1.4,2.8,5.3,3.2,0.5,'#bc915a');box(8.3,2,0,1.1,1.1,1.1,'#87603a');
    box(0.8,0.8,0,12.4,0.3,0.9,'#967042');box(0.8,0.8,0,0.3,12.4,0.9,'#967042');box(12.9,0.8,0,0.3,12.4,0.9,'#967042');box(0.8,12.9,0,12.4,0.3,0.9,'#967042');box(6.7,1.1,0,0.3,11.8,0.9,'#967042');
    [[2.2,5.5],[3.8,8.2],[2.1,10.2]].forEach(function(m){box(m[0],m[1],0,1,1.5,0.9,'#f299bf');box(m[0]+0.1,m[1]+1.3,0.3,0.8,0.5,0.7,'#f7accb')});
    [[8.2,5.4],[10.4,6.8],[8.4,9.4],[10.5,10.1]].forEach(function(m){box(m[0],m[1],0,1.1,1.6,1.1,'#f3f4f6');box(m[0]+0.2,m[1]+1.4,0.4,0.7,0.5,0.65,'#d6b39c')});
  }
}

function screenHome(){
  var pa=gProg('a'),pb=gProg('b'),pc=gProg('c'),p=(pa+pb+pc)/3;
  var tot=gTotal('a')+gTotal('b')+gTotal('c');
  var curG=pa<1?'a':(pb<1?'b':'c'),curN=ST.p[curG]||0;
  var cards=[
    {id:'gallinas',title:'Hábitat de gallinas',img:'gallinas.png',specs:'25 × 20 · 3 guías · '+tot+' bloques',pct:pct(p),open:"go('proj')",guide:"event.stopPropagation();go('guide',{g:'"+curG+"',n:"+curN+"})",v3d:"event.stopPropagation();go('p3d',{m:'e',ly:0,tab:'3d',rot:0,from:'proj'})"},
    {id:'vacas',title:'Corral de vacas',img:'vacas.png',specs:'22 × 18 · 2 guías · 480 bloques',pct:0,open:"toast('Corral de vacas: listo para cargar sus pasos y capas')",guide:"event.stopPropagation();toast('Guía de Corral de vacas en preparación')",v3d:"event.stopPropagation();toast('Modelo 3D de Corral de vacas en preparación')"},
    {id:'cerdos',title:'Corral de cerdos y ovejas',img:'cerdos.png',specs:'24 × 18 · 2 guías · 530 bloques',pct:0,open:"toast('Corral de cerdos y ovejas: listo para cargar sus pasos y capas')",guide:"event.stopPropagation();toast('Guía de Corral de cerdos y ovejas en preparación')",v3d:"event.stopPropagation();toast('Modelo 3D de Corral de cerdos y ovejas en preparación')"}
  ];

  var h='<header class="wc-top">'
      +'<div class="wc-crumb"><span class="wc-crumb-mut">Proyectos</span><span class="wc-crumb-sep">/</span><span class="wc-crumb-cur">Biblioteca de planos</span></div>'
      +'<div class="wc-actions">'
        +'<label class="wc-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="text" placeholder="Buscar planos, bloques, capas..." onkeydown="wcSearch(event,this)"></label>'
        +'<div class="wc-sync">3 activos · Local</div>'
        +'<div class="steve-av wc-top-av" onclick="go(\'prog\')" title="Mi progreso"><svg viewBox="0 0 8 8"><use href="#steve-face"/></svg></div>'
      +'</div>'
    +'</header>'
    +'<main class="hm-main">'
      +'<section class="hm-head">'
        +'<div><div class="hm-title-row"><h1 class="hm-title">Proyectos</h1><span class="hm-count-pill">3 activos</span></div><p class="hm-sub">Planos paso a paso, fase de excavación y modelos 3D guardados localmente en tu mundo.</p></div>'
        +'<button type="button" class="hm-new-btn" onclick="toast(\'Pronto podrás crear tus propios proyectos aquí\')"><span class="hm-new-plus">+</span>Nuevo proyecto</button>'
      +'</section>'
      +'<div class="hm-sec-lbl">Construcciones activas</div>'
      +'<section class="hm-grid">';

  cards.forEach(function(c){
    var done=c.pct>=100;
    h+='<article class="hm-card" onclick="'+c.open+'">'
        +'<div class="hm-media"><canvas class="hm-cv" id="hm-cv-'+c.id+'" width="400" height="250"></canvas><img class="hm-img" src="'+c.img+'" alt="'+c.title+'" onload="this.classList.add(\'ok\')" onerror="this.remove()"></div>'
        +'<div class="hm-body">'
          +'<span class="hm-badge'+(done?' done':'')+'">'+(done?'Completado':'En construcción')+'</span>'
          +'<h2 class="hm-card-title">'+c.title+'</h2>'
          +'<p class="hm-card-specs">'+c.specs+'</p>'
          +'<div class="hm-prog"><div class="hm-prog-txt">Progreso: <b>'+c.pct+'%</b></div><div class="hm-prog-bar"><i class="hm-prog-fill" style="width:'+c.pct+'%"></i></div></div>'
          +'<div class="hm-btns"><button type="button" class="hm-btn-pri" onclick="'+c.guide+'">Continuar guía →</button><button type="button" class="hm-btn-sec" onclick="'+c.v3d+'">Ver 3D</button></div>'
        +'</div>'
      +'</article>';
  });
  return h+'</section></main>'+bnav();
}

/* ---------- pantalla: Detalle de Proyecto (screenProj) ---------- */
function iconDraw(id,t,seed){var e=document.getElementById(id);if(e)tex(e.getContext('2d'),t,0,0,48,seed)}
function screenProj(){
  var tot=gTotal('a')+gTotal('b')+gTotal('c'),pa=gProg('a'),pb=gProg('b'),pc=gProg('c'),pAll=(pa+pb+pc)/3;
  var curG=pa<1?'a':(pb<1?'b':'c'),curN=ST.p[curG]||0,stDone=0,stTot=0;
  ['a','b','c'].forEach(function(k){var st=steps(k);stTot+=st.length;st.forEach(function(_,i){if(stepDone(k,i))stDone++})});

  var h='<header class="pj-top">'
      +'<div class="pj-top-left">'
        +'<button type="button" class="pj-back" onclick="go(\'home\')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>Atrás</button>'
        +'<div class="pj-crumb"><span class="pj-crumb-mut">Proyectos</span><span class="pj-crumb-sep">/</span><span class="pj-crumb-cur">Hábitat de gallinas</span></div>'
      +'</div>'
      +'<div class="pj-top-right">'
        +'<span class="pj-prog-pill'+(pAll>=1?' done':'')+'">'+(pAll>=1?'Completado':pct(pAll)+'% completado')+'</span>'
        +'<div class="steve-av wc-top-av" onclick="go(\'prog\')" title="Mi progreso"><svg viewBox="0 0 8 8"><use href="#steve-face"/></svg></div>'
      +'</div>'
    +'</header>'
    +'<main class="pj-main">'
      +'<section class="pj-head">'
        +'<div class="pj-head-info">'
          +'<div class="pj-title-row"><h1 class="pj-title">Hábitat de gallinas</h1></div>'
          +'<div class="pj-metrics"><span class="pj-metric"><b>25\u00a0×\u00a020</b> bloques</span><span class="pj-metric"><b>'+tot+'</b> bloques totales</span><span class="pj-metric"><b>3</b> guías · '+stTot+'\u00a0pasos</span></div>'
        +'</div>'
        +'<div class="pj-3dbar">'
          +'<span class="pj-3dlbl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>Ver en 3D</span>'
          +'<div class="pj-3dbtns">'
            +'<button type="button" class="pj-3dbtn" onclick="go(\'p3d\',{m:\'e\',ly:0,tab:\'3d\',rot:0,from:\'proj\'})">Entrada</button>'
            +'<button type="button" class="pj-3dbtn" onclick="go(\'p3d\',{m:\'h\',ly:0,tab:\'3d\',rot:0,from:\'proj\'})">Canal y valla</button>'
            +'<button type="button" class="pj-3dbtn" onclick="go(\'p3d\',{m:\'p\',ly:0,tab:\'3d\',rot:0,from:\'proj\'})">Pabellón</button>'
          +'</div>'
        +'</div>'
      +'</section>'
      +'<div class="pj-grid">'
        +'<section class="pj-map-card">'
          +'<div class="pj-card-hd"><span class="pj-sec-lbl">Mapa del terreno (25\u00a0×\u00a020)</span><span class="pj-hint">Abajo = entrada principal</span></div>'
          +'<div class="pj-stage"><canvas id="hp" width="450" height="360"></canvas></div>'
          +'<div class="pj-legend"><span class="pj-leg-it"><i class="pj-leg-sw" style="background:#2f4b2a"></i>Pasto</span><span class="pj-leg-it"><i class="pj-leg-sw" style="background:#2e6ea6"></i>Canal</span><span class="pj-leg-it"><i class="pj-leg-sw" style="background:#566957"></i>Orilla</span><span class="pj-leg-it"><i class="pj-leg-sw" style="background:#7a5630"></i>Puente</span><span class="pj-leg-it"><i class="pj-leg-sw" style="background:#7d7262"></i>Camino</span><span class="pj-leg-it"><i class="pj-leg-sw" style="background:#6b5d4c"></i>Pabellón</span><span class="pj-leg-it"><i class="pj-leg-sw" style="background:#4d341f"></i>Valla</span></div>'
        +'</section>'
        +'<aside class="pj-side">'
          +'<div class="pj-card-hd"><span class="pj-sec-lbl">Guías de construcción</span><span class="pj-hint">'+stDone+' de '+stTot+'\u00a0pasos</span></div>'
          +'<div class="pj-glist">';

  ['a','b','c'].forEach(function(k,idx){
    var g=G[k],p=gProg(k),st=steps(k),dn=0;
    st.forEach(function(_,i){if(stepDone(k,i))dn++});
    var cleanSub=g.sub.replace(/(\d+)\s*x\s*(\d+)/g,'$1\u00a0×\u00a0$2').replace(/(\d+)\s+(capas|bloques|pasos)/g,'$1\u00a0$2');
    h+='<div class="pj-gcard" onclick="go(\'guide\',{g:\''+k+'\',n:'+(ST.p[k]||0)+'})">'
        +'<div class="pj-gthumb"><canvas class="ic" id="gi'+k+'" width="48" height="48"></canvas></div>'
        +'<div class="pj-gbody">'
          +'<div class="pj-gtop"><b class="pj-gtitle">'+(idx+1)+'. '+g.name+'</b><span class="pj-gbadge'+(p>=1?' done':'')+'">'+(p>=1?'Listo':pct(p)+'%')+'</span></div>'
          +'<p class="pj-gsub">'+cleanSub+'</p>'
          +'<div class="pj-gbar"><i style="width:'+pct(p)+'%"></i></div><span class="pj-gsteps">'+dn+'/'+st.length+'\u00a0pasos</span>'
        +'</div>'
        +'<svg class="pj-gchev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>'
      +'</div>';
  });

  h+='</div>'
          +'<div class="pj-actions">'
            +'<button type="button" class="pj-act-pri" onclick="go(\'guide\',{g:\''+curG+'\',n:'+curN+'})">Continuar guía →</button>'
            +'<button type="button" class="pj-act-sec" onclick="go(\'mats\')">Inventario</button>'
          +'</div>'
        +'</aside>'
      +'</div>'
    +'</main>'+bnav();
  return h;
}

/* ---------- pantalla: Guía Paso a Paso (coherente con capas y excavación) ---------- */
function parseMedTiles(med){
  return (med||[]).map(function(line){
    var idx=line.indexOf(':');
    if(idx>0)return {k:line.slice(0,idx).trim(),v:line.slice(idx+1).trim().replace(/(\d+)\s*x\s*(\d+)/g,'$1 × $2')};
    return {k:'Dato',v:line.trim().replace(/(\d+)\s*x\s*(\d+)/g,'$1 × $2')};
  });
}

function guideStepLayer(g,n){
  var s=steps(g)[n],M=MODELS[({a:'e',b:'h',c:'p'})[g]];
  if(n===0)return M.H;
  if(typeof s.v3==='number')return s.v3;
  return Math.min(M.H,Math.max(1,n));
}

function screenGuide(){
  var g=V.g,n=V.n,st=steps(g),s=st[n],N=st.length,doneCount=0;
  st.forEach(function(_,i){if(stepDone(g,i))doneCount++});
  var ok=stepDone(g,n),modelKey=({a:'e',b:'h',c:'p'})[g],stepLayer=guideStepLayer(g,n);

  var h='<header class="pj-top">'
      +'<div class="pj-top-left">'
        +'<button type="button" class="pj-back" onclick="go(\'proj\')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>Atrás</button>'
        +'<div class="pj-crumb"><span class="pj-crumb-mut">Hábitat de gallinas</span><span class="pj-crumb-sep">/</span><span class="pj-crumb-cur">'+G[g].name+'</span></div>'
      +'</div>'
      +'<div class="pj-top-right">'
        +'<span class="pj-prog-pill'+(doneCount>=N?' done':'')+'">Paso '+(n+1)+' de '+N+'</span>'
        +'<div class="steve-av wc-top-av" onclick="go(\'prog\')" title="Mi progreso"><svg viewBox="0 0 8 8"><use href="#steve-face"/></svg></div>'
      +'</div>'
    +'</header>'
    +'<main class="gd-main">'
      +'<section class="gd-stepper-card"><div class="gd-dots">';
  st.forEach(function(_,i){
    var isDone=stepDone(g,i),isCur=(i==n);
    h+='<button type="button" class="gd-dot'+(isCur?' c':(isDone?' d':''))+'" onclick="go(\'guide\',{n:'+i+'})">'+(isDone&&!isCur?'✓ ':'')+(i+1)+'</button>';
  });
  h+='</div><div class="gd-prog-line"><i style="width:'+(doneCount*100/N)+'%"></i></div></section>'
      +'<div class="gd-grid">'
        +'<div class="gd-col">'
          +'<section class="gd-head-card"><h1 class="gd-title">'+s.t+'</h1><p class="gd-desc">'+s.i+'</p></section>'
          +'<section class="gd-box"><div class="gd-box-hd"><span class="gd-box-lbl">'+(s.mat?'Materiales (marca los que ya tienes)':'Qué hacer')+'</span>'+(s.mat?'<button type="button" class="gd-mini-btn" onclick="markAll()">Marcar todo</button>':'')+'</div>';

  var a=s.mat?s.b:null;
  s.tk.forEach(function(t,i){
    var k=g+':'+n+':'+i,checked=ck(k)?'checked':'';
    h+='<label class="gd-tk"><input type="checkbox" '+checked+' onchange="tick(\''+k+'\')">'
        +'<span class="gd-chk" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>'
        +(a?sw(a[i])+'<span class="gd-tk-copy">'+t+(a[i].nt?'<span class="gd-nt">'+a[i].nt+'</span>':'')+'</span><span class="gd-q">'+(a[i].tool?'herramienta':'x '+a[i].q)+'</span>':'<span class="gd-tk-copy">'+t+'</span>')
      +'</label>';
  });
  h+='</section>';

  if(!s.mat){
    var tot=0;
    h+='<section class="gd-box"><div class="gd-box-hd"><span class="gd-box-lbl">Bloques de este paso</span></div>';
    s.b.forEach(function(it,i){if(!it.tool)tot+=it.q;h+='<div class="gd-bl"><div class="num">'+(i+1)+'</div>'+sw(it)+'<span class="grow"><b>'+it.n+'</b>'+(it.nt?'<span>'+it.nt+'</span>':'')+'</span><b>'+(it.tool?'herramienta':'x '+it.q)+'</b></div>'});
    h+='<div class="gd-tot">Total: '+tot+' bloques (herramientas aparte)</div></section>';
  }else{
    h+='<div class="gd-box" style="padding:12px 16px"><div class="gd-tot" style="border-top:0;padding-top:0;margin-top:0">Total de bloques colocables: '+gTotal(g)+'</div></div>';
  }

  h+='</div><div class="gd-col">'
          +'<section class="gd-box">'
            +'<div class="gd-box-hd"><span class="gd-box-lbl">'+(s.plan?'Plano cenital (abajo = entrada)':s.path?'Plano del camino (arriba = hábitat)':stepLayer===0?'Vista previa 3D: Excavación (Capa 0)':n===0?'Vista previa 3D: Modelo completo':'Vista previa 3D (hasta Capa '+stepLayer+')')+'</span></div>'
            +'<div class="gd-stage">'
              +(s.plan?'<canvas id="sp" width="275" height="220"></canvas>':s.path?'<canvas id="sp" width="100" height="260" style="width:150px"></canvas>':'<canvas id="gd-iso" width="440" height="260"></canvas>')
            +'</div>'
            +(s.plan?'<div class="lgd"><span><i style="background:#2f4b2a"></i>Pasto</span><span><i style="background:#4b3722"></i>Cavado</span><span><i style="background:#566957"></i>Orilla</span><span><i style="background:#2e6ea6"></i>Agua</span><span><i style="background:#7a5630"></i>Puente</span><span><i style="background:#4d341f"></i>Valla</span><span><i style="background:#7d7262"></i>Camino</span><span><i style="background:#6b5d4c"></i>Pabellón</span></div>':'')
            +'<button type="button" class="gd-v3-btn" onclick="go(\'p3d\',{m:\''+modelKey+'\',ly:'+stepLayer+',tab:\'3d\',rot:0,from:\'guide\'})">'+(stepLayer===0?'Abrir excavación 3D con cotas →':'Abrir visor 3D por capas →')+'</button>'
            +(s.lay?'<button type="button" class="gd-v3-btn" onclick="go(\'layers\',{ly:'+(n==3?2:n==4?6:n==5?1:8)+',tab:\'cap\'})">Ver plano por capas de la entrada</button>':'')
          +'</section>';

  if(s.med){
    var tiles=parseMedTiles(s.med);
    h+='<section class="gd-box"><div class="gd-box-hd"><span class="gd-box-lbl">Medidas clave</span></div><div class="gd-med-grid">';
    tiles.forEach(function(tl){h+='<div class="gd-med-tile"><span class="gd-med-k">'+tl.k+'</span><span class="gd-med-v">'+tl.v+'</span></div>'});
    h+='</div></section>';
  }

  h+='<div class="gd-nav">'
            +'<button type="button" class="gd-nav-back" '+(n==0?'disabled':'')+' onclick="go(\'guide\',{n:'+(n-1)+'})">← Atrás</button>'
            +'<button type="button" class="gd-nav-next" '+(ok?'':'disabled')+' onclick="'+(n==N-1?'finish()':'go(\'guide\',{n:'+(n+1)+'})')+'">'+(n==N-1?'Terminar guía':'Listo, siguiente →')+'</button>'
          +'</div>'
        +'</div>'
      +'</div>'
    +'</main>'+bnav();
  return h;
}

/* ---------- pantallas internas: Capas, Materiales y Progreso ---------- */
function screenLayers(){var h=hdr('Entrada por capas','Estilo torii','go(\'guide\',{g:\'a\',n:'+V.n+'})')+'<main><div class="tabs"><button class="'+(V.tab=='cap'?'on':'')+'" onclick="go(\'layers\',{tab:\'cap\'})">Capa por capa</button><button class="'+(V.tab=='fr'?'on':'')+'" onclick="go(\'layers\',{tab:\'fr\'})">De frente</button><button class="'+(V.tab=='bl'?'on':'')+'" onclick="go(\'layers\',{tab:\'bl\'})">Bloques</button></div>';
if(V.tab=='cap'){var L=LAY[V.ly],seen={},tot=0;L.r.join('').split('').forEach(function(t){if(t!='.')seen[t]=1});
h+='<div class="how"><b>Cómo leerlo:</b> cada capa es una rebanada de la entrada vista desde arriba. Construye de la capa 0 hacia arriba. Lo pálido ya lo pusiste en la capa de abajo.</div><div class="chips">';
for(var i=0;i<10;i++)h+='<button class="'+(i==V.ly?'on':'')+'" onclick="go(\'layers\',{ly:'+i+'})">'+i+'</button>';
h+='</div><h2>Capa '+V.ly+' de 9: '+L.t+'</h2><div class="tx">'+L.s+'</div><div class="paper light"><canvas id="lc" width="320" height="170"></canvas></div><div class="card">';
Object.keys(seen).forEach(function(t){var cs=coords(L.r,t);tot+=cs.length;h+='<div class="bl"><canvas class="ic ls" width="28" height="28" data-t="'+t+'" style="width:28px;height:28px;border-width:1px"></canvas><span class="grow">'+NM[t]+'<span class="nt">En: '+cs.join(', ')+'</span></span><b>x '+cs.length+'</b></div>'});
h+='<div class="tot">Total de la capa: '+tot+' bloques</div></div><div class="tip">Consejo: '+L.tip+'</div><div class="nav2"><button class="btn sec2" '+(V.ly==0?'disabled':'')+' onclick="go(\'layers\',{ly:'+(V.ly-1)+'})">Capa anterior</button><button class="btn" '+(V.ly==9?'disabled':'')+' onclick="go(\'layers\',{ly:'+(V.ly+1)+'})">Capa siguiente</button></div>'}
else if(V.tab=='fr')h+='<div class="tx">Así se ve desde el frente. Los números de la izquierda son las capas.</div><div class="paper light"><canvas id="fc" width="340" height="332"></canvas></div>';
else{var T={};LAY.forEach(function(L,n){'ABGOLDSMC'.split('').forEach(function(t){var k=coords(L.r,t).length;if(k){T[t]=T[t]||{q:0,l:[]};T[t].q+=k;T[t].l.push(n)}})});
h+='<div class="tx">Todo lo que necesitas y en qué capas va.</div><div class="card"><table><tr><th></th><th>Bloque</th><th style="text-align:right">Cant.</th><th>Capas</th></tr>';var tt=8;
'ABGOLDSMC'.split('').forEach(function(t){if(T[t]){tt+=T[t].q;h+='<tr><td><canvas class="ic ls" width="28" height="28" data-t="'+t+'" style="width:28px;height:28px;border-width:1px"></canvas></td><td>'+NM[t]+'</td><td class="n">'+T[t].q+'</td><td>'+T[t].l.join(', ')+'</td></tr>'}});
h+='<tr><td></td><td>Enredaderas</td><td class="n">8</td><td>sin capa</td></tr><tr><td></td><td><b>Total</b></td><td class="n">'+tt+'</td><td></td></tr></table></div>'}
return h+'</main>'+bnav()}
function screenMats(){var m={},o=[],tot=0;['a','b','c'].forEach(function(g){agg(g).forEach(function(x){if(!m[x.n]){m[x.n]={n:x.n,q:0,t:x.t,c:x.c,tool:x.tool};o.push(m[x.n])}if(x.tool)m[x.n].q=1;else m[x.n].q+=x.q})});
var h=hdr('Materiales','Hábitat de gallinas, todas las guías')+'<main><div class="tx">Marca lo que ya tienes en tu inventario.</div><div class="card">',have=0;
o.forEach(function(x){if(!x.tool)tot+=x.q;var k='m:'+x.n;if(ck(k))have++;h+='<label class="tk"><input type="checkbox" '+(ck(k)?'checked':'')+' onchange="tick(\''+k+'\')">'+sw(x)+'<span>'+x.n+(x.tool?'<span class="nt">herramienta</span>':'')+'</span><span class="q">'+(x.tool?'':'x '+x.q)+'</span></label>'});
return h+'<div class="tot">Total: '+tot+' bloques · Tienes '+have+' de '+o.length+' materiales</div></div></main>'+bnav()}
function screenProg(){var h=hdr('Mi progreso','Lo que ya construiste')+'<main>';['a','b','c'].forEach(function(k){var p=gProg(k);h+='<div class="card"><b>'+G[k].name+'</b><div class="bar"><i style="width:'+pct(p)+'%"></i></div><span class="nt" style="margin-top:6px">'+pct(p)+'% · '+steps(k).length+' pasos</span></div>'});
return h+'<button class="btn sec2" style="margin-top:20px" onclick="resetAll()">Borrar todo mi progreso</button></main>'+bnav()}

/* ---------- acciones y ciclo de renderizado ---------- */
function tick(k){ST.c[k]=!ST.c[k];save();var y=window.scrollY;render();window.scrollTo(0,y)}
function markAll(){var g=V.g,s=steps(g)[V.n];s.tk.forEach(function(t,i){ST.c[g+':'+V.n+':'+i]=true});save();render()}
function finish(){ST.p[V.g]=0;save();toast('¡Guía terminada!');go('proj')}
function resetAll(){if(confirm('¿Seguro que quieres borrar todo tu progreso?')){ST={c:{},p:{},ly:{}};save();render()}}
function render(){var s=V.s,h='';SWL=[];if(V.s=='guide'){ST.p[V.g]=V.n;save()}
h=s=='welcome'?screenWelcome():s=='home'?screenHome():s=='proj'?screenProj():s=='guide'?screenGuide():s=='layers'?screenLayers():s=='p3d'?screenP3d():s=='mats'?screenMats():screenProg();
document.getElementById('app').innerHTML=h;
after()}
function after(){var s=V.s;
if(s=='home'){drawMcScene('hm-cv-gallinas','gallinas');drawMcScene('hm-cv-vacas','vacas');drawMcScene('hm-cv-cerdos','cerdos')}
if(s=='proj'){var hp=document.getElementById('hp');plan(hp,8,true,18);iconDraw('gia','B',4);iconDraw('gib','V',6);iconDraw('gic','W',8)}
if(s=='guide'){
  var sp=document.getElementById('sp'),st=steps(V.g)[V.n];
  if(sp){if(st.plan)plan(sp,st.plan,false,11);else pathPlan(sp)}
  var giso=document.getElementById('gd-iso');
  if(giso){var M=MODELS[({a:'e',b:'h',c:'p'})[V.g]];isoDraw(giso,M,guideStepLayer(V.g,V.n),false,false,0)}
}
if(s=='layers'){var lc=document.getElementById('lc'),fc=document.getElementById('fc');if(lc)drawLayer(lc,V.ly);if(fc)drawFront(fc);document.querySelectorAll('canvas.ls').forEach(function(c){topc(c.getContext('2d'),c.dataset.t,0,0,28,3)})}
if(s=='p3d')updP3d();
paintSw()}
render();
if('serviceWorker' in navigator&&location.protocol.indexOf('http')==0){navigator.serviceWorker.register('sw.js').catch(function(){})}
