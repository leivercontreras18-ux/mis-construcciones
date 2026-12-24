/* ---------- Motor Isométrico 3D + Física yWorld + Texturas Procedurales ---------- */
var COLS='ABCDEFGHIJKLMNOPQRSTUVWXY';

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

/* Mapeo exacto de Capa constructiva (v.y = 0..H-1) a Altura física yWorld */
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
  c.fillStyle='#949ba8';
  c.font='600 9.5px Inter,sans-serif';
  c.textAlign='center';
  c.textBaseline='middle';
  var stepX=rW>16?2:1,stepZ=rD>16?2:1;
  for(var rx=0;rx<rW;rx+=stepX){
    var lp=P(rx+0.5,rD+0.58,yBase);
    var lblX=(rot===0)?COLS[rx]:(rot===2)?COLS[rW-1-rx]:(rot===1)?(rW-rx):(rx+1);
    c.fillText(lblX,lp[0],lp[1]+5);
  }
  for(var rz=0;rz<rD;rz+=stepZ){
    var rp=P(rW+0.62,rz+0.5,yBase);
    var lblZ=(rot===0)?(rz+1):(rot===2)?(rD-rz):(rot===1)?COLS[rz]:COLS[rD-1-rz];
    c.fillText(lblZ,rp[0],rp[1]+5);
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

/* ---------- Capa 0: Excavación 3D con cotas automáticas ---------- */
function isoDrawDig(cv,M,rot,cotas){
  rot=((rot||0)%4+4)%4;
  var showCotas=(cotas!==false);
  var rW=(rot%2===1)?M.D:M.W,rD=(rot%2===1)?M.W:M.D;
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

  drawPerimeterCoords(c,P,rW,rD,rot,-baseThick*0.1);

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

/* ---------- Motor 3D Principal por Capas (yWorld + Geometrías + Texturas) ---------- */
function isoDraw(cv,M,N,ex,solo,rot,cotas){
  if(N===0&&M.dig){isoDrawDig(cv,M,rot,cotas);return}
  rot=((rot||0)%4+4)%4;
  var showCotas=(cotas!==false);
  var rW=(rot%2===1)?M.D:M.W,rD=(rot%2===1)?M.W:M.D;
  var c=cv.getContext('2d'),W=cv.width,H=cv.height;
  var hw=Math.max(7,Math.min(16,Math.floor((W-84)/(rW+rD)))),hh=hw/2,cb=Math.max(8,Math.round(hw*0.92));
  var exGap=ex?0.45:0;

  px(c,0,0,W,H,'#111318');
  c.strokeStyle='rgba(255,255,255,0.035)';c.lineWidth=1;
  for(var gx=0;gx<W;gx+=24){c.beginPath();c.moveTo(gx,0);c.lineTo(gx,H);c.stroke()}
  for(var gy=0;gy<H;gy+=24){c.beginPath();c.moveTo(0,gy);c.lineTo(W,gy);c.stroke()}

  var st=M.dig?digStats(M):{maxD:0};
  var baseThick=Math.max(1.0,(st.maxD||0)+0.45);
  var maxTop=Math.max(2,Math.min(M.H,N)*(1+exGap));
  var totalH=(rW+rD)*hh+(maxTop+baseThick)*cb;
  var ox=rD*hw+(W-(rW+rD)*hw)/2;
  var oy=maxTop*cb+(H-totalH)/2+8;

  function P(x,z,y){return [(x-z)*hw+ox,(x+z)*hh-y*cb+oy]}
  function poly(a,f,sk,lw){
    c.beginPath();c.moveTo(a[0][0],a[0][1]);
    for(var i=1;i<a.length;i++)c.lineTo(a[i][0],a[i][1]);
    c.closePath();c.fillStyle=f;c.fill();
    if(sk){c.strokeStyle=sk;c.lineWidth=lw||0.65;c.stroke()}
  }

  /* Terreno físico real en yWorld = 0 con zanjas excavadas hasta -d */
  var RG=[],rz,rx;
  for(rz=0;rz<rD;rz++){RG[rz]=[];for(rx=0;rx<rW;rx++)RG[rz][rx]=0}
  if(M.dig){
    for(var z0=0;z0<M.D;z0++)for(var x0=0;x0<M.W;x0++){
      var rc0=rotCoord(x0,z0,M.W,M.D,rot);
      RG[rc0.z][rc0.x]=M.dig.grid[z0][x0]||0;
    }
  }

  /* Mapa de celdas empotradas en yWorld = -1 visibles en esta capa (orillas/camino en MODELS.h) */
  var embedded={};
  var occ={};
  var list=[];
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
    poly([P(0,rD,-baseThick),P(rW,rD,-baseThick),P(rW,rD,0),P(0,rD,0)],'#493220','rgba(0,0,0,0.45)',0.9);
    poly([P(rW,0,-baseThick),P(rW,rD,-baseThick),P(rW,rD,0),P(rW,0,0)],'#362315','rgba(0,0,0,0.45)',0.9);

    for(rz=0;rz<rD;rz++){
      for(rx=0;rx<rW;rx++){
        var d=RG[rz][rx];
        if(d===0){
          if(!embedded[rx+','+rz]){
            poly([P(rx,rz,0),P(rx+1,rz,0),P(rx+1,rz+1,0),P(rx,rz+1,0)],'#3b632c','rgba(0,0,0,0.18)',0.55);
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

  /* Orden de pintor isométrico */
  list.sort(function(a,b){return (a.x+a.z)-(b.x+b.z)||a.yW-b.yW||a.y-b.y});

  function box(x0,z0,y0,w,d,h,base,st,alpha,texKind,seed){
    if(alpha!=null)c.globalAlpha=alpha;
    var sk=st||'rgba(0,0,0,0.34)',lw=st?1.25:0.55;
    poly([P(x0,z0+d,y0),P(x0+w,z0+d,y0),P(x0+w,z0+d,y0+h),P(x0,z0+d,y0+h)],shade(base,0.80),sk,lw);
    poly([P(x0+w,z0,y0),P(x0+w,z0+d,y0),P(x0+w,z0+d,y0+h),P(x0+w,z0,y0+h)],shade(base,0.62),sk,lw);
    poly([P(x0,z0,y0+h),P(x0+w,z0,y0+h),P(x0+w,z0+d,y0+h),P(x0,z0+d,y0+h)],shade(base,1.06),sk,lw);

    /* Textura procedural determinista sobre la cara superior */
    if(texKind&&w>=0.8&&d>=0.8){
      var r=rnd(seed||7);
      if(texKind==='brick'||texKind==='mossy'){
        var m1=P(x0,z0+d*0.5,y0+h),m2=P(x0+w,z0+d*0.5,y0+h);
        c.strokeStyle='rgba(0,0,0,0.28)';c.lineWidth=0.6;
        c.beginPath();c.moveTo(m1[0],m1[1]);c.lineTo(m2[0],m2[1]);c.stroke();
        if(texKind==='mossy'){
          for(var m=0;m<2;m++){
            var mx=x0+0.18+r()*0.55,mz=z0+0.18+r()*0.55;
            poly([P(mx,mz,y0+h),P(mx+0.22,mz,y0+h),P(mx+0.22,mz+0.22,y0+h),P(mx,mz+0.22,y0+h)],'rgba(62,128,46,0.65)',null);
          }
        }
      }else if(texKind==='cobble'||texKind==='gravel'||texKind==='hay'||texKind==='azalea'||texKind==='cherry'){
        var dotCol=texKind==='azalea'?'#f472b6':texKind==='cherry'?'#fbcfe8':texKind==='hay'?'rgba(140,80,15,0.45)':'rgba(0,0,0,0.22)';
        for(var k=0;k<3;k++){
          var dx=x0+0.15+r()*0.6,dz=z0+0.15+r()*0.6;
          poly([P(dx,dz,y0+h),P(dx+0.18,dz,y0+h),P(dx+0.18,dz+0.18,y0+h),P(dx,dz+0.18,y0+h)],dotCol,null);
        }
      }else if(texKind==='wood'){
        var w1=P(x0+0.2,z0+0.2,y0+h),w2=P(x0+0.8,z0+0.8,y0+h);
        c.strokeStyle='rgba(0,0,0,0.24)';c.lineWidth=0.6;
        c.beginPath();c.moveTo(w1[0],w1[1]);c.lineTo(w2[0],w2[1]);c.stroke();
      }
    }
    if(alpha!=null)c.globalAlpha=1;
  }

  function hasNeighbor(x,z,y){
    var t=occ[x+','+z+','+y];
    return !!t&&t!=='L'&&t!=='N'&&t!=='K';
  }

  list.forEach(function(v){
    var x=v.x,z=v.z,y=v.yW,h=v.h,cur=(v.y===N-1),base=M.C[v.t]||'#888',st=cur?'#b8afff':null;
    var sh=v.shape,seed=(v.ox+1)*31+(v.oz+1)*17+v.y*7;

    if(sh==='water'){
      box(x,z,y,1,1,h,base,cur?'#93c5fd':null,0.72);
      var gl=P(x+0.2,z+0.25,y+h),gl2=P(x+0.75,z+0.25,y+h);
      c.strokeStyle='rgba(255,255,255,0.32)';c.lineWidth=0.9;
      c.beginPath();c.moveTo(gl[0],gl[1]);c.lineTo(gl2[0],gl2[1]);c.stroke();
    }else if(sh==='lily'){
      box(x+0.14,z+0.14,y,0.72,0.72,h,base,st);
    }else if(sh==='bamboo'){
      box(x+0.25,z+0.25,y,0.16,0.16,1.0,base,st);
      box(x+0.58,z+0.48,y,0.16,0.16,0.85,shade(base,0.9),st);
    }else if(sh==='fence'){
      box(x+0.37,z+0.37,y,0.26,0.26,1.0,base,st);
      if(hasNeighbor(x+1,z,v.y)){box(x+0.5,z+0.44,y+0.28,0.5,0.12,0.14,base,st);box(x+0.5,z+0.44,y+0.68,0.5,0.12,0.14,base,st)}
      if(hasNeighbor(x-1,z,v.y)){box(x,z+0.44,y+0.28,0.5,0.12,0.14,base,st);box(x,z+0.44,y+0.68,0.5,0.12,0.14,base,st)}
      if(hasNeighbor(x,z+1,v.y)){box(x+0.44,z+0.5,y+0.28,0.12,0.5,0.14,base,st);box(x+0.44,z+0.5,y+0.68,0.12,0.5,0.14,base,st)}
      if(hasNeighbor(x,z-1,v.y)){box(x+0.44,z,y+0.28,0.12,0.5,0.14,base,st);box(x+0.44,z,y+0.68,0.12,0.5,0.14,base,st)}
    }else if(sh==='gate'){
      box(x+0.05,z+0.42,y,0.16,0.16,0.95,base,st);
      box(x+0.79,z+0.42,y,0.16,0.16,0.95,base,st);
      box(x+0.15,z+0.44,y+0.25,0.7,0.12,0.16,shade(base,1.12),st);
      box(x+0.15,z+0.44,y+0.62,0.7,0.12,0.16,shade(base,1.12),st);
    }else if(sh==='wall'){
      box(x+0.24,z+0.24,y,0.52,0.52,1.0,base,st);
    }else if(sh==='stair'){
      box(x,z,y,1,1,0.5,base,st);
      var cx=rW/2,cz=rD/2;
      var sx=x+0.5<cx?0.5:0,sz=z+0.5<cz?0.5:0;
      if(Math.abs((x+0.5)-cx)>Math.abs((z+0.5)-cz)){
        box(x+sx,z,y+0.5,0.5,1,0.5,base,st);
      }else{
        box(x,z+sz,y+0.5,1,0.5,0.5,base,st);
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
      box(x+0.3,z+0.3,ly0,0.4,0.4,0.46,'#374151',st);
      box(x+0.36,z+0.36,ly0+0.08,0.28,0.28,0.3,'#ffd54a',null);
      box(x+0.34,z+0.34,ly0+0.46,0.32,0.32,0.1,'#1f2937',st);
    }else if(sh==='cauldron'){
      box(x+0.08,z+0.08,y,0.84,0.84,0.92,base,st);
      poly([P(x+0.18,z+0.18,y+0.88),P(x+0.82,z+0.18,y+0.88),P(x+0.82,z+0.82,y+0.88),P(x+0.18,z+0.82,y+0.88)],'#3b82f6','rgba(0,0,0,0.3)',0.5);
    }else if(sh==='chest'){
      box(x+0.07,z+0.07,y,0.86,0.86,0.86,base,st);
      box(x+0.42,z+0.91,y+0.42,0.16,0.06,0.2,'#e5e7eb',null);
    }else{
      var tk=(sh==='brick'||sh==='mossy'||sh==='cobble'||sh==='gravel'||sh==='hay'||sh==='azalea'||sh==='cherry'||sh==='wood')?sh:null;
      box(x,z,y,1,1,h,base,st,null,tk,seed);
    }
  });

  drawPerimeterCoords(c,P,rW,rD,rot,-baseThick*0.08);

  if(showCotas){
    var topBadge=P(rW/2,0,maxTop*0.92);
    drawBadge(c,W,H,[topBadge[0],Math.max(16,topBadge[1]-6)],'Capa '+N+'/'+M.H+' · '+M.W+'×'+M.D,'#181b23','#7c6cf0','#e5e7eb');
  }
}
