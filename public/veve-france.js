// Scripts communs à toutes les pages de la maquette VeVe France
(function(){
  const $=id=>document.getElementById(id);
  const q=$('q');

  // Une image refusée entre deux constructions (VeVe retire parfois les siennes) :
  // jamais d'icône cassée. Dans un article, l'image disparaît ; ailleurs, le sigle du site.
  const secours=i=>{
    if(i.dataset.secours||!i.getAttribute('src'))return;i.dataset.secours='1';
    if(i.closest('.post-body,.post-hero')){const f=i.closest('figure');(f&&f.querySelectorAll('img').length===1?f:i).style.display='none';return}
    const p=i.closest('picture');if(p)p.querySelectorAll('source').forEach(s=>s.remove());
    i.removeAttribute('srcset');i.src='/image-absente.svg';
  };
  document.addEventListener('error',e=>{if(e.target&&e.target.tagName==='IMG')secours(e.target)},true);
  [...document.images].forEach(i=>{if(i.complete&&i.currentSrc&&!i.naturalWidth)secours(i)});

  // Filtres des actualités (accueil, listes)
  const ft=[...document.querySelectorAll('[data-f]')], arts=[...document.querySelectorAll('.art')], empty=$('empty');
  let cat='all', loaded=false;
  const more=$('more');
  more&&more.addEventListener('click',()=>{loaded=true;apply();more.textContent='Tous les articles sont affichés';more.disabled=true});
  function apply(){
    if(!arts.length) return;
    let n=0;
    arts.forEach(a=>{const ok=(cat==='all'||a.dataset.c===cat)&&(loaded||!('extra' in a.dataset));a.hidden=!ok;if(ok)n++});
    if(empty) empty.hidden=n>0;
  }
  ft.forEach(b=>b.addEventListener('click',()=>{cat=b.dataset.f;ft.forEach(x=>x.setAttribute('aria-pressed',x===b));apply()}));

  // Recherche dans tout le site (24/12/2026) : l'index /recherche.json n'est
  // téléchargé qu'au premier usage ; les résultats s'affichent sous la barre.
  const res=$('q-res');
  if(q&&res){
    const plat=s=>(' '+s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim());
    let index=null,charge=null,actif=-1,panne=false;
    const charger=()=>charge||(charge=fetch('/recherche.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()})
      .then(l=>{panne=false;index=l.map(([u,t,r,d,m],i)=>({u,t,r,d,i,ti:plat(t),h:plat(t+' '+r+' '+(m||''))}))}).catch(()=>{panne=true;charge=null}).then(montrer));
    const chercher=v=>{const p=plat(v),mots=p.trim().split(' ').filter(Boolean);
      return index.filter(a=>mots.every(m=>a.h.includes(' '+m))).map(a=>{let n=0;if(a.ti.startsWith(p))n+=8;if(a.ti.includes(p))n+=6;
        mots.forEach(m=>{if((a.ti+' ').includes(' '+m+' '))n+=3;else if(a.ti.includes(' '+m))n+=2});return [n,a]}).sort((x,y)=>y[0]-x[0]||x[1].i-y[1].i).map(x=>x[1])};
    const fermer=()=>{res.hidden=true;actif=-1;q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant')};
    const el=(b,c,t)=>{const e=document.createElement(b);if(c)e.className=c;if(t)e.textContent=t;return e};
    const tous=t=>{const p=el('p','q-vide',t+' '),a=el('a','','Voir tous les articles');a.href='/blog/';p.append(a,'.');return p};
    function montrer(){
      const v=q.value.trim();if(v.length<2){fermer();return}
      res.replaceChildren();actif=-1;q.removeAttribute('aria-activedescendant');
      if(!index){res.append(panne?tous('La recherche ne répond pas.'):el('p','q-vide','Recherche…'))}
      else{const l=chercher(v);
        l.slice(0,12).forEach((a,i)=>{const o=el('a','q-r');o.href=a.u;o.id='q-r'+i;o.setAttribute('role','option');o.tabIndex=-1;o.append(el('b','',a.t),el('small','',[a.r,a.d].filter(Boolean).join(' · ')));res.append(o)});
        if(!l.length)res.append(tous('Aucun article pour « '+v+' ».'));
        else if(l.length>12)res.append(el('p','q-vide',(l.length-12)+' autres articles : précise ta recherche.'))}
      res.hidden=false;q.setAttribute('aria-expanded','true');
    }
    const choisir=d=>{const l=[...res.querySelectorAll('.q-r')];if(!l.length)return;actif=(actif+d+l.length)%l.length;
      l.forEach((o,i)=>{o.classList.toggle('on',i===actif);o.setAttribute('aria-selected',i===actif)});l[actif].scrollIntoView({block:'nearest'});q.setAttribute('aria-activedescendant',l[actif].id)};
    q.addEventListener('focus',()=>{if(!index)charger();if(q.value.trim().length>1)montrer()});
    q.addEventListener('input',()=>{if(!index)charger();montrer()});
    q.addEventListener('keydown',e=>{
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(res.hidden)montrer();choisir(e.key==='ArrowDown'?1:actif<0?0:-1)}
      else if(e.key==='Enter'){e.preventDefault();const l=res.querySelectorAll('.q-r');const o=l[Math.max(actif,0)];if(o&&!res.hidden)location.href=o.href}
      else if(e.key==='Escape'){if(!res.hidden){e.stopPropagation();fermer()}}
    });
    document.addEventListener('pointerdown',e=>{if(!e.target.closest('.search'))fermer()});
    const s=q.closest('.search');s.addEventListener('click',e=>{if(!e.target.closest('.q-res'))q.focus()});
    s.addEventListener('focusout',e=>{if(e.relatedTarget&&!s.contains(e.relatedTarget))fermer()});
  }
  document.addEventListener('keydown',e=>{if(q&&e.key==='/'&&!/input|textarea/i.test(document.activeElement.tagName)){e.preventDefault();q.focus()}});

  // Comptes à rebours : vers l'heure du drop (data-cd = date et heure UTC) ;
  // les cartes peuvent être recalculées après le chargement, on les relit à chaque seconde
  if(document.querySelector('.stage-slides')){
    const p=x=>String(x).padStart(2,'0');
    const tick=()=>{const n=Date.now();document.querySelectorAll('[data-cd]').forEach(c=>{const t=Date.parse(c.dataset.cd);if(!t)return;
      const d=Math.max(0,Math.floor((t-n)/1000));c.textContent=d?p(Math.floor(d/3600))+':'+p(Math.floor(d%3600/60))+':'+p(d%60):'en cours'})};
    tick();setInterval(tick,1000);
  }

  // Menu tiroir
  const body=document.body, drawer=$('drawer'), burger=$('burger');
  function setMenu(open){if(!drawer)return;body.classList.toggle('open',open);drawer.setAttribute('aria-hidden',!open);if(burger)burger.setAttribute('aria-expanded',open);if(open)$('dclose').focus()}
  burger&&burger.addEventListener('click',()=>setMenu(true));
  $('tmenu')&&$('tmenu').addEventListener('click',()=>setMenu(true));
  $('dclose')&&$('dclose').addEventListener('click',()=>setMenu(false));
  $('scrim')&&$('scrim').addEventListener('click',()=>setMenu(false));
  drawer&&drawer.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});

  // Recherche mobile
  const top=document.querySelector('.top');
  $('sbtn')&&$('sbtn').addEventListener('click',()=>{top.classList.toggle('searching');if(top.classList.contains('searching')&&q)q.focus()});

  // Onglet actif de la barre mobile (accueil)
  const tabs=[...document.querySelectorAll('.tabbar a')];
  if(body.dataset.page==='accueil'){
    addEventListener('scroll',()=>{let k=0;[['drops',0],['actus',2]].forEach(([id,i])=>{const el=$(id);if(el&&el.getBoundingClientRect().top<innerHeight*.4)k=i});
      if(scrollY<200)k=0;tabs.forEach((t,i)=>t.classList.toggle('on',i===k))},{passive:true});
  }

  // Newsletter (maquette)
  $('nl')&&$('nl').addEventListener('submit',e=>{e.preventDefault();$('nl-ok').hidden=false});

  // Lumière qui suit la souris sur les articles
  document.querySelectorAll('.glow').forEach(el=>el.addEventListener('pointermove',e=>{
    const r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px');
  }));
})();

// Finitions : barre de progression, en-tête au défilement, retour en haut, apparition douce
(function(){
  const bar=document.getElementById('progress'), top=document.querySelector('.top');
  const btn=document.createElement('button');btn.type='button';btn.className='to-top';btn.setAttribute('aria-label','Revenir en haut');btn.textContent='↑';
  btn.addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
  document.body.appendChild(btn);
  function onScroll(){
    const h=document.documentElement.scrollHeight-innerHeight, p=h>0?scrollY/h:0;
    if(bar) bar.style.setProperty('--p',p.toFixed(4));
    top&&top.classList.toggle('scrolled',scrollY>8);
    btn.classList.toggle('show',scrollY>innerHeight*1.2);
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const els=document.querySelectorAll('.h-sec,.acc,.art,.vid,.box,.club-card,.omi-mini,.perk,.prod,.ev,.steps li,.kpis div,.card-a,.rules div,.faq details,.server,.cart-box,.shop-club,.club-final');
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
    els.forEach((el,i)=>{if(el.getBoundingClientRect().top<innerHeight)return;el.classList.add('rv');el.style.transitionDelay=(i%4*60)+'ms';io.observe(el)});
  }
})();

// Diaporama de l'accueil : Drops / Club / Boutique, en boucle
(function(){
  const box=document.querySelector('.stage-slides'); if(!box) return;
  const slides=[...box.querySelectorAll('.slide')], tabs=[...box.querySelectorAll('.sl-nav button')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, DUR=8000;
  box.style.setProperty('--dur',DUR+'ms');
  let cur=0, timer;
  function go(n){
    cur=(n+slides.length)%slides.length;
    slides.forEach((s,i)=>{const on=i===cur;s.classList.toggle('on',on);s.setAttribute('aria-hidden',!on);s.querySelectorAll('a').forEach(a=>on?a.removeAttribute('tabindex'):a.setAttribute('tabindex','-1'))});
    tabs.forEach((t,i)=>{t.setAttribute('aria-selected',i===cur);const bar=t.querySelector('i');bar.style.animation='none';void bar.offsetWidth;bar.style.animation=''});
    box.dataset.theme=slides[cur].dataset.theme;
    clearTimeout(timer); if(!reduce) timer=setTimeout(()=>go(cur+1),DUR);
  }
  tabs.forEach((t,i)=>t.addEventListener('click',()=>go(i)));
  go(0);
})();

// Classements du moment : onglets sur mobile
(function(){
  const box=document.querySelector('.tops'); if(!box) return;
  box.dataset.show='tc';
  const bs=[...box.querySelectorAll('[data-top]')];
  bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));box.dataset.show=b.dataset.top}));
})();
// Diaporama : glisser du doigt pour changer de diapositive
(function(){
  const box=document.querySelector('.stage-slides'); if(!box) return;
  let x0=null,y0=0;
  box.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  box.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){const tabs=[...box.querySelectorAll('.sl-nav button')];const cur=tabs.findIndex(t=>t.getAttribute('aria-selected')==='true');tabs[(cur+(dx<0?1:-1)+tabs.length)%tabs.length].click()}},{passive:true});
})();

// Bannières VeVe : tournent toutes les 6 s ; liste vide ou illisible = emplacement masqué
(function(){
  document.querySelectorAll('.vv-bn[data-bannieres]').forEach(box=>{
    let L=[];try{L=JSON.parse(box.dataset.bannieres)||[]}catch(e){}
    L=L.filter(b=>b&&b.img);if(!L.length)return;
    box.innerHTML='';const links=[],dots=document.createElement('div');dots.className='dots';
    L.forEach((b,i)=>{const a=document.createElement('a');a.href=b.lien||'https://www.veve.me/';a.target='_blank';a.rel='noopener';
      const im=document.createElement('img');im.alt=b.alt||'';im.referrerPolicy='no-referrer';if(i)im.dataset.src=b.img;else{im.src=b.img;im.loading='lazy'}
      im.onerror=()=>{a.remove();};a.appendChild(im);box.appendChild(a);links.push(a);
      if(L.length>1){const d=document.createElement('button');d.type='button';d.setAttribute('aria-label','Bannière '+(i+1));d.onclick=()=>show(i,true);dots.appendChild(d)}});
    const s=document.createElement('span');s.className='src';s.textContent='VeVe';box.appendChild(s);if(L.length>1)box.appendChild(dots);
    let cur=0,t;const charge=k=>{const a=links[k];const im=a&&a.querySelector('img[data-src]');if(im){im.src=im.dataset.src;im.removeAttribute('data-src')}};function show(i,user){charge(i);charge((i+1)%links.length);links.forEach((a,k)=>a.classList.toggle('on',k===i));[...dots.children].forEach((d,k)=>d.setAttribute('aria-current',k===i));cur=i;if(user){clearInterval(t);start()}}
    function start(){if(L.length>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)t=setInterval(()=>show((cur+1)%links.length),6000)}
    box.hidden=false;show(0);start();
  });

  // Pages V14 (Club, Boutique, OMI, Museum) : filtres sans adresse à paramètre
  document.querySelectorAll('[data-filtre]').forEach(g=>{
    const box=document.getElementById(g.dataset.filtre); if(!box) return;
    const bs=[...g.querySelectorAll('button[data-v]')], items=[...box.children].filter(x=>x.dataset.cat!==undefined);
    bs.forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.v;bs.forEach(x=>x.setAttribute('aria-pressed',x===b));
      items.forEach(it=>{it.hidden=!(v==='all'||it.dataset.cat.split(' ').includes(v))})}));
  });
  // Graphe de l'OMI : une courbe par période, dessinée à la construction
  document.querySelectorAll('[data-graphe]').forEach(c=>{
    const bs=[...c.querySelectorAll('button[data-r]')], ps=[...c.querySelectorAll('[data-periode]')];
    bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));ps.forEach(p=>{p.hidden=p.dataset.periode!==b.dataset.r})}));
  });
  // Drops passés retirés au chargement (la page est construite à l'avance)
  document.querySelectorAll('[data-fin]').forEach(e=>{const t=Date.parse(e.dataset.fin);if(t&&t<Date.now())e.hidden=true});

  // Museum : mur courbe de la galerie (les œuvres pivotent selon leur place)
  document.querySelectorAll('[data-galerie]').forEach(mur=>{
    const items=[...mur.querySelectorAll('.gal-oeuvre')]; if(!items.length) return;
    const calme=matchMedia('(prefers-reduced-motion: reduce)').matches; let att=0;
    const peindre=()=>{att=0;if(calme)return;const r=mur.getBoundingClientRect(),c=r.left+r.width/2,R=r.width/2||1;
      items.forEach(it=>{const b=it.getBoundingClientRect(),d=Math.max(-1.4,Math.min(1.4,(b.left+b.width/2-c)/R));
        it.style.transform='rotateY('+(-d*32).toFixed(1)+'deg) translateZ('+(-Math.abs(d)*90).toFixed(0)+'px)';});};
    const plan=()=>{if(!att)att=requestAnimationFrame(peindre)};
    mur.addEventListener('scroll',plan,{passive:true});addEventListener('resize',plan);peindre();
    const sec=mur.closest('.galerie');
    sec&&sec.querySelectorAll('[data-gal]').forEach(b=>b.addEventListener('click',()=>mur.scrollBy({left:+b.dataset.gal*mur.clientWidth*.6,behavior:calme?'auto':'smooth'})));
    let x0=null,s0=0;mur.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;x0=e.clientX;s0=mur.scrollLeft;mur.classList.add('glisse')});
    addEventListener('pointerup',()=>{x0=null;mur.classList.remove('glisse')});
    mur.addEventListener('pointermove',e=>{if(x0!==null)mur.scrollLeft=s0-(e.clientX-x0)});
  });
})();
