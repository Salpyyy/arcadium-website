
(function(){
  document.documentElement.classList.add('js');
  /* Each new page opens at the very top (unless a #section was requested) */
  try{history.scrollRestoration='manual'}catch(e){}
  const toTop=()=>{if(!location.hash)window.scrollTo({top:0,left:0,behavior:'instant'})};
  toTop(); addEventListener('load',toTop); addEventListener('pageshow',toTop);
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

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

  /* ---------- Arcadium Shooter ---------- */
  const cv=$('#game'); if(!cv) return;
  const g=cv.getContext('2d'), W=320, H=240;
  const C={teal:'#4ecca3',deep:'#2f9e7c',fg:'#e8f4f1',coin:'#ffcf5a',bg:'#050d14'};
  const SHIP=['..0110..','..1221..','.111111.','11333311','11311311','.111111.','.11..11.'];  // robot mascot
  const INV=[['..1..1..','.111111.','11.11.11','11111111','1.1..1.1','.1....1.'],['..1..1..','.111111.','11.11.11','11111111','.1.11.1.','1......1']];
  const pal={'1':C.teal,'2':C.fg,'3':C.coin};
  function spr(m,x,y,c){for(let r=0;r<m.length;r++)for(let k=0;k<m[r].length;k++){const v=m[r][k];if(v!=='.'&&v!=='0'){g.fillStyle=c||pal[v];g.fillRect(x+k,y+r,1,1)}}}
  let st, keys={}, best=+(store.get('arcadium-best')||0), running=false, paused=false, frame=0;
  $('#best').textContent=best;
  const stars=Array.from({length:50},()=>({x:Math.random()*W,y:Math.random()*H,s:Math.random()*.4+.1}));
  function wave(n){const a=[];for(let r=0;r<4;r++)for(let c=0;c<8;c++)a.push({x:40+c*30,y:28+r*20,alive:true});return{inv:a,dir:1,speed:.25+n*.08,drop:0}}
  function reset(){st={x:W/2-4,lives:3,score:0,wave:1,shots:[],bombs:[],cool:0,hurt:0,over:false,...wave(1)};hud()}
  function hud(){$('#hudScore').textContent='PUNKTI '+st.score;$('#hudWave').textContent='VILNIS '+st.wave;$('#hudLives').textContent='♥'.repeat(Math.max(0,st.lives))||'—'}
  function text(t,y,c,sz){g.fillStyle=c;g.font=(sz||10)+'px "Silkscreen", monospace';g.textAlign='center';g.fillText(t,W/2,y)}
  function drawBg(){g.fillStyle=C.bg;g.fillRect(0,0,W,H);for(const s of stars){s.y+=s.s;if(s.y>H)s.y=0;g.fillStyle='rgba(232,244,241,'+(s.s+.2)+')';g.fillRect(s.x|0,s.y|0,1,1)}}
  function attract(){drawBg();text('ARCADIUM',86,C.teal,22);text('SHOOTER',104,C.deep,10);spr(SHIP,W/2-4,130);
    if((frame>>5)%2===0)text(st&&st.over?'SPĒLE BEIGUSIES · '+st.score+' PUNKTI':'NOSPIED, LAI SĀKTU',176,C.coin,9);
    text(st&&st.over?'NOSPIED, LAI SPĒLĒTU VĒLREIZ':'INSERT COIN',196,C.fg,8)}
  function step(){
    const L=keys.ArrowLeft||keys.a||keys.A||keys.L, R=keys.ArrowRight||keys.d||keys.D||keys.R, F=keys[' ']||keys.F;
    if(L)st.x-=2.2; if(R)st.x+=2.2; st.x=Math.max(2,Math.min(W-10,st.x));
    if(st.cool>0)st.cool--; if(F&&st.cool===0){st.shots.push({x:st.x+3.5,y:H-24});st.cool=16}
    st.shots.forEach(s=>s.y-=4); st.shots=st.shots.filter(s=>s.y>-4);
    const alive=st.inv.filter(i=>i.alive); const sp=st.speed*(1+(32-alive.length)/14);
    let edge=false; alive.forEach(i=>{i.x+=st.dir*sp;if(i.x<4||i.x>W-12)edge=true});
    if(edge){st.dir*=-1;alive.forEach(i=>i.y+=6)}
    if(Math.random()<.012+st.wave*.004&&alive.length){const a=alive[(Math.random()*alive.length)|0];st.bombs.push({x:a.x+4,y:a.y+6})}
    st.bombs.forEach(b=>b.y+=1.6+st.wave*.15); st.bombs=st.bombs.filter(b=>b.y<H);
    for(const s of st.shots)for(const i of alive)if(i.alive&&s.x>=i.x&&s.x<=i.x+8&&s.y>=i.y&&s.y<=i.y+6){i.alive=false;s.y=-10;st.score+=10*st.wave;hud()}
    if(st.hurt>0)st.hurt--;
    for(const b of st.bombs)if(st.hurt===0&&b.x>=st.x&&b.x<=st.x+8&&b.y>=H-22&&b.y<=H-14){b.y=H+5;st.lives--;st.hurt=60;hud();if(st.lives<=0)return end()}
    if(alive.some(i=>i.alive&&i.y>H-30))return end();
    if(!st.inv.some(i=>i.alive)){st.wave++;Object.assign(st,wave(st.wave));st.bombs=[];hud()}
  }
  function draw(){drawBg();
    st.inv.forEach(i=>i.alive&&spr(INV[(frame>>4)%2],i.x|0,i.y|0));
    if(!(st.hurt>0&&(frame>>2)%2))spr(SHIP,st.x|0,H-22);
    g.fillStyle=C.fg;st.shots.forEach(s=>g.fillRect(s.x|0,s.y|0,1,4));
    g.fillStyle=C.coin;st.bombs.forEach(b=>g.fillRect(b.x|0,b.y|0,2,3));
    g.fillStyle=C.deep;g.fillRect(0,H-12,W,1);
    if(paused)text('PAUZE',H/2,C.coin,14)}
  function end(){running=false;st.over=true;if(st.score>best){best=st.score;store.set('arcadium-best',best);$('#best').textContent=best}}
  function loop(){frame++;if(running){if(!paused)step();if(running)draw()}else attract();requestAnimationFrame(loop)}
  function start(){if(!running){reset();running=true;paused=false;cv.focus({preventScroll:true})}}
  reset(); st.over=false; loop();
  cv.addEventListener('click',start);
  cv.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight',' ','a','d','A','D','p','P','Enter'].includes(e.key))e.preventDefault();
    if(!running&&(e.key===' '||e.key==='Enter')){start();return}
    if(e.key==='p'||e.key==='P'){paused=!paused;return}
    keys[e.key]=true});
  cv.addEventListener('keyup',e=>keys[e.key]=false);
  cv.addEventListener('blur',()=>{keys={};if(running)paused=true});
  [['#padL','L'],['#padR','R'],['#padF','F']].forEach(([id,k])=>{const b=$(id);
    b.addEventListener('pointerdown',e=>{e.preventDefault();if(!running){start();return}paused=false;keys[k]=true});
    ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
})();
