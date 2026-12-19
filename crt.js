/* Arcadium CRT screens: arcade "attract mode" loops drawn on <canvas data-scene="...">.
   One logical grid of 192x144 "pixels"; sprites snap to it, text is drawn crisp at device resolution.
   Pauses when off-screen or the tab is hidden. With prefers-reduced-motion it draws one still frame. */
(function(){
  const screens=[...document.querySelectorAll('canvas[data-scene]')];
  if(!screens.length) return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C={bg:'#050d14',teal:'#4ecca3',deep:'#2f9e7c',fg:'#e8f4f1',coin:'#ffcf5a',dim:'#1d3a4f'};
  const GW=192, GH=144;
  const FONT='"Oxanium","Space Mono",monospace';

  const INV=[['..1..1..','.111111.','11.11.11','11111111','1.1..1.1','.1....1.'],
             ['..1..1..','.111111.','11.11.11','11111111','.1.11.1.','1......1']];
  const SHIP=['...11...','..1111..','.111111.','11211211','11111111'];
  const PAL={'1':C.teal,'2':C.coin,'3':C.fg};

  function avatar(seed){ /* same seeded symmetric pattern as the team cards */
    let h=0; for(const ch of seed)h=(h*31+ch.charCodeAt(0))>>>0;
    const rnd=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0)/4294967296};
    const cols=[C.teal,C.fg,C.deep], px=[];
    for(let y=1;y<11;y++)for(let x=1;x<6;x++)if(rnd()>.5){const c=cols[(rnd()*3)|0];px.push([x,y,c],[11-x,y,c])}
    return px;
  }

  function make(cv){
    const g=cv.getContext('2d'); let u=1, W=0, H=0;
    const fit=()=>{const d=Math.min(devicePixelRatio||1,2); /* layout size: ignores the switch-on transform */
      W=cv.width=Math.round(cv.clientWidth*d); H=cv.height=Math.round(cv.clientWidth*.75*d); u=W/GW};
    const px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x*u),Math.round(y*u),Math.ceil((w||1)*u),Math.ceil((h||1)*u))};
    const spr=(m,x,y,col)=>{for(let r=0;r<m.length;r++)for(let k=0;k<m[r].length;k++){const v=m[r][k];if(v!=='.')px(x+k,y+r,1,1,col||PAL[v])}};
    const text=(t,x,y,size,col,align)=>{g.font='700 '+Math.round(size*u)+'px '+FONT;g.fillStyle=col;g.textAlign=align||'center';g.textBaseline='middle';g.fillText(t,x*u,y*u)};
    const stars=Array.from({length:40},(_,i)=>({x:(i*53)%GW,y:(i*37)%GH,s:.15+(i%4)*.12}));
    const sky=()=>{g.fillStyle=C.bg;g.fillRect(0,0,W,H);for(const s of stars){s.y=(s.y+s.s)%GH;px(s.x,s.y|0,1,1,s.s>.4?C.fg:C.dim)}};
    return {g,fit,px,spr,text,sky,get u(){return u}};
  }

  const scenes={
    /* Home: invaders march, the ship plays itself, captions cycle */
    attract(k){
      const cols=6, rows=3; let inv=[], dir=1, ox=0, oy=0, ship=GW/2-4, shots=[], score=0, target=0, cool=0;
      const reset=()=>{inv=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)inv.push({c,r,a:1,f:0});ox=0;oy=0};
      reset();
      const caps=['PIRMAIS PASĀKUMS DRĪZUMĀ','RETRO KONSOLES, VR, SIMULATORI','PIESAKIES MĀJASLAPĀ'];
      return t=>{
        k.sky();
        ox+=dir*.25; if(ox>40||ox<-40){dir*=-1;oy=Math.min(oy+3,18)}
        const alive=inv.filter(i=>i.a);
        if(!alive.length){reset()}
        if(!inv[target]||!inv[target].a){const a=inv.filter(i=>i.a);target=inv.indexOf(a[(t/700|0)%a.length]||inv[0])}
        const tg=inv[target], tx=32+tg.c*22+ox+4;
        ship+=Math.sign(tx-ship-4)*Math.min(1.4,Math.abs(tx-ship-4));
        if(--cool<0&&Math.abs(tx-ship-4)<2){shots.push({x:ship+4,y:GH-24});cool=34}
        for(const s of shots){s.y-=3;for(const i of inv)if(i.a){const ix=32+i.c*22+ox, iy=34+i.r*14+oy;
          if(s.x>=ix&&s.x<=ix+8&&s.y>=iy&&s.y<=iy+6){i.a=0;i.f=10;s.y=-9;score+=10}}}
        shots=shots.filter(s=>s.y>0);
        const fr=(t/450|0)%2;
        for(const i of inv){const ix=32+i.c*22+ox, iy=34+i.r*14+oy;
          if(i.a)k.spr(INV[fr],ix|0,iy|0,i.r===0?C.fg:C.teal);
          else if(i.f>0){i.f--;k.px(ix+2,iy+1,1,1,C.coin);k.px(ix+5,iy+4,1,1,C.coin);k.px(ix+1,iy+5,1,1,C.coin);k.px(ix+6,iy,1,1,C.coin)}}
        for(const s of shots)k.px(s.x|0,s.y|0,1,3,C.coin);
        k.spr(SHIP,ship|0,GH-24);
        k.px(0,GH-16,GW,1,C.deep);
        k.text('ARCADIUM',8,10,8,C.teal,'left');
        k.text(String(score).padStart(5,'0'),GW-8,10,8,C.fg,'right');
        if((t/600|0)%2===0) k.text(caps[(t/4800|0)%caps.length],GW/2,GH-8,6.5,C.coin);
      };
    },
    /* Pasākumi: a row of invaders dancing to an unheard beat */
    party(k){
      return t=>{
        k.sky();
        const beat=(t/300|0);
        for(let i=0;i<6;i++){const hop=(beat+i)%2?0:3; k.spr(INV[(beat+i)%2],24+i*26,70-hop,i%2?C.teal:C.fg)}
        k.px(14,82,GW-28,1,C.deep);
        for(let i=0;i<8;i++) if((beat+i)%3===0) k.px(20+i*22,96+((beat*7+i*5)%18),2,2,[C.teal,C.coin,C.fg][i%3]);
        k.text('RETRO VAKARS',GW/2,34,13,C.fg);
        if(beat%4<3) k.text('DATUMS DRĪZUMĀ',GW/2,124,7,C.coin);
      };
    },
    /* Piedāvājums: what is planned, one item at a time */
    menu(k){
      const items=['ARKĀDES','RETRO KONSOLES','VR','SACĪKŠU SIMULATORI','LAN PARTY','KONSOĻU REMONTS','SPĒĻU HAKATONI'];
      return t=>{
        k.sky();
        const n=items.length, step=1700, i=(t/step|0)%n, p=(t%step)/step;
        k.text('PLĀNOTS',GW/2,22,7,C.teal);
        for(let j=-1;j<=1;j++){
          const idx=(i+j+n)%n, y=76+j*26-(p>.85?(p-.85)/.15*26:0);
          const on=j===0&&p<=.85;
          if(on){k.px(20,y-9,GW-40,18,'#0c2232');k.text('▶',30,y,8,C.coin)}
          k.text(items[idx],GW/2,y,on?11:8,on?C.fg:C.dim);
        }
        k.px(20,118,GW-40,1,C.deep);
        for(let d=0;d<n;d++)k.px(GW/2-n*4+d*8+2,126,4,4,d===i?C.teal:C.dim);
      };
    },
    /* Par mums: player select */
    players(k){
      const p1=avatar('EE'), p2=avatar('JD');
      const draw=(av,x,y,s)=>{for(const [ax,ay,c] of av)k.px(x+ax*s,y+ay*s,s,s,c)};
      return t=>{
        k.sky();
        const sel=(t/1600|0)%2;
        k.text('IZVĒLIES SPĒLĒTĀJU',GW/2,18,7.5,C.fg);
        [[p1,'P1 ENDIJS',30],[p2,'P2 JĀNIS',114]].forEach(([av,name,x],i)=>{
          const on=sel===i;
          k.px(x-4,34,56,56,on?'#0c2232':C.bg);
          if(on&&(t/250|0)%2===0){k.px(x-4,34,56,1,C.coin);k.px(x-4,89,56,1,C.coin);k.px(x-4,34,1,56,C.coin);k.px(x+51,34,1,56,C.coin)}
          draw(av,x,38,4);
          k.text(name,x+24,102,7,on?C.coin:C.dim);
        });
        k.text('2 SPĒLĒTĀJI, 1 MISIJA',GW/2,128,6.5,C.teal);
      };
    }
  };

  screens.forEach(cv=>{
    const k=make(cv), frame=scenes[cv.dataset.scene](k);
    let visible=true, raf=0, t0=performance.now();
    const loop=now=>{raf=0; if(!visible||document.hidden) return; frame(now-t0); raf=requestAnimationFrame(loop)};
    const start=()=>{if(!raf&&!reduce)raf=requestAnimationFrame(loop)};
    const still=()=>frame(reduce?2400:0);
    const refit=()=>{k.fit(); still()};
    refit();
    (document.fonts&&document.fonts.ready||Promise.resolve()).then(refit);
    new ResizeObserver(refit).observe(cv);
    if(reduce) return;
    new IntersectionObserver(es=>{visible=es[0].isIntersecting; if(visible)start()}).observe(cv);
    document.addEventListener('visibilitychange',start);
    start();
  });
})();
