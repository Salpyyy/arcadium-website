
(function(){
  document.documentElement.classList.add('js');
  /* Each new page opens at the very top (unless a #section was requested) */
  try{history.scrollRestoration='manual'}catch(e){}
  const toTop=()=>{if(!location.hash)window.scrollTo({top:0,left:0,behavior:'instant'})};
  toTop(); addEventListener('load',toTop); addEventListener('pageshow',toTop);
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

  /* Header + mobile nav */
  const top=$('#top'), nav=$('#nav'), mb=$('#menuBtn');
  addEventListener('scroll',()=>top.classList.toggle('scrolled',scrollY>8),{passive:true});
  mb.addEventListener('click',()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
  nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');mb.setAttribute('aria-expanded',false)}});
  if('IntersectionObserver' in window){
    /* Reveal: only elements below the fold get a pre-state */
    const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('pre');ro.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
    $$('.rv').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('pre');ro.observe(el)}});
  }

  /* Offer filter */
  $$('.filters button').forEach(b=>b.addEventListener('click',()=>{
    $$('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));
    const f=b.dataset.f; $$('#offerGrid .tile').forEach(t=>t.hidden=!(f==='all'||t.dataset.k===f));
  }));

  /* Tabs */
  const tabs=$$('[role=tab]');
  function sel(t){tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on});t.focus()}
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>sel(t));t.addEventListener('keydown',e=>{if(e.key==='ArrowRight')sel(tabs[(i+1)%tabs.length]);if(e.key==='ArrowLeft')sel(tabs[(i+tabs.length-1)%tabs.length])})});

  /* Copy buttons */
  $$('[data-copy]').forEach(b=>b.addEventListener('click',()=>{
    const t=b.dataset.copy;
    const ok=()=>{b.textContent='NOKOPĒTS';setTimeout(()=>b.textContent='KOPĒT',1600)};
    if(navigator.clipboard){navigator.clipboard.writeText(t).then(ok,()=>selectText(b.previousElementSibling))}else selectText(b.previousElementSibling);
  }));
  function selectText(el){const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r)}

  /* Signup form → Formspree.
     FORMSPREE_ID is the code after /f/ in the form's endpoint (formspree.io → your form → Integration).
     Until it is set, the form says sign-up is not open yet instead of pretending to save. */
  const FORMSPREE_ID='';
  const FORM_ENDPOINT=FORMSPREE_ID?'https://formspree.io/f/'+FORMSPREE_ID:'';
  const form=$('#signupForm'), err=$('#formErr');
  if(form){
  const submitBtn=form.querySelector('button[type=submit]');
  form.addEventListener('submit',async e=>{
    e.preventDefault(); err.textContent='';
    const name=$('#fName').value.trim(), mail=$('#fEmail').value.trim();
    if(!name){err.textContent='Ieraksti savu vārdu.';$('#fName').focus();return}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)){err.textContent='Pārbaudi e-pasta adresi, piemēram, vards@gmail.com.';$('#fEmail').focus();return}
    if(!$('#fConsent').checked){err.textContent='Atzīmē piekrišanu, lai mēs varētu tev atrakstīt.';return}
    if(!FORM_ENDPOINT){err.textContent='Pieteikšanās vēl nav atvērta. Pagaidām raksti uz info@arcadium.lv.';return}
    const data={
      vards:name, email:mail, kas:$('#fWho').value,
      intereses:$$('input[name=intereses]:checked').map(i=>i.value).join(', ')||'—',
      komentars:$('#fNote').value.trim()||'—',
      piekrisana:'jā',
      _subject:'Arcadium pieteikums: '+name,
      _gotcha:$('#fHp').value
    };
    submitBtn.disabled=true; submitBtn.textContent='Sūta…';
    try{const r=await fetch(FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw 0}
    catch(_){err.textContent='Neizdevās nosūtīt. Pamēģini vēlreiz vai raksti uz info@arcadium.lv.';return}
    finally{submitBtn.disabled=false; submitBtn.textContent='Pieteikties →'}
    $('#doneName').textContent=name; $('#doneMail').textContent=mail;
    $('#formFields').hidden=true; $('#formDone').hidden=false;
  });
  $('#againBtn').addEventListener('click',()=>{form.reset();$('#formFields').hidden=false;$('#formDone').hidden=true;$('#fName').focus()});
  }

  /* Pixel avatars: symmetric, seeded */
  $$('canvas.avatar').forEach(c=>{
    const x=c.getContext('2d'), s=c.dataset.seed; let h=0; for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;
    const rnd=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0)/4294967296};
    x.fillStyle='#0b1a26';x.fillRect(0,0,12,12);
    const cols=['#4ecca3','#e8f4f1','#2f9e7c'];
    for(let yy=1;yy<11;yy++)for(let xx=1;xx<6;xx++){if(rnd()>.5){x.fillStyle=cols[(rnd()*3)|0];x.fillRect(xx,yy,1,1);x.fillRect(11-xx,yy,1,1)}}
  });

})();
