/* World bar: keeps the current world visible and offers the way back, the other worlds, and the comparison. */
(function(){
 const me=document.currentScript,world=(me&&me.dataset.world)||document.body.dataset.world||'1';
 const W={
  '1':{name:'الهوية الأولى',sub:'أجيال التي كبرت معنا',href:'identity-1.html',c:'#13235B',c2:'#F2A33C'},
  '2':{name:'الهوية الثانية',sub:'أجيال بحروفها',href:'identity-2.html',c:'#44183D',c2:'#FDB022'},
  '3':{name:'عالم شخصية أجيال',sub:'نقطة أجيال',href:'character.html',c:'#F4574F',c2:'#FDB022'}};
 const cur=W[world];
 try{sessionStorage.setItem('ajyal-world',world)}catch(e){}
 const others=Object.keys(W).filter(k=>k!==world).map(k=>`<a role="menuitem" href="${W[k].href}"><i style="background:${W[k].c}"></i><span>${W[k].name}<small>${W[k].sub}</small></span></a>`).join('');
 const el=document.createElement('div');el.className='wb';el.style.setProperty('--wb',cur.c);el.style.setProperty('--wb2',cur.c2);
 el.innerHTML=`<div class="wb-menu" role="menu" id="wb-menu" inert>
   <a role="menuitem" href="index.html"><i style="background:linear-gradient(90deg,#13235B 33%,#44183D 33% 66%,#F4574F 66%)"></i><span>شاشة الاختيار<small>العودة إلى البداية</small></span></a>
   ${others}
   <hr><a role="menuitem" href="compare.html"><i style="background:#8C8790"></i><span>مقارنة الهويتين<small>الأولى والثانية جنبًا إلى جنب</small></span></a></div>
  <button class="wb-main" type="button" aria-expanded="false" aria-controls="wb-menu"><i></i><span>أنت في: <b>${cur.name}</b><span class="wb-long"> — ${cur.sub}</span></span>
   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button>`;
 document.body.appendChild(el);
 const btn=el.querySelector('.wb-main');
 const menu=el.querySelector('.wb-menu');
 const close=()=>{el.classList.remove('open');btn.setAttribute('aria-expanded','false');menu.inert=true};
 btn.onclick=e=>{e.stopPropagation();const o=el.classList.toggle('open');btn.setAttribute('aria-expanded',o);menu.inert=!o};
 document.addEventListener('click',e=>{if(!el.contains(e.target))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 /* identity 1: closing chapter linking to the comparison, in its own visual language */
 if(world==='1'){const f=document.querySelector('body>footer');if(f&&!document.getElementById('finale')){const s=document.createElement('section');s.id='finale';s.style.cssText='text-align:center;background:var(--cream,#FBF6EA)';
  s.innerHTML=`<div class="wrap"><div class="kick" style="justify-content:center"><b>13</b>الختام</div><h2>هويتان… جنبًا إلى جنب</h2><p class="lead" style="margin:0 auto 24px">بعد أن رأيت الهويتين كاملتين، ضعهما أمامك بالمقاس والخلفية والخامة نفسها.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn" href="compare.html">افتح المقارنة</a><a class="btn o" href="identity-2.html">انتقل إلى الهوية الثانية</a><a class="btn o" href="index.html">شاشة الاختيار</a></div></div>`;
  f.parentNode.insertBefore(s,f);f.style.paddingBottom='96px'}}
})();
