/* =====================================================================
   Générateur de QR code autonome (mode octets, correction M, versions 1–10)
   Implémentation de la norme ISO/IEC 18004. Aucune dépendance.
   Usage : MEL.qrSVG('https://…') → chaîne <svg>
   ===================================================================== */
(function(){
"use strict";
const ECC_M={ecc:[0,10,16,26,18,24,16,18,22,22,26],blocks:[0,1,1,1,2,2,4,4,4,5,5]};

function rawModules(v){
  let r=(16*v+128)*v+64;
  if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}
  return r;
}
function dataCapacity(v){return Math.floor(rawModules(v)/8)-ECC_M.ecc[v]*ECC_M.blocks[v]}
function gmul(x,y){let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z&0xFF}
function rsDivisor(n){
  const r=new Array(n).fill(0);r[n-1]=1;let root=1;
  for(let i=0;i<n;i++){
    for(let j=0;j<n;j++){r[j]=gmul(r[j],root);if(j+1<n)r[j]^=r[j+1]}
    root=gmul(root,2);
  }
  return r;
}
function rsRemainder(data,div){
  const r=new Array(div.length).fill(0);
  for(const b of data){const f=b^r.shift();r.push(0);for(let i=0;i<div.length;i++)r[i]^=gmul(div[i],f)}
  return r;
}
function alignPos(v){
  if(v===1)return [];
  const n=Math.floor(v/7)+2,size=v*4+17,step=Math.ceil((v*4+4)/(n*2-2))*2;
  const r=[6];for(let p=size-7;r.length<n;p-=step)r.splice(1,0,p);
  return r;
}

function encode(text){
  const bytes=Array.from(new TextEncoder().encode(text));
  let v=1;
  for(;v<=10;v++){if(4+(v<10?8:16)+bytes.length*8<=dataCapacity(v)*8)break}
  if(v>10)throw new Error('Texte trop long pour le QR code');
  // flux de bits
  const bits=[];const put=(val,len)=>{for(let i=len-1;i>=0;i--)bits.push((val>>>i)&1)};
  put(4,4);put(bytes.length,v<10?8:16);bytes.forEach(b=>put(b,8));
  const cap=dataCapacity(v)*8;
  put(0,Math.min(4,cap-bits.length));
  while(bits.length%8)bits.push(0);
  for(let pad=0xEC;bits.length<cap;pad^=0xEC^0x11)put(pad,8);
  const data=[];for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=(b<<1)|bits[i+j];data.push(b)}
  // blocs + correction d'erreurs, entrelacement
  const nb=ECC_M.blocks[v],ecl=ECC_M.ecc[v],raw=Math.floor(rawModules(v)/8);
  const nShort=nb-raw%nb,shortLen=Math.floor(raw/nb),div=rsDivisor(ecl);
  const blocks=[];
  for(let i=0,k=0;i<nb;i++){
    const dat=data.slice(k,k+shortLen-ecl+(i<nShort?0:1));k+=dat.length;
    const ecc=rsRemainder(dat,div);
    if(i<nShort)dat.push(0);
    blocks.push(dat.concat(ecc));
  }
  const all=[];
  for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==shortLen-ecl||j>=nShort)all.push(b[i])});

  // matrice
  const size=v*4+17;
  const M=Array.from({length:size},()=>new Array(size).fill(false));
  const F=Array.from({length:size},()=>new Array(size).fill(false));
  const set=(x,y,d)=>{M[y][x]=d;F[y][x]=true};
  for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  const finder=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
    const x=cx+dx,y=cy+dy,d=Math.max(Math.abs(dx),Math.abs(dy));
    if(x>=0&&x<size&&y>=0&&y<size)set(x,y,d!==2&&d!==4)}};
  finder(3,3);finder(size-4,3);finder(3,size-4);
  const ap=alignPos(v),na=ap.length;
  for(let i=0;i<na;i++)for(let j=0;j<na;j++){
    if((i===0&&j===0)||(i===0&&j===na-1)||(i===na-1&&j===0))continue;
    for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(ap[i]+dx,ap[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);
  }
  const drawFormat=mask=>{
    const d=(0<<3)|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);
    const b=((d<<10)|r)^0x5412,bit=i=>((b>>>i)&1)===1;
    for(let i=0;i<=5;i++)set(8,i,bit(i));
    set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));
    for(let i=9;i<15;i++)set(14-i,8,bit(i));
    for(let i=0;i<8;i++)set(size-1-i,8,bit(i));
    for(let i=8;i<15;i++)set(8,size-15+i,bit(i));
    set(8,size-8,true);
  };
  drawFormat(0);
  if(v>=7){
    let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);
    const b=(v<<12)|r;
    for(let i=0;i<18;i++){const d=((b>>>i)&1)===1,a=size-11+i%3,c=Math.floor(i/3);set(a,c,d);set(c,a,d)}
  }
  // placement en zigzag
  let i=0;
  for(let right=size-1;right>=1;right-=2){
    if(right===6)right=5;
    for(let vert=0;vert<size;vert++)for(let j=0;j<2;j++){
      const x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;
      if(!F[y][x]&&i<all.length*8){M[y][x]=((all[i>>>3]>>>(7-(i&7)))&1)===1;i++}
    }
  }
  // masque : on garde celui de pénalité minimale
  const MASKS=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,
    (x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,
    (x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
  const applyMask=m=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!F[y][x]&&MASKS[m](x,y))M[y][x]=!M[y][x]};
  let best=0,bestP=Infinity;
  for(let m=0;m<8;m++){
    applyMask(m);drawFormat(m);
    const p=penalty(M,size);
    if(p<bestP){bestP=p;best=m}
    applyMask(m);
  }
  applyMask(best);drawFormat(best);
  return M;
}
function penalty(M,n){
  let p=0,dark=0;
  const line=get=>{let run=1,prev=get(0),s=0;for(let i=1;i<n;i++){const c=get(i);if(c===prev){run++;if(run===5)s+=3;else if(run>5)s++}else{run=1;prev=c}}return s};
  const pat=get=>{let s=0;for(let i=0;i+10<n;i++){
    const a=[1,0,1,1,1,0,1,0,0,0,0].every((b,k)=>get(i+k)===!!b),b=[0,0,0,0,1,0,1,1,1,0,1].every((bb,k)=>get(i+k)===!!bb);
    if(a||b)s+=40}return s};
  for(let y=0;y<n;y++){p+=line(x=>M[y][x])+pat(x=>M[y][x])}
  for(let x=0;x<n;x++){p+=line(y=>M[y][x])+pat(y=>M[y][x])}
  for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){const c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(M[y][x])dark++;
  p+=Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10;
  return p;
}
function qrSVG(text,opt){
  opt=opt||{};
  const M=encode(text),n=M.length,q=4,s=n+q*2;let d='';
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(M[y][x])d+=`M${x+q} ${y+q}h1v1h-1z`;
  return `<svg viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges" role="img" aria-label="${opt.label||'QR code'}"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
const api={qrSVG,qrMatrix:encode};
if(typeof window!=='undefined'){window.MEL=window.MEL||{};Object.assign(window.MEL,api)}
if(typeof module!=='undefined')module.exports=api;
})();
