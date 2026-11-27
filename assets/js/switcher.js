/* World bar: keeps the chosen identity visible and offers the way back, the other world, and the comparison. */
(function(){
 const me=document.currentScript,world=(me&&me.dataset.world)||document.body.dataset.world||'1';
 const W={
  '1':{name:'الهوية الأولى',sub:'تطوير الشعار الحالي',href:'identity-1.html',c:'#13235B',c2:'#F2A33C'},
  '2':{name:'الهوية الثانية',sub:'عتبة أجيال',href:'identity-2.html',c:'#3B293D',c2:'#D47F6D'}};
 const cur=W[world],other=W[world==='1'?'2':'1'];
 try{sessionStorage.setItem('ajyal-world',world)}catch(e){}
 const el=document.createElement('div');el.className='wb';el.style.setProperty('--wb',cur.c);el.style.setProperty('--wb2',cur.c2);
 el.innerHTML=`<div class="wb-menu" role="menu" id="wb-menu">
   <a role="menuitem" href="index.html"><i style="background:linear-gradient(90deg,#13235B 50%,#3B293D 50%)"></i><span>شاشة الاختيار<small>العودة إلى البوابة</small></span></a>
   <a role="menuitem" href="${other.href}"><i style="background:${other.c}"></i><span>الانتقال إلى ${other.name}<small>${other.sub}</small></span></a>
   <hr><a role="menuitem" href="compare.html"><i style="background:#8C8790"></i><span>المقارنة<small>الهويتان جنبًا إلى جنب</small></span></a></div>
  <button class="wb-main" type="button" aria-expanded="false" aria-controls="wb-menu"><i></i><span>تستكشف: <b>${cur.name}</b><span class="wb-long"> — ${cur.sub}</span></span>
   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></button>`;
 document.body.appendChild(el);
 const btn=el.querySelector('.wb-main');
 btn.onclick=e=>{e.stopPropagation();const o=el.classList.toggle('open');btn.setAttribute('aria-expanded',o)};
 document.addEventListener('click',e=>{if(!el.contains(e.target)){el.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){el.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
 /* identity 1: closing chapter linking to the comparison, in its own visual language */
 if(world==='1'){const f=document.querySelector('body>footer');if(f&&!document.getElementById('finale')){const s=document.createElement('section');s.id='finale';s.style.cssText='text-align:center;background:var(--cream,#FBF6EA)';
  s.innerHTML=`<div class="wrap"><div class="kick" style="justify-content:center"><b>—</b>الفصل الختامي</div><h2>هويتان… جنبًا إلى جنب</h2><p class="lead" style="margin:0 auto 24px">بعد أن رأيت العالمين كاملين، ضعهما أمامك بنفس المقاس والخلفية والخامة.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn" href="compare.html">افتح المقارنة</a><a class="btn o" href="identity-2.html">زر الهوية الثانية</a><a class="btn o" href="index.html">شاشة الاختيار</a></div></div>`;
  f.parentNode.insertBefore(s,f);f.style.paddingBottom='96px'}}
})();
