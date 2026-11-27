/* Ajyal — Identity 2 «عتبة أجيال» presentation behaviour */
(function(){
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const C={plum:'#3B293D',plum2:'#5A4560',coral:'#D47F6D',coralink:'#A9503E',lilac:'#D8CEDF',lilac2:'#EEE8F1',chalk:'#F7F3EE',char:'#29262B'};
const L=B2.L,SYM=L.sym;
const ARCH_ONLY=SYM.b.match(/<path class="a" d="([^"]+)"/)[1];
const OUT=SYM.b.match(/<path class="p" d="([^"]+)"/)[1];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- logo helper ---------- */
function lg(id,tr,x,y,w){const l=L[id],s=w/l.vb[2];return `<g transform="translate(${x} ${y}) scale(${s.toFixed(5)}) translate(${-l.vb[0]} ${-l.vb[1]})">${B2.paint(l.b,tr||'color')}</g>`}
function lgH(id){return L[id].vb[3]/L[id].vb[2]}
$$('[data-logo]').forEach(e=>{const o={t:e.dataset.t||'color'};if(e.dataset.w)o.w=+e.dataset.w;if(e.dataset.h)o.h=+e.dataset.h;e.innerHTML=B2.svg(e.dataset.logo,o)});
/* ---------- reveal / nav / progress ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.rv,.pdiv').forEach(el=>io.observe(el));
const links=$$('nav.top a.l[href^="#"]'),secs=links.map(a=>$(a.getAttribute('href')));
const nio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>{const on=a.getAttribute('href')==='#'+e.target.id;a.classList.toggle('on',on);if(on){const p=a.parentNode;p.scrollTo({left:a.offsetLeft-p.clientWidth/2+a.clientWidth/2,behavior:'smooth'})}})}),{rootMargin:'-45% 0px -50% 0px'});
secs.forEach(s=>s&&nio.observe(s));
const pr=$('#prog i');addEventListener('scroll',()=>{const h=document.documentElement;pr.style.width=(scrollY/(h.scrollHeight-innerHeight)*100)+'%'},{passive:true});
function toast(t){const e=$('.toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),1700)}
function dl(name,data,type){const b=data instanceof Blob?data:new Blob([data],{type:type||'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800);toast('بدأ التنزيل: '+name)}
/* ---------- crossing scene (hero + s4) ---------- */
const ease=t=>t<0?0:t>1?1:t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, out=t=>t<0?0:t>1?1:1-Math.pow(1-t,3);
function crossing(el,opt){
 const bg=opt.bg||C.chalk,names=opt.names,uid='x'+Math.random().toString(36).slice(2,7);
 const H=L.H,vb=names?[H.vb[0]-44,-8,H.vb[2]+88,142]:[14,4,128,120];
 let nm='';if(names){const ps=H.b.match(/<path class="(n|e)" d="[^"]+"\/>/g).join('');nm=`<g id="${uid}n" style="opacity:0">${B2.paint(ps,'color')}</g>`}
 el.innerHTML=`<svg viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid meet" aria-label="حركة عبور العتبة"><defs><clipPath id="${uid}r"><rect id="${uid}rr" x="0" y="110" width="200" height="0"/></clipPath><clipPath id="${uid}a"><path d="${B2.ARCH}"/></clipPath></defs>
  <path id="${uid}f" d="M${names?H.vb[0]+H.vb[2]+10:140} 110.4H${names?H.vb[0]-6:18}" pathLength="1" stroke="${C.plum}" stroke-width=".7" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1" fill="none"/>
  <path d="${B2.ARCH}" fill="${C.plum}" clip-path="url(#${uid}r)"/>
  <path id="${uid}p" d="${B2.LINE}" pathLength="1" fill="none" stroke="${C.coral}" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1" style="opacity:0"/>
  <path id="${uid}k" d="${B2.LINE}" pathLength="1" fill="none" stroke="${bg}" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1" clip-path="url(#${uid}a)" style="opacity:0"/>${nm}</svg>`;
 const f=$('#'+uid+'f',el),rr=$('#'+uid+'rr',el),p=$('#'+uid+'p',el),k=$('#'+uid+'k',el),n=names&&$('#'+uid+'n',el);
 const HF=51/88.1;
 return function set(t){
  f.setAttribute('stroke-dashoffset',1-out(t/1));f.style.opacity=t<5?1:1-Math.min(1,(t-5)/1);
  const a=ease((t-1)/1.4);rr.setAttribute('y',110-96*a);rr.setAttribute('height',96*a);
  let d=0;if(t>2.4)d=HF*ease((t-2.4)/1.6);if(t>4)d=HF+(1-HF)*out((t-4)/1);
  const off=1-d;[p,k].forEach(e=>{e.setAttribute('stroke-dashoffset',off);e.style.opacity=t>2.4?1:0});
  if(n){const q=out((t-5)/1.1);n.style.opacity=q;n.setAttribute('transform',`translate(0 ${(1-q)*6})`)}
 }}
/* hero */
(function(){const hero=$('#hero'),set=crossing($('#heroStage'),{bg:C.chalk});
 if(RM){set(7);hero.classList.add('done');return}
 let t0=null;const run=ts=>{if(t0==null)t0=ts;const t=(ts-t0)/1000*1.15;set(t);if(t>4.6)hero.classList.add('done');if(t<7)requestAnimationFrame(run)};
 set(0);setTimeout(()=>requestAnimationFrame(run),250)})();
/* s4 player */
(function(){const set=crossing($('#cross'),{bg:C.chalk,names:true}),sc=$('#cscrub'),bt=$('#cplay'),tm=$('#ctime'),st=$$('#s4 .step'),th=[0,1,2.4,4,5];
 let t=0,playing=false,last=0,started=false;
 const show=()=>{set(t);sc.value=Math.round(t*1000);tm.textContent=t.toFixed(1)+'s';let k=0;th.forEach((x,i)=>{if(t>=x)k=i});st.forEach((s,i)=>s.classList.toggle('on',i===k))};
 const loop=ts=>{if(!playing)return;const dt=last?(ts-last)/1000:0;last=ts;t+=dt;if(t>=7){t=7;playing=false;bt.textContent='إعادة';show();return}show();requestAnimationFrame(loop)};
 const play=()=>{if(t>=7)t=0;playing=true;last=0;bt.textContent='إيقاف';requestAnimationFrame(loop)};
 bt.onclick=()=>{if(playing){playing=false;bt.textContent='تشغيل'}else play()};
 sc.oninput=()=>{playing=false;bt.textContent='تشغيل';t=sc.value/1000;show()};
 show();bt.textContent='تشغيل';
 new IntersectionObserver((es,o)=>{if(es[0].isIntersecting&&!started){started=true;o.disconnect();if(RM){t=7;show()}else play()}},{threshold:.5}).observe($('#mstage'));
 $$('[data-full]').forEach(b=>b.onclick=()=>{const e=$('#'+b.dataset.full);(e.requestFullscreen||e.webkitRequestFullscreen||(()=>{})).call(e);t=0;play()});
})();
/* ---------- s1 + s5 part diagrams ---------- */
const CROSS='M84 100H72',RISE='M72 100A27 27 0 0 1 45.51 78.24';
function partSVG(id,w,fixed){return `<svg ${id?'id="'+id+'"':''} class="${fixed?'d-'+fixed:''}" viewBox="22 6 114 112" width="${w}" style="display:block;margin:0 auto 10px" role="img" aria-label="أجزاء رمز عتبة أجيال">
 <path class="pt arch" d="${ARCH_ONLY}" fill="${C.plum}"/><path class="pt out" d="${OUT}" fill="${C.coral}"/>
 <path class="pt cross" d="${CROSS}" stroke="${C.coral}" stroke-width="10" fill="none"/><path class="pt rise" d="${RISE}" stroke="${C.coral}" stroke-width="10" stroke-linecap="round" fill="none"/>
 ${fixed?`<style>svg.d-${fixed} .pt:not(.${fixed}){opacity:.14}svg.d-${fixed} .${fixed}{opacity:1}.cross,.rise{opacity:0}</style>`:''}</svg>`}
$$('[data-part]').forEach(e=>e.outerHTML=partSVG('',120,e.dataset.part));
(function(){const say={arch:'العتبة: كتلة صلبة بقمة نصف دائرية — مدخل مفتوح وواسع يرحّب بالطفل، لا يُغلق عليه ولا يستعجله.',out:'المسار من الخارج: خط واحد على مستوى الأرض يأتي من خارج المكان، من حياة الطفل اليومية، بلون دافئ.',cross:'العبور: لحظة دخول المسار إلى العتبة يتوقف رسمه ويصير فراغًا مضيئًا. ما كان خارج المكان صار جزءًا منه.',rise:'الارتفاع: في نهايته ينحني المسار إلى الأعلى بقوسٍ هادئ — ارتياح وثقة، وطفل يكبر مع كل زيارة.','':'الرمز كاملًا: عتبة ومسار. القصة كلها في حركة واحدة.'};
 $('#partwrap').innerHTML=partSVG('partsvg',200);const sv=$('#partsvg'),chips=$$('#partchips .chip'),sy=$('#partsay');
 chips.forEach(c=>c.onclick=()=>{chips.forEach(x=>x.setAttribute('aria-pressed',x===c));sv.setAttribute('class',c.dataset.p?'d-'+c.dataset.p:'');sy.textContent=say[c.dataset.p]})})();
/* ---------- s2 chips ---------- */
(function(){const say={name:'نحمله معنا: اسم «أجيال» و«AJYAL» كما يعرفه الناس — يُعاد رسمه فقط ليصير جزءًا من النظام الجديد.',spec:'نحمله معنا: «طب أسنان الأطفال» يبقى واضحًا في كل نسخة، كي لا تتحول العلامة إلى شعار عام بلا اختصاص.',phone:'نحمله معنا: أرقام التواصل نفسها، بخط أوضح ومسافات أهدأ.',tooth:'نتركه عمدًا: السن والهيئتان صورة متكررة في عيادات الأسنان. هنا تُروى القصة بالعتبة والمسار بدلها.',color:'نتركه عمدًا: الأزرق والأخضر يربطان العلامة بالجو الطبي البارد. عالم «عتبة أجيال» دافئ: برقوقي ومرجاني وليلكي.'};
 const chips=$$('#s2 .chip'),hl=$$('#signph .hl'),sy=$('#keepsay');
 chips.forEach(c=>c.onclick=()=>{const on=c.getAttribute('aria-pressed')!=='true';chips.forEach(x=>x.setAttribute('aria-pressed','false'));hl.forEach(h=>h.classList.remove('on'));
  if(on){c.setAttribute('aria-pressed','true');hl.filter(h=>h.dataset.k===c.dataset.k).forEach(h=>h.classList.add('on'));sy.textContent=say[c.dataset.k]}else sy.textContent='اضغط على أحد العناصر لتراه على اللافتة.'})})();
/* ---------- s6 construction ---------- */
(function(){const g=C.coralink,t=(x,y,s,a)=>`<text x="${x}" y="${y}" font-family="Plex,sans-serif" font-size="${a||4.2}" fill="${g}" text-anchor="middle" direction="ltr">${s}</text>`;
 let grid='';for(let x=20;x<=140;x+=10)grid+=`<path d="M${x} 4V120" stroke="#E4DCE3" stroke-width=".3"/>`;for(let y=4;y<=120;y+=10)grid+=`<path d="M20 ${y}H140" stroke="#E4DCE3" stroke-width=".3"/>`;
 const dash='stroke="'+g+'" stroke-width=".45" stroke-dasharray="1.6 1.2" fill="none"';
 $('#consfig').innerHTML=`<svg viewBox="12 0 136 128" role="img" aria-label="الشبكة الهندسية لرمز عتبة أجيال">${grid}
  <path d="${ARCH_ONLY}" fill="${C.plum}" opacity=".92"/><path d="${OUT}" fill="${C.coral}"/>
  <circle cx="57" cy="41" r="27" ${dash}/><circle cx="72" cy="73" r="27" ${dash}/><circle cx="57" cy="41" r=".9" fill="${g}"/><circle cx="72" cy="73" r=".9" fill="${g}"/>
  <path d="M14 110H146M14 100H146M14 14H146" stroke="${g}" stroke-width=".35"/><path d="M57 14V122M30 120V124M84 120V124" stroke="${g}" stroke-width=".35"/>
  <path d="M30 122H84" stroke="${g}" stroke-width=".5"/>${t(57,127,'5.4w')}${t(118,96,'w')}${t(118,108.6,'½w',3.6)}
  <path d="M144 14V110" stroke="${g}" stroke-width=".5"/>${t(140,64,'9.6w')}
  <path d="M57 41L37 23" stroke="${g}" stroke-width=".4"/>${t(41,21,'2.7w',3.8)}
  <path d="M72 73L45.5 78.2" stroke="${g}" stroke-width=".4"/>${t(60,85,'79°',3.8)}
  <path d="M84 100H128" stroke="${C.chalk}" stroke-width=".4" stroke-dasharray="1 1"/>${t(106,92,'4.4w',3.8)}</svg>`;
 const H=L.H,x0=H.vb[0]-6,x1=H.vb[0]+H.vb[2]+6;
 $('#wmfig').innerHTML=`<svg viewBox="${x0} 2 ${x1-x0} 116" role="img" aria-label="محاذاة الاسم مع الرمز">${B2.paint(H.b,'color')}
  <path d="M${x0} 14H${x1}M${x0} 78.24H${x1}M${x0} 110H${x1}" stroke="${g}" stroke-width=".5" stroke-dasharray="2 1.4"/>
  <text x="${x0+2}" y="11" font-size="5.5" font-family="Plex" fill="${g}" direction="ltr">قمة العتبة = رأس الهمزة</text><text x="${x0+2}" y="88" font-size="5.5" font-family="Plex" fill="${g}" direction="ltr">نهاية المسار = قاعدة «أجيال»</text><text x="${x0+2}" y="117" font-size="5.5" font-family="Plex" fill="${g}" direction="ltr">خط الأرض = قاعدة AJYAL</text></svg>`;
 const p=20;$('#csfig').innerHTML=`<svg viewBox="${H.vb[0]-p-8} ${H.vb[1]-p-8} ${H.vb[2]+2*p+16} ${H.vb[3]+2*p+16}" role="img" aria-label="منطقة الأمان">${B2.paint(H.b,'color')}
  <rect x="${H.vb[0]-p}" y="${H.vb[1]-p}" width="${H.vb[2]+2*p}" height="${H.vb[3]+2*p}" fill="none" stroke="${g}" stroke-width=".7" stroke-dasharray="3 2"/>
  ${[[H.vb[0]-p,H.vb[1]-p],[H.vb[0]+H.vb[2],H.vb[1]-p],[H.vb[0]-p,H.vb[1]+H.vb[3]],[H.vb[0]+H.vb[2],H.vb[1]+H.vb[3]]].map(([x,y])=>`<rect x="${x}" y="${y}" width="${p}" height="${p}" fill="${C.coral}" opacity=".22"/><text x="${x+p/2}" y="${y+p/2+2}" font-size="5.5" font-family="Plex" fill="${g}" text-anchor="middle" direction="ltr">2w</text>`).join('')}</svg>`})();
/* ---------- s7 versions / backgrounds / swatches ---------- */
(function(){const box=$('#vprev'),tabs=$$('#vtabs .chip'),tr=$$('#vtreat .chip');let v='H',t='color';
 const bgOf={color:'#fff',plum:'#fff',black:'#fff',white:C.plum,rev:C.plum};
 const draw=()=>{const l=L[v],wide=l.vb[2]/l.vb[3];const w=v==='sym'||v==='symS'?170:(v==='V'||v==='Vd'?190:Math.min(440,box.clientWidth-60));box.style.background=bgOf[t];box.innerHTML=B2.svg(v,{t,w})};
 tabs.forEach(b=>b.onclick=()=>{tabs.forEach(x=>x.setAttribute('aria-pressed',x===b));v=b.dataset.v;draw()});
 tr.forEach(b=>b.onclick=()=>{tr.forEach(x=>x.setAttribute('aria-pressed',x===b));t=b.dataset.t;draw()});draw();addEventListener('resize',draw);
 const B=[['لوني على طباشيري',C.chalk,'color'],['لوني على أبيض','#fff','color'],['لوني على ليلكي',C.lilac,'color'],['أحادي برقوقي','#fff','plum'],['أسود (طباعة بلون واحد)','#fff','black'],['برقوقي على المرجاني',C.coral,'plum'],['معكوس على البرقوقي',C.plum,'rev'],['على صورة معتمة','photo','white']];
 $('#bgs').innerHTML=B.map(([n,bg,tr])=>`<div class="tile rv" style="${bg==='photo'?'background:linear-gradient(rgba(59,41,61,.66),rgba(59,41,61,.66)),url(assets/img/sign-current.jpg) center/cover;color:#fff':'background:'+bg+';'+(bg===C.plum?'color:#fff':'')}">${B2.svg('H',{t:tr,w:180})}<span class="cap">${n}</span></div>`).join('');
 $$('#bgs .rv').forEach(e=>io.observe(e));
 $$('.sw').forEach(s=>{const f=()=>{navigator.clipboard&&navigator.clipboard.writeText(s.dataset.hex).catch(()=>{});toast('نُسخ '+s.dataset.hex)};s.onclick=f;s.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}})})();
/* ---------- s8 elements, icons, photography ---------- */
(function(){
 const card=(svg,h,p)=>`<div class="card rv"><div class="el">${svg}</div><h3 style="margin-top:8px">${h}</h3><p class="sm" style="margin:0">${p}</p></div>`;
 let pat='';[[20,60],[52,78],[84,96],[116,114],[148,132],[180,150]].forEach(([x,h],i)=>{pat+=`<path d="M${x} 170V${170-h+12}a12 12 0 0 1 24 0V170Z" fill="${i===5?C.plum:C.lilac}" opacity="${i===5?1:.5+i*.1}"/>`});
 $('#elements').innerHTML=
  card(`<svg viewBox="0 0 220 180" width="100%"><path d="M60 172V70a50 50 0 0 1 100 0v102Z" fill="${C.lilac}"/><path d="M60 172V70a50 50 0 0 1 100 0v102Z" fill="none" stroke="${C.plum}" stroke-width="2"/><path d="M186 160H120a22 22 0 0 1-22-22" stroke="${C.coral}" stroke-width="6" stroke-linecap="round" fill="none"/></svg>`,'إطار العتبة','الصور تُقصّ بقمة العتبة نفسها: نافذة مفتوحة على داخل المكان.')+
  card(`<svg viewBox="0 0 260 90" width="100%"><path d="M250 64H52a24 24 0 0 1-23-17" stroke="${C.plum}" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M250 64H200" stroke="${C.coral}" stroke-width="6" stroke-linecap="round"/></svg>`,'خط المسار','فاصل يبدأ من اليمين بلمسة مرجانية ويرتفع بهدوء عند نهايته.')+
  card(`<svg viewBox="10 10 210 170" width="100%">${pat}</svg>`,'نمط الأجيال','عتبات تكبر بإيقاع ثابت: أجيال تكبر، والآخرة بالبرقوقي.')+
  card(`<ul style="list-style:none;margin:0;padding:0;font-size:14px;color:${C.plum}">${['نتعرّف عليه أولًا','نشرح كل خطوة','نترك له وقته'].map((s,i)=>`<li style="display:flex;gap:10px;align-items:flex-end;margin:7px 0"><svg width="12" height="${12+i*5}" viewBox="0 0 12 ${12+i*5}"><path d="M0 ${12+i*5}V6a6 6 0 0 1 12 0v${6+i*5}Z" fill="${i===2?C.coral:C.plum}"/></svg>${s}</li>`).join('')}</ul>`,'درجات النمو','علامات القوائم عتبات صغيرة يزداد ارتفاعها مع التقدّم.');
 const I={'سن':'M7.5 3.5h9A3.5 3.5 0 0 1 20 7c0 4.2-2 5.6-2.4 9L17 20.5h-2.2L13.4 15h-2.8l-1.4 5.5H7L6.4 16C6 12.6 4 11.2 4 7a3.5 3.5 0 0 1 3.5-3.5Z',
  'موعد':'M5 21V8a7 7 0 0 1 14 0v13ZM5 13h14M9 3.6V6M15 3.6V6M9 17h2',
  'وقت':'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 7.5V12l3 2',
  'هاتف':'M7 21V6.5a4.5 4.5 0 0 1 9 0V21ZM10.5 17.5h2',
  'موقع':'M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11ZM12 12.5V9.8a1.6 1.6 0 0 1 0 0',
  'أمان':'M12 3l7 3v5.5c0 4.6-3 8-7 9.5-4-1.5-7-4.9-7-9.5V6ZM9 12.5l2 2 4-4.5',
  'ابتسامة':'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM8.5 13.5c1.6 2.2 5.4 2.2 7 0M9 9.5v.5M15 9.5v.5',
  'فرشاة':'M4 20L14 10M14 10l2.5-6.5a2 2 0 0 1 3.7 1.4L17 11.5ZM16 6.5l2 .8',
  'هدية':'M4.5 21V11h15v10ZM3.5 11V8h17v3M12 8v13M12 8c-1.5-4-5-4-5-2s3 2 5 2c2 0 5 0 5-2s-3.5-2-5 2',
  'ملف':'M6 21V7.5A4.5 4.5 0 0 1 10.5 3H18v18ZM9.5 12h5M9.5 15.5h5',
  'تصوير':'M3.5 19.5V9.5h4l2-3h5l2 3h4v10ZM12 17a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  'رعاية':'M5 21V10a7 7 0 0 1 14 0v11M12 17.5s-3.5-2.2-3.5-4.5a1.9 1.9 0 0 1 3.5-1 1.9 1.9 0 0 1 3.5 1c0 2.3-3.5 4.5-3.5 4.5Z'};
 let gd='';for(let i=0;i<=24;i+=2)gd+=`<path d="M${i} 0V24M0 ${i}H24" stroke="${C.coral}" stroke-width=".08"/>`;gd+=`<path d="M5 22V9a7 7 0 0 1 14 0v13" stroke="${C.coralink}" stroke-width=".18" fill="none"/>`;
 $('#icons').innerHTML=Object.entries(I).map(([n,d])=>`<div class="icc"><svg viewBox="0 0 24 24" aria-hidden="true"><g class="gd">${gd}</g><path d="${d}" fill="none" stroke="${C.plum}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${n}</span></div>`).join('');
 $('#gridtoggle').onchange=e=>$('#icons').classList.toggle('gridon',e.target.checked);
 const fr=(inner)=>`<svg viewBox="0 0 200 150" width="100%"><rect width="200" height="150" rx="12" fill="${C.chalk}"/><defs><clipPath id="pc${Math.random().toString(36).slice(2,6)}"></clipPath></defs>${inner}</svg>`;
 const P=[['بمستوى عين الطفل','الكاميرا تنزل إلى مستوى رأسه، لا تنظر إليه من فوق.',fr(`<path d="M10 92H190" stroke="${C.coralink}" stroke-width="1.2" stroke-dasharray="4 3"/><path d="M84 140V100a16 16 0 0 1 32 0v40Z" fill="${C.lilac}"/><circle cx="100" cy="86" r="12" fill="${C.lilac}"/><rect x="24" y="80" width="24" height="18" rx="4" fill="${C.plum}"/><circle cx="36" cy="89" r="5" fill="${C.chalk}"/><path d="M48 89H70" stroke="${C.plum}" stroke-width="1.2" stroke-dasharray="2 2"/>`)],
  ['الطبيب والطفل في مستوى واحد','نفس الارتفاع ونفس الخط البصري: علاقة، لا فحص.',fr(`<path d="M40 140V70a22 22 0 0 1 44 0v70Z" fill="${C.plum}"/><path d="M110 140V92a17 17 0 0 1 34 0v48Z" fill="${C.lilac}"/><path d="M84 88H110" stroke="${C.coral}" stroke-width="3" stroke-linecap="round"/><path d="M10 140H190" stroke="${C.plum}" stroke-width="1"/>`)],
  ['لحظات حقيقية','التردد والفضول والارتياح كلها جزء من الرحلة — لا ابتسامة مصطنعة.',fr(`<path d="M60 140V60a40 40 0 0 1 80 0v80Z" fill="${C.lilac}"/><path d="M170 128H112a20 20 0 0 1-20-20" stroke="${C.coral}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M10 140H190" stroke="${C.plum}" stroke-width="1"/>`)],
  ['المكان ورسومات الأطفال','زوايا العيادة المرتبة والرسومات المعلّقة تعطي هوية لا يملكها غيرنا.',fr(`<rect x="22" y="30" width="44" height="54" fill="#fff" stroke="${C.plum}" stroke-width="1.2"/><path d="M30 70c6-12 12 4 18-8s8 10 12 2" stroke="${C.coral}" stroke-width="2" fill="none"/><rect x="78" y="22" width="44" height="40" fill="#fff" stroke="${C.plum}" stroke-width="1.2"/><circle cx="100" cy="42" r="8" fill="${C.lilac}"/><rect x="134" y="34" width="44" height="54" fill="#fff" stroke="${C.plum}" stroke-width="1.2"/><path d="M142 78l10-16 8 10 6-6 6 12" stroke="${C.plum2}" stroke-width="1.6" fill="none"/><path d="M10 120H190" stroke="${C.plum}" stroke-width="1"/>`)]];
 $('#photodir').innerHTML=P.map(([h,p,s])=>`<div class="card rv"><div>${s}</div><h3 style="margin-top:10px">${h}</h3><p class="sm" style="margin:0">${p}</p></div>`).join('');
 $$('#elements .rv,#photodir .rv').forEach(e=>io.observe(e));
})();
/* ---------- s9 slider + mocks ---------- */
(function(){const ba=$('#ba'),aft=$('.aft',ba),hd=$('.hd',ba);let on=false;const set=x=>{const r=ba.getBoundingClientRect();let p=Math.min(1,Math.max(0,(x-r.left)/r.width))*100;aft.style.clipPath=`inset(0 0 0 ${p}%)`;hd.style.left=p+'%'};
 ba.addEventListener('pointerdown',e=>{on=true;ba.setPointerCapture(e.pointerId);set(e.clientX)});ba.addEventListener('pointermove',e=>{if(on)set(e.clientX)});ba.addEventListener('pointerup',()=>on=false);
 new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();let t=0;const a=()=>{t=Math.min(1,t+.022);const e=t*t*(3-2*t),r=ba.getBoundingClientRect();set(r.left+r.width*(.85-.4*e));if(t<1)requestAnimationFrame(a)};a()}},{threshold:.6}).observe(ba)})();

(function(){const A=[
 ['card','بطاقة موعد','الشعار الأفقي أعلى البطاقة، وخطوط كتابة بمسافة 9 مم على الأقل، ومسار مرجاني واحد في الأسفل. الظهر برقوقي بالرمز المعكوس.','<bdi dir="ltr">85×55</bdi> مم · ورق 350 غ مطفي · CMYK · زوايا 3 مم'],
 ['polo','تطريز البولو','الرمز وحده بالمعالجة المعكوسة على البرقوقي: الطباشيري للعتبة والمرجاني للمسار، والمسار المقتطع يظهر بلون القماش.','عرض 70 مم على الصدر الأيسر · قماش بيكيه قطني برقوقي · تطريز خيطين'],
 ['file','غلاف ملف الطفل','الليلكي للغلاف، وعتبة باهتة خلف الكتابة، وشريط مرجاني على الحافة لتمييز الملف على الرف.','A4 · كرتون 300 غ · CMYK + سلوفان مطفي · شريط حافة مرجاني'],
 ['sheet','ورقة إرشادات بعد الزيارة','خطوات قليلة بعلامات «درجات النمو»، والمحتوى يكتبه الطبيب بحسب حالة كل طفل.','A5 <bdi dir="ltr">148×210</bdi> مم · ورق 150 غ · CMYK · وجه واحد'],
 ['bag','كيس الهدايا','البرقوقي كاملًا مع الشعار العمودي المعكوس، ومسار مرجاني يمرّ أسفل الكيس ويرتفع.','<bdi dir="ltr">22×28×9</bdi> سم · ورق مقوّى 190 غ · لونان بقعيان · مقبض حبل'],
 ['stick','ستيكرات','قصّ على شكل العتبة نفسها بنسخة الرمز الصغير، بثلاث خلفيات من اللوحة.','ارتفاع 50 مم · ورق لاصق مطفي · قصّ بشكل العتبة · 3 خلفيات'],
 ['avatar','الصورة الشخصية','الرمز وحده داخل دائرة على الطباشيري — يبقى واضحًا حتى بقطر 40 بكسل.','<bdi dir="ltr">400×400</bdi> بكسل · الرمز فقط · منطقة أمان 70%'],
 ['reel','غلاف ريلز','العنوان داخل المنطقة 3:4 الوسطى كي لا يُقصّ في شبكة الحساب، على البرقوقي.','<bdi dir="ltr">1080×1920</bdi> · منطقة آمنة <bdi dir="ltr">1080×1440</bdi> · أقصى سطرين'],
 ['post','منشور تعليمي','أيقونة أو صورة داخل إطار العتبة، وخط المسار توقيع ثابت أسفل كل منشور.','<bdi dir="ltr">1080×1350</bdi> (4:5) · هوامش 72 بكسل'],
 ['story','قصة إنستغرام','المحتوى بين حدّي الأمان 250 و340 بكسل، وإطار العتبة يحمل السؤال أو الصورة.','<bdi dir="ltr">1080×1920</bdi> (9:16) · أعلى 250 · أسفل 340']];
 $('#mocks').innerHTML=A.map(([k,h,d,s])=>`<div class="mock rv"><div class="pic zoomable">${MOCK(k)}</div><div class="tx"><h3>${h}</h3><div class="dec"><b>القرار:</b> ${d}</div><div class="sp"><b>المواصفات:</b> ${s}</div></div></div>`).join('');
 $$('#mocks .rv').forEach(e=>io.observe(e))})();
/* ---------- s10 form ---------- */
(function(){const cvs={post:$('#cp'),story:$('#cs'),print:$('#cr')};let img=null,busy=false,again=false;
 const O=f=>({format:f,layout:$('#flay').value,bg:$('#fbg').value,name:$('#fname').value.trim()||'اسم الطفل'});
 async function all(){if(busy){again=true;return}busy=true;try{await Promise.all([document.fonts.load('500 40px Alexandria','أجيال'),document.fonts.load('500 40px Plex','أجيال'),document.fonts.load('400 40px Plex','أجيال')])}catch(e){}
  for(const f in cvs){const sc=Form2.scene(O(f)),c=cvs[f];c.width=sc.w;c.height=sc.h;await Form2.draw(c.getContext('2d'),sc,{img,safe:$('#fsafe').checked})}busy=false;if(again){again=false;all()}}
 ['fname','flay','fbg'].forEach(i=>$('#'+i).addEventListener('input',all));$('#fsafe').onchange=all;
 $('#fphoto').onchange=e=>{const f=e.target.files[0];if(!f)return;const i=new Image();i.onload=()=>{img=i;all()};i.src=URL.createObjectURL(f)};
 const btns=$$('[data-save]'),cs=$('#fconsent');cs.onchange=()=>btns.forEach(b=>b.disabled=!cs.checked);
 btns.forEach(b=>b.onclick=()=>{if(!cs.checked)return;const f=b.dataset.save;const was=$('#fsafe').checked;const sc=Form2.scene(O(f)),c=document.createElement('canvas');c.width=sc.w;c.height=sc.h;Form2.draw(c.getContext('2d'),sc,{img}).then(()=>c.toBlob(bl=>dl(`ajyal-2_${f}.png`,bl),'image/png'))});
 new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();all()}},{rootMargin:'300px'}).observe($('#s10'));
 window.FORM2_OPTS=O})();
/* ---------- s11 do / don't ---------- */
(function(){const S=(id,t,extra,bg)=>`<div class="pv" style="background:${bg||'#fff'}">${B2.svg(id,{t,w:150}).replace('<svg','<svg style="'+(extra||'')+'"')}</div>`;
 const yes=[['على الطباشيري أو الأبيض بالنسخة اللونية',S('H','color','',C.chalk)],['على البرقوقي بالنسخة المعكوسة',S('H','rev','',C.plum)],['بلون واحد في الطباعة البسيطة',S('H','black','','#fff')],['على صورة معتمة (تعتيم برقوقي 65%)',`<div class="pv" style="background:linear-gradient(rgba(59,41,61,.68),rgba(59,41,61,.68)),url(assets/img/sign-current.jpg) center/cover">${B2.svg('H',{t:'white',w:150})}</div>`]];
 const bad=B2.L.H.b.replace(/class="p"/,'class="p"').replace('</svg>','');
 const no=[['لا تمدّد الشعار',S('H','color','transform:scaleX(1.45)')],['لا تُدِره',S('H','color','transform:rotate(-12deg)')],
  ['لا تغيّر ألوانه',`<div class="pv">${B2.svg('H',{t:'color',w:150}).replace(/#3B293D/g,'#1C5FAD').replace(/#D47F6D/g,'#2F8A47')}</div>`],
  ['لا تملأ المسار داخل العتبة',`<div class="pv"><svg viewBox="${L.H.vb.join(' ')}" width="150">${B2.paint(L.H.b,'color')}<path d="${B2.LINE}" stroke="${C.coral}" stroke-width="10" stroke-linecap="round" fill="none"/></svg></div>`],
  ['لا تضف ظلًا أو توهجًا',S('H','color','filter:drop-shadow(4px 6px 3px rgba(0,0,0,.45))')],
  ['لا تضعه على صورة متوسطة الدرجة بلا تعتيم',`<div class="pv" style="background:url(assets/img/sign-current.jpg) center/cover">${B2.svg('H',{t:'color',w:150})}</div>`]];
 $('#doyes').innerHTML=yes.map(([t,p])=>`<div class="dd yes rv">${p}<div class="tx">${t}</div></div>`).join('');
 $('#dono').innerHTML=no.map(([t,p])=>`<div class="dd no rv">${p}<div class="tx">${t}</div></div>`).join('');
 $$('#doyes .rv,#dono .rv').forEach(e=>io.observe(e))})();
/* ---------- s12 delivery ---------- */
/* tiny ZIP (store) */
function crc32(b){let c,t=crc32.t;if(!t){t=crc32.t=[];for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}}let x=-1;for(let i=0;i<b.length;i++)x=(x>>>8)^t[(x^b[i])&255];return (x^-1)>>>0}
function zip(files){const enc=new TextEncoder(),parts=[],cd=[];let off=0;
 files.forEach(([name,str])=>{const d=enc.encode(str),n=enc.encode(name),crc=crc32(d);const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,n.length,true);
  parts.push(new Uint8Array(h.buffer),n,d);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,crc,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,n.length,true);c.setUint32(42,off,true);cd.push(new Uint8Array(c.buffer),n);off+=30+n.length+d.length});
 const cdl=cd.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdl,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cd,new Uint8Array(e.buffer)],{type:'application/zip'})}
const VN={sym:'symbol',symS:'symbol-small',H:'bilingual-horizontal',Hd:'bilingual-horizontal-descriptor',V:'bilingual-vertical',Vd:'bilingual-vertical-descriptor',S:'arabic-horizontal',E:'english-horizontal',W:'wordmark'};
const TN={color:'colour',plum:'plum',black:'black',white:'white',rev:'reverse'};
function paletteSVG(){const P=[['#3B293D','برقوقي حبري','RGB 59 41 61 · CMYK 3 33 0 76'],['#D47F6D','مرجاني طيني','RGB 212 127 109 · CMYK 0 40 49 17'],['#D8CEDF','ليلكي رمادي','RGB 216 206 223 · CMYK 3 8 0 13'],['#F7F3EE','أبيض طباشيري','RGB 247 243 238 · CMYK 0 2 4 3'],['#29262B','فحمي','RGB 41 38 43 · CMYK 5 12 0 83']];
 return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 420" width="1000" height="420"><rect width="1000" height="420" fill="#fff"/>${P.map(([h,n,v],i)=>`<g transform="translate(${800-i*190} 40)"><path d="M0 220V80a80 80 0 0 1 160 0v140Z" fill="${h}" stroke="#E4DCE3"/><text x="160" y="258" text-anchor="end" font-family="Alexandria" font-size="20" fill="#3B293D">${n}</text><text x="160" y="284" text-anchor="end" font-family="IBM Plex Sans" font-size="15" fill="#5A4560">${h}</text><text x="160" y="306" text-anchor="end" font-family="IBM Plex Sans" font-size="10" fill="#5A4560">${v}</text></g>`).join('')}</svg>`}
function animSVG(){const H=L.H,ns=H.b.match(/<path class="(n|e)" d="[^"]+"\/>/g).join('');
 return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="${H.vb[0]-14} 0 ${H.vb[2]+28} 126" width="1280" height="${Math.round(1280*126/(H.vb[2]+28))}"><style>
.ar{transform-box:fill-box;transform-origin:50% 100%;animation:up 1.4s 1s cubic-bezier(.65,0,.35,1) both}@keyframes up{from{transform:scaleY(0)}}
.ln{stroke-dasharray:1 1;stroke-dashoffset:1;animation:dr 2.6s 2.4s cubic-bezier(.4,0,.2,1) forwards}@keyframes dr{to{stroke-dashoffset:0}}
.fl{stroke-dasharray:1 1;stroke-dashoffset:1;animation:dr 1s forwards,fo 1s 5s forwards}@keyframes fo{to{opacity:0}}
.nm{opacity:0;animation:in 1.1s 5s ease-out forwards}@keyframes in{to{opacity:1}}</style>
<rect x="${H.vb[0]-14}" y="0" width="${H.vb[2]+28}" height="126" fill="#F7F3EE"/><clipPath id="a"><path d="${B2.ARCH}"/></clipPath>
<path class="fl" pathLength="1" d="M${H.vb[0]+H.vb[2]+10} 110.4H${H.vb[0]-6}" stroke="#3B293D" stroke-width=".7" fill="none"/>
<path class="ar" d="${B2.ARCH}" fill="#3B293D"/><path class="ln" pathLength="1" d="${B2.LINE}" stroke="#D47F6D" stroke-width="10" stroke-linecap="round" fill="none"/>
<path class="ln" pathLength="1" d="${B2.LINE}" stroke="#F7F3EE" stroke-width="10" stroke-linecap="round" fill="none" clip-path="url(#a)"/><g class="nm">${B2.paint(ns,'color')}</g></svg>`}
const ICO={eye:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>',
 down:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>',
 go:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H6M11 7l-5 5 5 5"/></svg>'};
const D=[
 {no:'01',h:'ملفات الشعار',p:'تسع نسخ بخمس معالجات لونية — لوني، برقوقي، أسود، أبيض، ومعكوس — ملفات Vector جاهزة للطباعة والنشر.',mt:['9 نسخ','5 معالجات','SVG'],pv:()=>B2.svg('H',{t:'color',w:240}),
  acts:[['p','down','الحزمة الكاملة',()=>{const fs=[];Object.keys(VN).forEach(v=>Object.keys(TN).forEach(t=>fs.push([`ajyal-identity-2/${VN[v]}/ajyal_${VN[v]}_${TN[t]}.svg`,B2.file(v,t)])));dl('ajyal-identity-2_logo-files.zip',zip(fs))}],['g','eye','معاينة',()=>openLB(B2.svg('Hd',{t:'color',w:640,pad:20}))],['g','down','الرئيسي SVG',()=>dl('ajyal-2_master_colour.svg',B2.file('H','color'),'image/svg+xml')]]},
 {no:'02',h:'دليل الهوية البصرية',p:'الهندسة ومنطقة الأمان والأحجام الدنيا، والعناصر البصرية والأيقونات والتصوير ونبرة الصوت، وقواعد الاستخدام.',mt:['الهندسة','الأمان','الاستخدام'],pv:()=>`<svg viewBox="12 0 136 128" width="170">${$('#consfig svg').innerHTML}</svg>`,
  acts:[['p','go','فتح الدليل',()=>go('#s6')],['g','go','القواعد',()=>go('#s11')],['g','go','الأيقونات والتصوير',()=>go('#s8')]]},
 {no:'03',h:'الألوان والخطوط',p:'خمسة ألوان بقيمها للشاشة والطباعة، وتسلسل الخطوط العربي والإنجليزي لكل النصوص.',mt:['5 ألوان','HEX · RGB · CMYK','Alexandria · Plex · Fraunces'],pv:()=>`<svg viewBox="0 0 250 120" width="250">${['#3B293D','#D47F6D','#D8CEDF','#F7F3EE','#29262B'].map((h,i)=>`<path d="M${200-i*46} 112V${40+i*8}a20 20 0 0 1 40 0V112Z" fill="${h}" stroke="#E4DCE3"/>`).join('')}</svg>`,
  acts:[['p','down','لوحة الألوان SVG',()=>dl('ajyal-2_colour-palette.svg',paletteSVG(),'image/svg+xml')],['g','eye','معاينة',()=>openLB(paletteSVG().replace(/^<\?xml[^>]*>\n/,''))],['g','go','الخطوط',()=>go('#typo')]]},
 {no:'04',h:'قوالب السوشيال ميديا',p:'قوالب بإطار العتبة بمقاس المنشور والستوري، تُفتح وتُعدَّل في أي برنامج تصميم.',mt:['1080×1350','1080×1920','3 تخطيطات'],pv:()=>MOCK('post'),
  acts:[['p','down','منشور 4:5',()=>dl('ajyal-2_template_post.svg',Form2.toSVG(Form2.scene(FORM2_OPTS('post'))),'image/svg+xml')],['p','down','ستوري 9:16',()=>dl('ajyal-2_template_story.svg',Form2.toSVG(Form2.scene(FORM2_OPTS('story'))),'image/svg+xml')],['g','eye','معاينة',()=>openLB(Form2.toSVG(Form2.scene(FORM2_OPTS('post'))).replace(/^<\?xml[^>]*>\n/,'').replace('<svg','<svg style="width:min(80vw,420px);height:auto"'))]]},
 {no:'05',h:'فورمة صورة الطفل',p:'ارفع الصورة، اكتب الاسم، وحمّل منشورًا أو ستوري أو طباعة فورية في ثوانٍ — والصورة لا تغادر الجهاز.',mt:['منشور','ستوري','طباعة 10×15'],pv:()=>MOCK('story'),
  acts:[['p','go','جرّب الفورمة',()=>go('#s10')],['g','down','قالب الطباعة',()=>dl('ajyal-2_template_print.svg',Form2.toSVG(Form2.scene(FORM2_OPTS('print'))),'image/svg+xml')]]},
 {no:'06',h:'حركة الشعار',p:'عبور العتبة في نحو 7 ثوانٍ: أرض، عتبة تنفتح، مسار يعبر ويرتفع، ثم الاسم — لفيديو الافتتاح ووسائل التواصل.',mt:['7 ثوانٍ','SVG متحرك','تفاعلي'],pv:()=>B2.svg('sym',{t:'color',w:110}),
  acts:[['p','down','SVG متحرك',()=>dl('ajyal-2_logo-animation.svg',animSVG(),'image/svg+xml')],['g','eye','معاينة',()=>openLB(animSVG().replace(/^<\?xml[^>]*>\n/,'').replace(/width="1280" height="\d+"/,'style="width:min(86vw,820px);height:auto"'))],['g','go','شاهد العبور',()=>go('#s4')]]}];
function go(s){const t=$(s);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}
$('#dgrid').innerHTML=D.map((d,i)=>`<article class="dc rv" data-i="${i}"><div class="pvw"><span class="no">${d.no}</span>${d.pv()}</div><div class="bd"><h3>${d.h}</h3><p>${d.p}</p><ul class="mt">${d.mt.map(m=>`<li><bdi>${m}</bdi></li>`).join('')}</ul><div class="acts">${d.acts.map(([k,ic,l],j)=>`<button type="button" class="ab ${k}" data-j="${j}">${ICO[ic]}<span>${l}</span></button>`).join('')}</div></div></article>`).join('');
$$('#dgrid .dc').forEach(a=>{io.observe(a);$$('.ab',a).forEach(b=>b.onclick=()=>D[+a.dataset.i].acts[+b.dataset.j][3]())});
(function(){let p='';for(let y=0;y<6;y++)for(let x=0;x<16;x++){const h=40+((x+y)%4)*12;p+=`<path d="M${x*90+20} ${y*120+100}V${y*120+100-h+16}a16 16 0 0 1 32 0V${y*120+100}Z" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="1.2"/>`}$('#s12pat').innerHTML=p})();
/* ---------- lightbox ---------- */
const lb=$('#lb'),box=$('.in',lb);
function openLB(html){box.innerHTML=typeof html==='string'?html:'';if(typeof html!=='string'){const c=html.cloneNode(true);c.removeAttribute('id');box.appendChild(c)}const s=box.querySelector('svg');if(s&&!s.getAttribute('style')){s.removeAttribute('height');s.style.width='min(88vw,860px)';s.style.height='auto'}lb.classList.add('on')}
$$('[data-zoom]').forEach(b=>b.onclick=()=>openLB($('#'+b.dataset.zoom).querySelector('svg')));
document.addEventListener('click',e=>{const z=e.target.closest('.zoomable');if(z)openLB(z.querySelector('svg'))});
lb.onclick=e=>{if(e.target===lb)lb.classList.remove('on')};$('.x',lb).onclick=()=>lb.classList.remove('on');addEventListener('keydown',e=>{if(e.key==='Escape')lb.classList.remove('on')});
if(/^#all$/.test(location.hash))$$('.rv,.pdiv').forEach(e=>e.classList.add('in'));
})();
