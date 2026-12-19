
(function(){
  document.documentElement.classList.add('js');
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

  /* Header + mobile nav */
  const top=$('#top'), nav=$('#nav'), mb=$('#menuBtn');
  addEventListener('scroll',()=>top.classList.toggle('scrolled',scrollY>8),{passive:true});
  const setMenu=o=>{nav.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.textContent=o?'Aizvērt':'Izvēlne'};
  mb.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);mb.focus()}});
  document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!e.target.closest('#nav,#menuBtn'))setMenu(false)});

  /* Ticker pause */
  const tk=$('.ticker'), tt=$('.ticker-toggle');
  if(tk&&tt)tt.addEventListener('click',()=>{const p=tk.classList.toggle('paused');tt.setAttribute('aria-pressed',p);tt.setAttribute('aria-label',p?'Turpināt slīdošo tekstu':'Apturēt slīdošo tekstu');tt.textContent=p?'▶':'II'});
  if('IntersectionObserver' in window){
    /* Reveal: only elements below the fold get a pre-state */
    const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<0){e.target.classList.remove('pre');ro.unobserve(e.target)}}),{rootMargin:'0px 0px -4% 0px'});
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
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>sel(t));t.addEventListener('keydown',e=>{const n=tabs.length,k={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key];if(k!==undefined){e.preventDefault();sel(tabs[k])}})});

  /* Copy buttons */
  $$('[data-copy]').forEach(b=>b.addEventListener('click',()=>{
    const t=b.dataset.copy;
    const ok=()=>{b.textContent='NOKOPĒTS';setTimeout(()=>b.textContent='KOPĒT',1600)};
    if(navigator.clipboard){navigator.clipboard.writeText(t).then(ok,()=>selectText(b.previousElementSibling))}else selectText(b.previousElementSibling);
  }));
  function selectText(el){const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r)}

  /* Signup form → Netlify Forms.
     Netlify stores each sign-up (Forms tab of the arcadium-lv site) and e-mails it to info@arcadium.lv. */
  const form=$('#signupForm'), err=$('#formErr');
  if(form){
  const submitBtn=form.querySelector('button[type=submit]'), submitText=submitBtn.textContent;
  const nameIn=$('#fName'), mailIn=$('#fEmail'), consentIn=$('#fConsent');
  const MAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  /* Each check returns an error message, or '' when the field is fine. */
  const checks=[
    [nameIn,()=>nameIn.value.trim()?'':'Ieraksti savu vārdu.'],
    [mailIn,()=>{const v=mailIn.value.trim();return !v?'Ieraksti e-pastu, uz kuru sūtīt datumu.':MAIL_RE.test(v)?'':'Pārbaudi e-pasta adresi, piemēram, vards@gmail.com.'}],
    [consentIn,()=>consentIn.checked?'':'Atzīmē piekrišanu, lai varam tev atsūtīt datumu.']
  ];
  const showError=(input,msg)=>{
    const box=$('#'+input.id+'Err');
    box.textContent=msg; box.hidden=!msg;
    if(msg){input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby',box.id)}
    else{input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby')}
  };
  const validate=()=>{let first=null;for(const [input,check] of checks){const msg=check();showError(input,msg);if(msg&&!first)first=input}return first};
  /* Errors clear as soon as the field is fixed; e-mail is also checked when the user leaves it. */
  checks.forEach(([input,check])=>{
    const recheck=()=>{if(input.getAttribute('aria-invalid')==='true')showError(input,check())};
    input.addEventListener('input',recheck); input.addEventListener('change',recheck);
  });
  mailIn.addEventListener('blur',()=>{if(mailIn.value.trim())showError(mailIn,checks[1][1]())});
  let sending=false;
  const setSending=on=>{sending=on;submitBtn.disabled=on;form.setAttribute('aria-busy',on);submitBtn.textContent=on?'Sūta pieteikumu…':submitText};
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(sending)return;
    err.textContent='';
    const invalid=validate();
    if(invalid){invalid.focus();return}
    const name=nameIn.value.trim(), mail=mailIn.value.trim();
    const data=new URLSearchParams({
      'form-name':'pieteikums', 'bot-field':$('#fHp').value,
      vards:name, epasts:mail, kas:$('#fWho').value,
      intereses:$$('input[name=intereses]:checked').map(i=>i.value).join(', ')||'nav atzīmēts',
      komentars:$('#fNote').value.trim(), piekrisana:'jā'
    });
    setSending(true);
    try{const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:data.toString()});if(!r.ok)throw 0}
    catch(_){setSending(false);err.textContent='Pieteikumu neizdevās nosūtīt. Ierakstītais ir saglabāts formā: mēģini vēlreiz vai raksti uz info@arcadium.lv.';return}
    setSending(false);
    $('#doneName').textContent=name; $('#doneMail').textContent=mail;
    $('#formFields').hidden=true; $('#formDone').hidden=false; $('#doneTitle').focus();
  });
  $('#againBtn').addEventListener('click',()=>{form.reset();checks.forEach(([input])=>showError(input,''));err.textContent='';$('#formFields').hidden=false;$('#formDone').hidden=true;nameIn.focus()});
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
