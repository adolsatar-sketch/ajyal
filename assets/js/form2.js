/* Ajyal identity 2 — child photo form: one scene description, two renderers (canvas + SVG). */
const Form2=(function(){
const C={plum:'#3B293D',coral:'#D47F6D',coralink:'#A9503E',lilac:'#D8CEDF',chalk:'#F7F3EE',char:'#29262B',plum2:'#5A4560'};
const FMT={post:[1080,1350],story:[1080,1920],print:[1200,1800]};
const BG={chalk:{bg:C.chalk,ph:'#E9E1EA',ink:C.plum,sub:C.plum2,logo:'color'},lilac:{bg:C.lilac,ph:'#C7BACF',ink:C.plum,sub:C.plum2,logo:'color'},plum:{bg:C.plum,ph:'#57435A',ink:C.chalk,sub:'#CDBFD0',logo:'rev'}};
function archPath(x,y,w,h){const r=w/2;return `M${x} ${y+h}V${y+r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h}Z`}
function roundTop(x,y,w,h,r){return `M${x} ${y+h}V${y+r}Q${x} ${y} ${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h}Z`}
function rr(x,y,w,h,r){return `M${x+r} ${y}H${x+w-r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h-r}A${r} ${r} 0 0 1 ${x+w-r} ${y+h}H${x+r}A${r} ${r} 0 0 1 ${x} ${y+h-r}V${y+r}A${r} ${r} 0 0 1 ${x+r} ${y}Z`}
/* scene: list of ops */
function scene(o){
 const [W,H]=FMT[o.format],P=BG[o.bg]||BG.chalk,ops=[],m=Math.round(W*0.067);
 ops.push({t:'rect',d:`M0 0H${W}V${H}H0Z`,fill:P.bg});
 const story=o.format==='story',top=story?250:m,bot=story?340:m;
 // logo
 const lw=Math.round(W*(story?0.36:0.34));
 let y=top+(story?10:0);
 ops.push({t:'logo',id:'H',tr:P.logo,x:(W-lw)/2,y,w:lw});
 y+=Math.round(lw*96.3/247.5)+Math.round(H*0.035);
 // photo frame
 const nameBlock=Math.round(H*(story?0.17:0.2));
 let fx,fy=y,fw,fh,fd;
 const availH=H-bot-nameBlock-y;
 if(o.layout==='arch'){fw=Math.min(W-2*m-80,availH*0.78);fh=availH;fx=(W-fw)/2;fd=archPath(fx,fy,fw,fh)}
 else if(o.layout==='full'){fx=0;fw=W;fh=availH+Math.round(H*0.02);fy=y;fd=roundTop(0,fy,W,fh,W*0.5)}
 else{fw=W-2*m;fh=Math.min(availH,fw*0.75);fx=m;fy=y+(availH-fh)/2;fd=roundTop(fx,fy,fw,fh,Math.min(fw,fh)*0.42)}
 ops.push({t:'photo',d:fd,x:fx,y:fy,w:fw,h:fh,ph:P.ph,sub:P.sub});
 // name + path line
 let ny=fy+fh+Math.round(H*(story?0.065:0.075));
 const fs=Math.round(W*0.072);
 ops.push({t:'text',s:o.name||'اسم الطفل',x:W/2,y:ny,size:fs,weight:500,font:'Alexandria',fill:P.ink,align:'center'});
 const lineY=ny+Math.round(fs*0.42),lx1=W-m,lx0=m+Math.round(W*0.12);
 ops.push({t:'line',d:`M${lx1} ${lineY}H${lx0+40}A40 40 0 0 1 ${lx0} ${lineY-40}`,stroke:C.coral,w:Math.max(5,Math.round(W*0.006))});
 ops.push({t:'text',s:o.tag||'خطوة اليوم في أجيال',x:W/2,y:lineY+Math.round(fs*0.95),size:Math.round(fs*0.42),weight:500,font:'Plex',fill:P.ink,align:'center'});
 ops.push({t:'text',s:(o.date||'التاريخ')+'  ·  '+(o.doctor||'د. اسم الطبيب'),x:W/2,y:lineY+Math.round(fs*1.55),size:Math.round(fs*0.3),weight:400,font:'Plex',fill:P.sub,align:'center'});
 return {w:W,h:H,ops,safe:{top,bot,m}};
}
const imgCache={};
function logoImg(id,tr){const k=id+tr;if(imgCache[k])return imgCache[k];
 imgCache[k]=new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(B2.svg(id,{t:tr,w:1000}))});return imgCache[k]}
async function draw(ctx,sc,opt){opt=opt||{};
 for(const op of sc.ops){
  if(op.t==='rect'){ctx.fillStyle=op.fill;ctx.fill(new Path2D(op.d))}
  else if(op.t==='logo'){const im=await logoImg(op.id,op.tr);const h=op.w*im.naturalHeight/im.naturalWidth;ctx.drawImage(im,op.x,op.y,op.w,h)}
  else if(op.t==='photo'){const p=new Path2D(op.d);ctx.save();ctx.clip(p);
   if(opt.img){const im=opt.img,s=Math.max(op.w/im.naturalWidth,op.h/im.naturalHeight),iw=im.naturalWidth*s,ih=im.naturalHeight*s;ctx.drawImage(im,op.x+(op.w-iw)/2,op.y+(op.h-ih)/2,iw,ih)}
   else{ctx.fillStyle=op.ph;ctx.fillRect(op.x,op.y,op.w,op.h);ctx.globalAlpha=.35;ctx.strokeStyle=op.sub;ctx.lineWidth=2;
    const n=5;for(let i=1;i<=n;i++){const k=i/(n+1),w=op.w*k*0.9,h=op.h*k*0.9;ctx.stroke(new Path2D(archPath(op.x+(op.w-w)/2,op.y+op.h-h,w,h)))}
    ctx.globalAlpha=1;ctx.fillStyle=op.sub;ctx.font=`400 ${Math.round(sc.w*0.024)}px Plex`;ctx.textAlign='center';ctx.direction='rtl';ctx.fillText('مكان صورة الطفل',op.x+op.w/2,op.y+op.h-Math.round(sc.w*0.04))}
   ctx.restore()}
  else if(op.t==='line'){ctx.strokeStyle=op.stroke;ctx.lineWidth=op.w;ctx.lineCap='round';ctx.stroke(new Path2D(op.d))}
  else if(op.t==='text'){ctx.fillStyle=op.fill;ctx.font=`${op.weight} ${op.size}px ${op.font}`;ctx.textAlign=op.align;ctx.direction='rtl';ctx.fillText(op.s,op.x,op.y)}
 }
 if(opt.safe){ctx.save();ctx.strokeStyle='rgba(169,80,62,.9)';ctx.setLineDash([14,10]);ctx.lineWidth=3;const s=sc.safe;ctx.strokeRect(s.m,s.top,sc.w-2*s.m,sc.h-s.top-s.bot);ctx.restore()}
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function toSVG(sc){let o=`<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sc.w} ${sc.h}" width="${sc.w}" height="${sc.h}">`;
 sc.ops.forEach((op,i)=>{
  if(op.t==='rect')o+=`<path d="${op.d}" fill="${op.fill}"/>`;
  else if(op.t==='logo'){const l=B2.L[op.id],s=op.w/l.vb[2];o+=`<g transform="translate(${op.x} ${op.y}) scale(${s}) translate(${-l.vb[0]} ${-l.vb[1]})">${B2.paint(l.b,op.tr)}</g>`}
  else if(op.t==='photo')o+=`<path id="photo-slot" d="${op.d}" fill="${op.ph}"/><text x="${op.x+op.w/2}" y="${op.y+op.h/2}" text-anchor="middle" font-family="IBM Plex Sans Arabic" font-size="${Math.round(sc.w*0.026)}" fill="${op.sub}">ضع صورة الطفل هنا (قص داخل الشكل)</text>`;
  else if(op.t==='line')o+=`<path d="${op.d}" fill="none" stroke="${op.stroke}" stroke-width="${op.w}" stroke-linecap="round"/>`;
  else if(op.t==='text')o+=`<text x="${op.x}" y="${op.y}" text-anchor="middle" direction="rtl" font-family="${op.font==='Plex'?'IBM Plex Sans Arabic':'Alexandria'}" font-weight="${op.weight}" font-size="${op.size}" fill="${op.fill}">${esc(op.s)}</text>`;
 });return o+'</svg>'}
return {scene,draw,toSVG,FMT,archPath};
})();
