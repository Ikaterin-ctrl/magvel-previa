/* Modo noturno, lembrado entre visitas */
document.getElementById('tema').addEventListener('click',function(){
    var root=document.documentElement;
    var dark=root.getAttribute('data-theme')!=='dark';
    if(dark)root.setAttribute('data-theme','dark');else root.removeAttribute('data-theme');
    try{localStorage.setItem('tema',dark?'dark':'light')}catch(e){}
    var m=document.querySelector('meta[name="theme-color"]');
    if(m)m.setAttribute('content',dark?'#101318':'#f6f4ef');
  });

/* Aberto agora / fechado (seg a sex, 8h às 16h) */
(function(){
  var el=document.getElementById('status');if(!el)return;
  var n=new Date(),d=n.getDay(),h=n.getHours();
  var open=d>=1&&d<=5&&h>=8&&h<16;
  el.hidden=false;
  el.classList.toggle('open',open);
  el.querySelector('span').innerHTML=open
    ? '<b>Aberto agora</b> · atendemos até as 16h'
    : 'Fechado agora · atendemos de seg a sex, das 8h às 16h';
})();

/* Galeria em carrossel: fechada por padrão, abre ao tocar */
(function(){
  var teaser=document.getElementById('teaser');if(!teaser)return;
  var stage=document.getElementById('stage'),inner=document.getElementById('stage-in'),
      vp=document.getElementById('vp'),img=document.getElementById('c-img'),
      cap=document.getElementById('c-cap'),cnt=document.getElementById('c-count'),
      wa=document.getElementById('c-wa'),thumbs=document.getElementById('thumbs'),
      minis=document.getElementById('minis'),track=document.getElementById('m-track'),
      tabs=document.querySelectorAll('.tab');
  var sets={oficina:[],pecas:[]},names={oficina:' fotos da oficina',pecas:' fotos de peças'};
  Object.keys(sets).forEach(function(k){
    document.querySelectorAll('#s-'+k+' li').forEach(function(li){sets[k].push({src:li.dataset.src,cap:li.dataset.cap})});
  });
  var cur='oficina',i=0,isOpen=false;
  inner.inert=true;
  buildMinis();

  function show(n){
    var L=sets[cur];i=(n+L.length)%L.length;var it=L[i];
    img.classList.remove('on');
    var t=new Image();t.onload=function(){if(L[i]!==it)return;img.src=it.src;img.alt=it.cap;img.classList.add('on')};t.src=it.src;
    var part=cur==='pecas';
    // legenda visível só nas peças (é o nome do que se pede); nas fotos da oficina fica só no alt, para leitores de tela
    cap.textContent=part?it.cap:'';cnt.textContent=(i+1)+' / '+L.length;
    vp.classList.toggle('part',part);
    if(part){wa.hidden=false;wa.href='https://wa.me/5519983680292?text='+encodeURIComponent('Olá! Tenho interesse em: '+it.cap+'. Vim pelo site da Magvel.')}
    else wa.hidden=true;
    [].forEach.call(thumbs.children,function(b,k){b.classList.toggle('on',k===i)});
    var a=thumbs.children[i];
    if(a)thumbs.scrollTo({left:a.offsetLeft-thumbs.clientWidth/2+a.clientWidth/2,behavior:'smooth'});
    var nx=new Image();nx.src=L[(i+1)%L.length].src;
  }
  function build(){
    thumbs.innerHTML='';thumbs.className='thumbs'+(cur==='pecas'?' part':'');
    sets[cur].forEach(function(it,k){
      var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',it.cap);
      var im=document.createElement('img');im.src=it.src;im.alt='';im.loading='lazy';b.appendChild(im);
      b.addEventListener('click',function(){show(k)});thumbs.appendChild(b);
    });
  }
  function buildMinis(){
    track.innerHTML='';track.className='m-track'+(cur==='pecas'?' part':'');track.scrollLeft=0;
    sets[cur].forEach(function(it,k){
      var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Abrir foto '+(k+1)+': '+it.cap);
      var im=document.createElement('img');im.src=it.src;im.alt='';im.loading='lazy';im.decoding='async';b.appendChild(im);
      b.addEventListener('click',function(){open(k)});track.appendChild(b);
    });
  }
  function open(n){
    isOpen=true;build();show(n||0);minis.hidden=true;
    stage.classList.add('open');inner.inert=false;
    teaser.setAttribute('aria-expanded','true');
    setTimeout(function(){stage.scrollIntoView({behavior:'smooth',block:'nearest'})},120);
  }
  function close(){
    isOpen=false;stage.classList.remove('open');inner.inert=true;
    minis.hidden=false;teaser.setAttribute('aria-expanded','false');teaser.focus({preventScroll:true});
  }
  teaser.addEventListener('click',function(){open(0)});
  minis.querySelector('.m-l').addEventListener('click',function(){track.scrollBy({left:-track.clientWidth*0.85,behavior:'smooth'})});
  minis.querySelector('.m-r').addEventListener('click',function(){track.scrollBy({left:track.clientWidth*0.85,behavior:'smooth'})});
  document.getElementById('c-close').addEventListener('click',close);
  vp.querySelector('.c-p').addEventListener('click',function(){show(i-1)});
  vp.querySelector('.c-n').addEventListener('click',function(){show(i+1)});
  tabs.forEach(function(t){
    t.addEventListener('click',function(){
      cur=t.dataset.tab;
      tabs.forEach(function(x){var on=x===t;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});
      document.getElementById('teaser-txt').textContent=sets[cur].length+names[cur];
      buildMinis();
      if(isOpen){build();show(0)}
    });
  });
  document.addEventListener('keydown',function(e){
    if(!isOpen)return;
    if(e.key==='Escape')close();
    else if(e.key==='ArrowLeft')show(i-1);
    else if(e.key==='ArrowRight')show(i+1);
  });
  var x0=null;
  vp.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  vp.addEventListener('touchend',function(e){
    if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;
    if(Math.abs(dx)>45)show(dx<0?i+1:i-1);
  });
})();

/* Entrada suave das seções ao rolar */
(function(){
  if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var els=document.querySelectorAll('.facts,.servicos li,#galeria .tabs,#galeria .teaser,#contato .wrap > *');
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}});
  },{threshold:.12});
  els.forEach(function(el){el.classList.add('rv');io.observe(el)});
})();
