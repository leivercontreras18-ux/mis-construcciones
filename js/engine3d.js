/* ---------- Motor Isométrico 3D Estilo Minecraft (yWorld + Texturas 8x8 + Zoom/Pan) ---------- */
var COLS='ABCDEFGHIJKLMNOPQRSTUVWXY';
var MC_TEX_CACHE={};

function shade(hex,f){
  var n=parseInt(hex.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
  return 'rgb('+Math.min(255,Math.round(r*f))+','+Math.min(255,Math.round(g*f))+','+Math.min(255,Math.round(b*f))+')';
}

function lum(hex){
  var n=parseInt(hex.slice(1),16);
  return (((n>>16)&255)*0.3+((n>>8)&255)*0.59+(n&255)*0.11);
}

function rotCoord(x,z,W,D,rot){
  if(rot===1)return {x:D-1-z,z:x};
  if(rot===2)return {x:W-1-x,z:D-1-z};
  if(rot===3)return {x:z,z:W-1-x};
  return {x:x,z:z};
}

function hexToRgb(hex){
  var n=parseInt((hex||'#888888').slice(1),16);
  return [(n>>16)&255,(n>>8)&255,n&255];
}

function rgbShift(rgb,d){
  return 'rgb('+Math.max(0,Math.min(255,Math.round(rgb[0]+d)))+','+Math.max(0,Math.min(255,Math.round(rgb[1]+d)))+','+Math.max(0,Math.min(255,Math.round(rgb[2]+d)))+')';
}

/* Generador cacheado de texturas 8x8 estilo Minecraft */
function getMcTex(kind,face,baseHex){
  var key=kind+'|'+face+'|'+(baseHex||'');
  if(MC_TEX_CACHE[key])return MC_TEX_CACHE[key];

  var cv=document.createElement('canvas');
  cv.width=8;cv.height=8;
  var g=cv.getContext('2d');
  var rgb=hexToRgb(baseHex||'#888888');
  var seed=0;
  for(var s=0;s<key.length;s++)seed=(seed*31+key.charCodeAt(s))%9973;
  var r=rnd(seed+17);

  function p(x,y,col){g.fillStyle=col;g.fillRect(x,y,1,1)}
  function fillNoise(baseRgb,amp){
    for(var y=0;y<8;y++)for(var x=0;x<8;x++)p(x,y,rgbShift(baseRgb,(r()-0.5)*amp));
  }

  if(kind==='grass'){
    if(face==='top'){
      fillNoise([92,148,54],28);
      for(var i=0;i<6;i++)p(Math.floor(r()*8),Math.floor(r()*8),'#477a28');
    }else{
      fillNoise([126,90,58],26);
      for(var x=0;x<8;x++){
        p(x,0,'#5c9436');
        p(x,1,r()>0.25?'#4d802b':'#7a5636');
        if(r()>0.55)p(x,2,'#447325');
      }
      for(var j=0;j<5;j++)p(Math.floor(r()*8),3+Math.floor(r()*5),'#593d25');
    }
  }else if(kind==='dirt'){
    fillNoise(rgb,30);
    for(var k=0;k<8;k++)p(Math.floor(r()*8),Math.floor(r()*8),r()>0.5?'rgba(210,200,185,0.45)':'rgba(40,24,10,0.38)');
  }else if(kind==='brick'||kind==='mossy'||kind==='slate'){
    fillNoise(rgb,20);
    g.fillStyle='rgba(0,0,0,0.34)';
    g.fillRect(0,3,8,1);g.fillRect(0,7,8,1);
    g.fillRect(3,0,1,3);g.fillRect(7,0,1,3);
    g.fillRect(1,4,1,3);g.fillRect(5,4,1,3);
    if(kind==='mossy'){
      for(var m=0;m<10;m++)p(Math.floor(r()*8),Math.floor(r()*8),r()>0.4?'#4c8a32':'#386b24');
    }
  }else if(kind==='cobble'){
    fillNoise(rgb,36);
    for(var c0=0;c0<10;c0++){
      p(Math.floor(r()*8),Math.floor(r()*8),r()>0.5?'rgba(0,0,0,0.32)':'rgba(255,255,255,0.22)');
    }
    g.fillStyle='rgba(0,0,0,0.25)';
    g.fillRect(0,2,4,1);g.fillRect(4,5,4,1);g.fillRect(3,0,1,4);g.fillRect(5,4,1,4);
  }else if(kind==='gravel'){
    fillNoise(rgb,42);
    for(var gv=0;gv<10;gv++)p(Math.floor(r()*8),Math.floor(r()*8),r()>0.5?'rgba(255,255,255,0.2)':'rgba(0,0,0,0.28)');
  }else if(kind==='log'){
    if(face==='top'){
      fillNoise([122,88,52],18);
      g.strokeStyle='#4a301a';g.lineWidth=1;
      g.strokeRect(0.5,0.5,7,7);
      g.strokeStyle='#6e4b2a';
      g.strokeRect(2.5,2.5,3,3);
    }else{
      fillNoise(rgb,20);
      for(var lx=0;lx<8;lx+=2){
        g.fillStyle=lx%4===0?'rgba(0,0,0,0.28)':'rgba(255,255,255,0.08)';
        g.fillRect(lx,0,1,8);
      }
      for(var ln=0;ln<6;ln++)p(Math.floor(r()*8),Math.floor(r()*8),'rgba(0,0,0,0.35)');
    }
  }else if(kind==='plank'){
    fillNoise(rgb,18);
    g.fillStyle='rgba(0,0,0,0.28)';
    g.fillRect(0,2,8,1);g.fillRect(0,5,8,1);
    g.fillRect(4,0,1,2);g.fillRect(1,3,1,2);g.fillRect(6,6,1,2);
  }else if(kind==='barrel'){
    if(face==='top'){
      fillNoise(rgb,18);
      g.fillStyle='rgba(0,0,0,0.35)';
      g.fillRect(0,0,8,1);g.fillRect(0,7,8,1);g.fillRect(0,0,1,8);g.fillRect(7,0,1,8);
      g.fillRect(3,2,2,1);
    }else{
      fillNoise(rgb,18);
      g.fillStyle='#2f333d';
      g.fillRect(0,1,8,1);g.fillRect(0,6,8,1);
      g.fillStyle='rgba(0,0,0,0.25)';
      g.fillRect(2,0,1,8);g.fillRect(5,0,1,8);
    }
  }else if(kind==='hay'){
    fillNoise([212,172,54],28);
    for(var hx=0;hx<8;hx+=2){g.fillStyle='rgba(145,105,20,0.35)';g.fillRect(hx,0,1,8)}
    if(face!=='top'){
      g.fillStyle='#a83226';
      g.fillRect(0,2,8,1);g.fillRect(0,5,8,1);
    }
  }else if(kind==='azalea'){
    fillNoise([74,132,48],34);
    for(var az=0;az<9;az++)p(Math.floor(r()*8),Math.floor(r()*8),r()>0.35?'#e879b9':'#f9a8d4');
    for(var az2=0;az2<6;az2++)p(Math.floor(r()*8),Math.floor(r()*8),'#315e20');
  }else if(kind==='cherry'){
    fillNoise([238,162,196],34);
    for(var ch=0;ch<10;ch++)p(Math.floor(r()*8),Math.floor(r()*8),r()>0.5?'#ffffff':'#d66d9e');
  }else if(kind==='moss'){
    fillNoise([96,154,50],32);
    for(var ms=0;ms<8;ms++)p(Math.floor(r()*8),Math.floor(r()*8),r()>0.5?'#7bc43d':'#417321');
  }else if(kind==='water'){
    fillNoise([58,118,228],22);
    g.fillStyle='rgba(255,255,255,0.26)';
    g.fillRect(1,2,3,1);g.fillRect(4,5,3,1);
  }else{
    fillNoise(rgb,22);
  }

  MC_TEX_CACHE[key]=cv;
  return cv;
}

function resolveTexKind(M,v){
  var sh=v.shape,t=v.t;
  if(sh==='brick'||sh==='mossy'||sh==='cobble'||sh==='gravel'||sh==='hay'||sh==='azalea'||sh==='cherry'||sh==='water')return sh;
  if(t==='O')return 'log';
  if(t==='R')return 'barrel';
  if(t==='D'||t==='N'||t==='S'||t==='F'||t==='G')return 'plank';
  if(t==='T')return 'dirt';
  if(t==='M')return 'moss';
  if(t==='E'||t==='P'||t==='Z')return 'slate';
  if(t==='U')return 'brick';
  return 'plain';
}

function digStats(M){
  if(!M.dig)return null;
  var g=M.dig.grid,area=0,vol=0,maxD=0,minD=99,minX=999,maxX=-1,minZ=999,maxZ=-1,byD={};
  var minRun=999;
  for(var z=0;z<M.D;z++){
    var run=0;
    for(var x=0;x<M.W;x++){
      var d=g[z][x]||0;
      if(d>0){
        area++;vol+=d;run++;
        if(d>maxD)maxD=d;if(d<minD)minD=d;
        if(x<minX)minX=x;if(x>maxX)maxX=x;
        if(z<minZ)minZ=z;if(z>maxZ)maxZ=z;
        byD[d]=(byD[d]||0)+1;
      }else{
        if(run>0&&run<minRun)minRun=run;
        run=0;
      }
    }
    if(run>0&&run<minRun)minRun=run;
  }
  var w=maxX>=minX?maxX-minX+1:0;
  var l=maxZ>=minZ?maxZ-minZ+1:0;
  var armW=(minRun<999&&minRun<w)?minRun:w;
  return {area:area,vol:vol,maxD:maxD,minD:minD===99?0:minD,w:w,l:l,armW:armW,minX:minX,maxX:maxX,minZ:minZ,maxZ:maxZ,byD:byD};
}

function blockPhysics(M,v){
  var s=(M.S&&M.S[v.t])||'cube';
  var yW=v.y,h=1;

  if(M.id==='e'||M.id==='p'){
    yW=(v.y===0)?-1:(v.y-1);
  }else if(M.id==='h'){
    if(v.y===0){yW=-2;}
    else if(v.y===1){yW=-1;h=0.88;}
    else if(v.y===2){
      if(v.t==='G'||v.t==='A'||v.t==='B'||v.t==='T'){yW=-1;h=1;}
      else if(v.t==='D'){yW=0;h=0.5;}
      else if(v.t==='N'){yW=-0.08;h=0.06;}
      else{yW=0;h=1;}
    }else if(v.y===3){
      var onDeck=(v.x>=10&&v.x<=14&&v.z>=14&&v.z<=18);
      yW=onDeck?0.5:0;
    }else if(v.y===4){
      var onPost=(v.z===14&&(v.x===10||v.x===14));
      yW=onPost?1.5:1;
    }else if(v.y===5){
      yW=2.5;
    }
  }

  if(s==='slab')h=0.5;
  else if(s==='carpet')h=0.08;
  else if(s==='lily')h=0.06;
  else if(s==='water')h=0.88;

  return {yW:yW,h:h,shape:s};
}

function drawPerimeterCoords(c,P,rW,rD,rot,yBase){
  c.fillStyle='#cbd5e1';
  c.font='600 9.5px Inter,sans-serif';
  c.textAlign='center';
  c.textBaseline='middle';
  var stepX=rW>16?2:1,stepZ=rD>16?2:1;
  for(var rx=0;rx<rW;rx+=stepX){
    var lp=P(rx+0.5,rD+0.58,yBase);
    var lblX=(rot===0)?COLS[rx]:(rot===2)?COLS[rW-1-rx]:(rot===1)?(rW-rx):(rx+1);
    c.fillText(lblX,lp[0],lp[1]+4);
  }
  for(var rz=0;rz<rD;rz+=stepZ){
    var rp=P(rW+0.62,rz+0.5,yBase);
    var lblZ=(rot===0)?(rz+1):(rot===2)?(rD-rz):(rot===1)?COLS[rz]:COLS[rD-1-rz];
    c.fillText(lblZ,rp[0],rp[1]+4);
  }
}

function drawBadge(c,W,H,pt,txt,bg,bd,fg){
  c.font='700 10px Inter,sans-serif';
  var tw=c.measureText(txt).width+14,th=20;
  var bx=Math.max(8,Math.min(W-tw-8,pt[0]-tw/2));
  var by=Math.max(8,Math.min(H-th-8,pt[1]-th/2));
  c.fillStyle=bg||'#181b23';
  c.strokeStyle=bd||'#f59e0b';
  c.lineWidth=1.1;
  c.beginPath();
  c.roundRect(bx,by,tw,th,5);
  c.fill();
  c.stroke();
  c.fillStyle=fg||'#fde68a';
  c.textAlign='center';
  c.textBaseline='middle';
  c.fillText(txt,bx+tw/2,by+th/2+0.5);
}

function drawTexFace(c,texCv,O,U,V,darkAlpha,strokeCol,lw){
  c.save();
  c.imageSmoothingEnabled=false;
  c.transform((U[0]-O[0])/8,(U[1]-O[1])/8,(V[0]-O[0])/8,(V[1]-O[1])/8,O[0],O[1]);
  c.drawImage(texCv,0,0,8,8);
  if(darkAlpha>0){
    c.fillStyle='rgba(0,0,0,'+darkAlpha+')';
    c.fillRect(0,0,8,8);
  }
  c.restore();
  if(strokeCol){
    c.beginPath();
    c.moveTo(O[0],O[1]);c.lineTo(U[0],U[1]);
    c.lineTo(U[0]+V[0]-O[0],U[1]+V[1]-O[1]);
    c.lineTo(V[0],V[1]);c.closePath();
    c.strokeStyle=strokeCol;c.lineWidth=lw||0.55;c.stroke();
  }
}

/* ---------- Interacción Zoom (rueda) + Pan (arrastrar) en cualquier Canvas 3D ---------- */
function bindIsoCamera(cv,getCam,onChange){
  if(!cv||cv._isoBound)return;
  cv._isoBound=true;
  cv.style.cursor='grab';
  cv.style.touchAction='none';

  var drag=false,lx=0,ly=0;
  function toCanvasScale(dx,dy){
    var rect=cv.getBoundingClientRect();
    return [dx*(cv.width/(rect.width||cv.width)),dy*(cv.height/(rect.height||cv.height))];
  }

  cv.addEventListener('wheel',function(e){
    e.preventDefault();
    var cam=getCam();
    var factor=e.deltaY<0?1.15:0.87;
    cam.zoom=Math.max(0.6,Math.min(3.5,+(cam.zoom*factor).toFixed(3)));
    onChange();
  },{passive:false});

  cv.addEventListener('pointerdown',function(e){
    drag=true;lx=e.clientX;ly=e.clientY;
    cv.style.cursor='grabbing';
    if(cv.setPointerCapture)cv.setPointerCapture(e.pointerId);
  });

  cv.addEventListener('pointermove',function(e){
    if(!drag)return;
    var cam=getCam();
    var d=toCanvasScale(e.clientX-lx,e.clientY-ly);
    cam.panX+=d[0];cam.panY+=d[1];
    lx=e.clientX;ly=e.clientY;
    onChange();
  });

  function endDrag(){drag=false;cv.style.cursor='grab'}
  cv.addEventListener('pointerup',endDrag);
  cv.addEventListener('pointercancel',endDrag);

  cv.addEventListener('dblclick',function(){
    var cam=getCam();
    cam.zoom=1;cam.panX=0;cam.panY=0;
    onChange();
  });
}

/* ---------- Capa 0: Excavación 3D con cotas y cámara Zoom/Pan ---------- */
function isoDrawDig(cv,M,rot,cotas,cam){
  rot=((rot||0)%4+4)%4;
  cam=cam||{zoom:1,panX:0,panY:0};
  var zScale=cam.zoom||1,pxOff=cam.panX||0,pyOff=cam.panY||0;
  var showCotas=(cotas!==false);
  var rW=(rot%2===1)?M.D:M.W,rD=(rot%2===1)?M.W:M.D;
  var c=cv.getContext('2d'),W=cv.width,H=cv.height;
  var st=digStats(M),baseThick=Math.max(1.2,st.maxD+0.55);
  var hwW=Math.floor((W-116)/(rW+rD));
  var hwH=Math.floor((H-54)/((rW+rD)*0.5+baseThick*0.85+0.9));
  var hw=Math.max(6.5,Math.min(17,hwW,hwH))*zScale,hh=hw/2,cb=Math.max(7.5,Math.round(hw*0.85));

  px(c,0,0,W,H,'#111318');
  c.strokeStyle='rgba(255,255,255,0.035)';c.lineWidth=1;
  for(var gx=0;gx<W;gx+=24){c.beginPath();c.moveTo(gx,0);c.lineTo(gx,H);c.stroke()}
  for(var gy=0;gy<H;gy+=24){c.beginPath();c.moveTo(0,gy);c.lineTo(W,gy);c.stroke()}

  var ox=rD*hw+(W-(rW+rD)*hw)/2+pxOff;
  var oy=(H-((rW+rD)*hh+baseThick*cb))/2-4+pyOff;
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

  var grassTop=getMcTex('grass','top','#5c9436');
  var grassSide=getMcTex('grass','side','#7a5636');

  for(rx=0;rx<rW;rx++){
    drawTexFace(c,grassSide,P(rx,rD,0),P(rx+1,rD,0),P(rx,rD,-baseThick),0.22,'rgba(0,0,0,0.35)',0.6);
  }
  for(rz=0;rz<rD;rz++){
    drawTexFace(c,grassSide,P(rW,rz,0),P(rW,rz+1,0),P(rW,rz,-baseThick),0.38,'rgba(0,0,0,0.35)',0.6);
  }

  var minX=999,maxX=-1,minZ=999,maxZ=-1,midList=[];
  for(rz=0;rz<rD;rz++){
    for(rx=0;rx<rW;rx++){
      var d=RG[rz][rx];
      if(d===0){
        drawTexFace(c,grassTop,P(rx,rz,0),P(rx+1,rz,0),P(rx,rz+1,0),0,'rgba(0,0,0,0.18)',0.55);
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

  drawPerimeterCoords(c,P,rW,rD,rot,-baseThick*0.95);

  if(showCotas&&maxX>=minX){
    var digW=maxX-minX+1,digL=maxZ-minZ+1;
    var wx1=P(minX,minZ-0.35,0.2),wx2=P(maxX+1,minZ-0.35,0.2);
    c.strokeStyle='#fbbf24';c.lineWidth=1.2;c.beginPath();c.moveTo(wx1[0],wx1[1]);c.lineTo(wx2[0],wx2[1]);c.stroke();
    var wLbl=st.armW<digW?('↔ Total: '+digW+' · Brazo: '+st.armW+' blq'):('↔ Ancho: '+digW+' blq');
    drawBadge(c,W,H,[(wx1[0]+wx2[0])/2-14,(wx1[1]+wx2[1])/2-14],wLbl);

    var lx1=P(maxX+1.35,minZ,0.2),lx2=P(maxX+1.35,maxZ+1,0.2);
    c.strokeStyle='#fbbf24';c.lineWidth=1.2;c.beginPath();c.moveTo(lx1[0],lx1[1]);c.lineTo(lx2[0],lx2[1]);c.stroke();
    drawBadge(c,W,H,[(lx1[0]+lx2[0])/2+28,(lx1[1]+lx2[1])/2-10],'↕ Largo: '+digL+' blq');

    var mid=midList[Math.floor(midList.length/2)];
    if(mid){
      var mp=P(mid.x+0.5,mid.z+0.5,-mid.d);
      var dTxt=st.minD===st.maxD?('-'+st.maxD+' blq'):('-'+st.minD+' a -'+st.maxD+' blq');
      drawBadge(c,W,H,[mp[0],mp[1]],dTxt,'#291f14','#f59e0b','#fde68a');
    }
  }
}

/* ---------- Motor 3D Principal Estilo Minecraft con Zoom/Pan ---------- */
function isoDraw(cv,M,N,ex,solo,rot,cotas,cam){
  if(N===0&&M.dig){isoDrawDig(cv,M,rot,cotas,cam);return}
  rot=((rot||0)%4+4)%4;
  cam=cam||{zoom:1,panX:0,panY:0};
  var zScale=cam.zoom||1,pxOff=cam.panX||0,pyOff=cam.panY||0;
  var showCotas=(cotas!==false);
  var rW=(rot%2===1)?M.D:M.W,rD=(rot%2===1)?M.W:M.D;
  var c=cv.getContext('2d'),W=cv.width,H=cv.height;
  var st=M.dig?digStats(M):{maxD:0};
  var baseThick=Math.max(0.95,(st.maxD||0)+0.4);
  var exGap=ex?0.45:0;
  var maxTop=Math.max(2,Math.min(M.H,N)*(1+exGap));

  var hwW=Math.floor((W-88)/(rW+rD));
  var hwH=Math.floor((H-48)/((rW+rD)*0.5+(maxTop+baseThick)*0.92+1.2));
  var hw=Math.max(6.5,Math.min(16,hwW,hwH))*zScale,hh=hw/2,cb=Math.max(7.5,Math.round(hw*0.92));

  px(c,0,0,W,H,'#111318');
  c.strokeStyle='rgba(255,255,255,0.035)';c.lineWidth=1;
  for(var gx=0;gx<W;gx+=24){c.beginPath();c.moveTo(gx,0);c.lineTo(gx,H);c.stroke()}
  for(var gy=0;gy<H;gy+=24){c.beginPath();c.moveTo(0,gy);c.lineTo(W,gy);c.stroke()}

  var totalH=(rW+rD)*hh+(maxTop+baseThick)*cb;
  var ox=rD*hw+(W-(rW+rD)*hw)/2+pxOff;
  var oy=maxTop*cb+(H-totalH)/2-8+pyOff;

  function P(x,z,y){return [(x-z)*hw+ox,(x+z)*hh-y*cb+oy]}
  function poly(a,f,sk,lw){
    c.beginPath();c.moveTo(a[0][0],a[0][1]);
    for(var i=1;i<a.length;i++)c.lineTo(a[i][0],a[i][1]);
    c.closePath();c.fillStyle=f;c.fill();
    if(sk){c.strokeStyle=sk;c.lineWidth=lw||0.6;c.stroke()}
  }

  var RG=[],rz,rx;
  for(rz=0;rz<rD;rz++){RG[rz]=[];for(rx=0;rx<rW;rx++)RG[rz][rx]=0}
  if(M.dig){
    for(var z0=0;z0<M.D;z0++)for(var x0=0;x0<M.W;x0++){
      var rc0=rotCoord(x0,z0,M.W,M.D,rot);
      RG[rc0.z][rc0.x]=M.dig.grid[z0][x0]||0;
    }
  }

  var embedded={},occ={},list=[];
  M.V.forEach(function(v){
    if(v.y>=N)return;
    var rc=rotCoord(v.x,v.z,M.W,M.D,rot);
    var ph=blockPhysics(M,v);
    occ[rc.x+','+rc.z+','+v.y]=v.t;
    if(ph.yW===-1&&ph.h>=0.95)embedded[rc.x+','+rc.z]=true;
    if(solo&&v.y!==N-1)return;
    var yDraw=ph.yW+(ex?v.y*exGap:0);
    list.push({x:rc.x,z:rc.z,ox:v.x,oz:v.z,y:v.y,yW:yDraw,h:ph.h,t:v.t,shape:ph.shape});
  });

  if(M.ground&&!solo){
    var grassTop=getMcTex('grass','top','#5c9436');
    var grassSide=getMcTex('grass','side','#7a5636');
    for(rx=0;rx<rW;rx++){
      drawTexFace(c,grassSide,P(rx,rD,0),P(rx+1,rD,0),P(rx,rD,-baseThick),0.22,'rgba(0,0,0,0.32)',0.55);
    }
    for(rz=0;rz<rD;rz++){
      drawTexFace(c,grassSide,P(rW,rz,0),P(rW,rz+1,0),P(rW,rz,-baseThick),0.38,'rgba(0,0,0,0.32)',0.55);
    }
    for(rz=0;rz<rD;rz++){
      for(rx=0;rx<rW;rx++){
        var d=RG[rz][rx];
        if(d===0){
          if(!embedded[rx+','+rz]){
            drawTexFace(c,grassTop,P(rx,rz,0),P(rx+1,rz,0),P(rx,rz+1,0),0,'rgba(0,0,0,0.16)',0.45);
          }
        }else{
          var dBack=rz>0?RG[rz-1][rx]:0;
          if(dBack<d)poly([P(rx,rz,-d),P(rx+1,rz,-d),P(rx+1,rz,-dBack),P(rx,rz,-dBack)],'#5c3f26','rgba(0,0,0,0.28)',0.6);
          var dLeft=rx>0?RG[rz][rx-1]:0;
          if(dLeft<d)poly([P(rx,rz,-d),P(rx,rz+1,-d),P(rx,rz+1,-dLeft),P(rx,rz,-dLeft)],'#4a311c','rgba(0,0,0,0.28)',0.6);
          poly([P(rx,rz,-d),P(rx+1,rz,-d),P(rx+1,rz+1,-d),P(rx,rz+1,-d)],'#664528','rgba(0,0,0,0.28)',0.6);
        }
      }
    }
  }

  list.sort(function(a,b){return (a.x+a.z)-(b.x+b.z)||a.yW-b.yW||a.y-b.y});

  function mcBox(x0,z0,y0,w,d,h,base,st,alpha,texKind){
    if(alpha!=null)c.globalAlpha=alpha;
    var sk=st||'rgba(0,0,0,0.26)',lw=st?1.2:0.45;
    var pT0=P(x0,z0,y0+h),pTx=P(x0+w,z0,y0+h),pTz=P(x0,z0+d,y0+h),pTxy=P(x0+w,z0+d,y0+h);
    var pBz=P(x0,z0+d,y0),pBxy=P(x0+w,z0+d,y0),pBx=P(x0+w,z0,y0);

    if(texKind){
      var tTop=getMcTex(texKind,'top',base);
      var tSide=getMcTex(texKind,'side',base);
      drawTexFace(c,tSide,pTz,pTxy,pBz,0.22,sk,lw);
      drawTexFace(c,tSide,pTxy,pTx,pBxy,0.38,sk,lw);
      drawTexFace(c,tTop,pT0,pTx,pTz,0,sk,lw);
    }else{
      poly([pBz,pBxy,pTxy,pTz],shade(base,0.80),sk,lw);
      poly([pBx,pBxy,pTxy,pTx],shade(base,0.62),sk,lw);
      poly([pT0,pTx,pTxy,pTz],shade(base,1.06),sk,lw);
    }
    if(alpha!=null)c.globalAlpha=1;
  }

  function hasNeighbor(x,z,y){
    var t=occ[x+','+z+','+y];
    return !!t&&t!=='L'&&t!=='N'&&t!=='K';
  }

  list.forEach(function(v){
    var x=v.x,z=v.z,y=v.yW,h=v.h,cur=(v.y===N-1),base=M.C[v.t]||'#888',st=cur?'#b8afff':null;
    var sh=v.shape,tk=resolveTexKind(M,v);

    if(sh==='water'){
      mcBox(x,z,y,1,1,h,base,cur?'#93c5fd':null,0.76,'water');
    }else if(sh==='lily'){
      mcBox(x+0.14,z+0.14,y,0.72,0.72,h,base,st,null,'moss');
    }else if(sh==='bamboo'){
      mcBox(x+0.25,z+0.25,y,0.16,0.16,1.0,base,st);
      mcBox(x+0.58,z+0.48,y,0.16,0.16,0.85,shade(base,0.9),st);
    }else if(sh==='fence'){
      mcBox(x+0.37,z+0.37,y,0.26,0.26,1.0,base,st,null,'plank');
      if(hasNeighbor(x+1,z,v.y)){mcBox(x+0.5,z+0.44,y+0.28,0.5,0.12,0.14,base,st);mcBox(x+0.5,z+0.44,y+0.68,0.5,0.12,0.14,base,st)}
      if(hasNeighbor(x-1,z,v.y)){mcBox(x,z+0.44,y+0.28,0.5,0.12,0.14,base,st);mcBox(x,z+0.44,y+0.68,0.5,0.12,0.14,base,st)}
      if(hasNeighbor(x,z+1,v.y)){mcBox(x+0.44,z+0.5,y+0.28,0.12,0.5,0.14,base,st);mcBox(x+0.44,z+0.5,y+0.68,0.12,0.5,0.14,base,st)}
      if(hasNeighbor(x,z-1,v.y)){mcBox(x+0.44,z,y+0.28,0.12,0.5,0.14,base,st);mcBox(x+0.44,z,y+0.68,0.12,0.5,0.14,base,st)}
    }else if(sh==='gate'){
      mcBox(x+0.05,z+0.42,y,0.16,0.16,0.95,base,st,null,'plank');
      mcBox(x+0.79,z+0.42,y,0.16,0.16,0.95,base,st,null,'plank');
      mcBox(x+0.15,z+0.44,y+0.25,0.7,0.12,0.16,shade(base,1.12),st);
      mcBox(x+0.15,z+0.44,y+0.62,0.7,0.12,0.16,shade(base,1.12),st);
    }else if(sh==='wall'){
      mcBox(x+0.24,z+0.24,y,0.52,0.52,1.0,base,st,null,'brick');
    }else if(sh==='stair'){
      mcBox(x,z,y,1,1,0.5,base,st,null,'slate');
      var cx=rW/2,cz=rD/2;
      var sx=x+0.5<cx?0.5:0,sz=z+0.5<cz?0.5:0;
      if(Math.abs((x+0.5)-cx)>Math.abs((z+0.5)-cz)){
        mcBox(x+sx,z,y+0.5,0.5,1,0.5,base,st,null,'slate');
      }else{
        mcBox(x,z+sz,y+0.5,1,0.5,0.5,base,st,null,'slate');
      }
    }else if(sh==='lantern'){
      var hanging=!!occ[x+','+z+','+(v.y+1)];
      var ly0=hanging?(y+0.22):y;
      if(hanging){
        var ch1=P(x+0.5,z+0.5,y+1),ch2=P(x+0.5,z+0.5,ly0+0.55);
        c.strokeStyle='#9ca3af';c.lineWidth=1.4;c.beginPath();c.moveTo(ch1[0],ch1[1]);c.lineTo(ch2[0],ch2[1]);c.stroke();
      }
      var glow=P(x+0.5,z+0.5,ly0+0.28);
      c.save();c.fillStyle='rgba(255,213,74,0.22)';c.beginPath();c.arc(glow[0],glow[1],hw*0.85,0,Math.PI*2);c.fill();c.restore();
      mcBox(x+0.3,z+0.3,ly0,0.4,0.4,0.46,'#374151',st);
      mcBox(x+0.36,z+0.36,ly0+0.08,0.28,0.28,0.3,'#ffd54a',null);
      mcBox(x+0.34,z+0.34,ly0+0.46,0.32,0.32,0.1,'#1f2937',st);
    }else if(sh==='cauldron'){
      mcBox(x+0.08,z+0.08,y,0.84,0.84,0.92,base,st);
      poly([P(x+0.18,z+0.18,y+0.88),P(x+0.82,z+0.18,y+0.88),P(x+0.82,z+0.82,y+0.88),P(x+0.18,z+0.82,y+0.88)],'#3b82f6','rgba(0,0,0,0.3)',0.5);
    }else if(sh==='chest'){
      mcBox(x+0.07,z+0.07,y,0.86,0.86,0.86,base,st,null,'plank');
      mcBox(x+0.42,z+0.91,y+0.42,0.16,0.06,0.2,'#e5e7eb',null);
    }else{
      mcBox(x,z,y,1,1,h,base,st,null,tk);
    }
  });

  drawPerimeterCoords(c,P,rW,rD,rot,-baseThick*0.9);

  if(showCotas){
    var topBadge=P(rW/2,0,maxTop*0.92);
    drawBadge(c,W,H,[topBadge[0],Math.max(16,topBadge[1]-6)],'Capa '+N+'/'+M.H+' · '+M.W+'×'+M.D,'#181b23','#7c6cf0','#e5e7eb');
  }
}
