/* Modo noturno, lembrado entre visitas */
document.getElementById('tema').addEventListener('click',function(){
    var root=document.documentElement;
    var dark=root.getAttribute('data-theme')!=='dark';
    if(dark)root.setAttribute('data-theme','dark');else root.removeAttribute('data-theme');
    try{localStorage.setItem('tema',dark?'dark':'light')}catch(e){}
    var m=document.querySelector('meta[name="theme-color"]');
    if(m)m.setAttribute('content',dark?'#101318':'#f6f4ef');
  });

/* Aberto agora / fechado: seg a sex, 8h às 16h, sempre no horário de São Paulo */
(function(){
  var el=document.getElementById('status');if(!el)return;
  var fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'});
  var dias={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
  function agora(){
    var p={};fmt.formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});
    return {d:dias[p.weekday],m:(parseInt(p.hour,10)%24)*60+parseInt(p.minute,10)};
  }
  function texto(){
    var t=agora(),abre=480,fecha=960,util=t.d>=1&&t.d<=5,aberto=util&&t.m>=abre&&t.m<fecha;
    var s=el.querySelector('span');
    el.hidden=false;el.classList.toggle('open',aberto);
    if(aberto){
      var falta=fecha-t.m;
      s.innerHTML=falta<=30?'<b>Aberto agora</b> · fecha em '+falta+' min (às 16h)':'<b>Aberto agora</b> · atendemos até as 16h';
    }else{
      var quando;
      if(util&&t.m<abre)quando='hoje às 8h';
      else if(t.d===5||t.d===6||t.d===0)quando='segunda às 8h';
      else quando='amanhã às 8h';
      s.textContent='Fechado agora · abre '+quando;
    }
  }
  texto();setInterval(texto,60000);
})();

/* Menu do celular */
(function(){
  var b=document.getElementById('menu'),l=document.getElementById('links');if(!b||!l)return;
  function set(o){l.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Fechar menu':'Abrir menu')}
  b.addEventListener('click',function(){set(!l.classList.contains('open'))});
  l.addEventListener('click',function(e){if(e.target.tagName==='A')set(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
})();

/* Galeria: miniaturas rolando sozinhas; ao tocar numa, as miniaturas fecham e a foto abre grande */
(function(){
  var stage=document.getElementById('stage');if(!stage)return;
  var inner=document.getElementById('stage-in'),
      vp=document.getElementById('vp'),img=document.getElementById('c-img'),
      cap=document.getElementById('c-cap'),cnt=document.getElementById('c-count'),
      wa=document.getElementById('c-wa'),
      minis=document.getElementById('minis'),track=document.getElementById('m-track'),
      tabs=document.querySelectorAll('.tab');
  var sets={oficina:[],pecas:[]};
  Object.keys(sets).forEach(function(k){
    document.querySelectorAll('#s-'+k+' li').forEach(function(li){sets[k].push({src:li.dataset.src,thumb:li.dataset.thumb||li.dataset.src,cap:li.dataset.cap})});
  });
  var cur='oficina',i=0,isOpen=false;
  inner.inert=true;

  /* ---------- foto grande ---------- */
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
    var nx=new Image();nx.src=L[(i+1)%L.length].src;
  }
  function open(n){
    isOpen=true;show(n||0);
    minis.hidden=true;                    // as miniaturas fecham
    stage.classList.add('open');inner.inert=false;
    setTimeout(function(){stage.scrollIntoView({behavior:'smooth',block:'nearest'})},120);
  }
  function close(){
    isOpen=false;stage.classList.remove('open');inner.inert=true;
    minis.hidden=false;sync();            // as miniaturas voltam a rolar
  }

  /* ---------- miniaturas rolando (repetidas duas vezes para o laço não ter emenda) ---------- */
  var pos=0,paused=false,resumeAt=0,last=0,visible=true;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function buildMinis(){
    track.innerHTML='';track.className='m-track'+(cur==='pecas'?' part':'');track.scrollLeft=0;pos=0;
    var L=sets[cur];
    for(var rep=0;rep<2;rep++){
      L.forEach(function(it,k){
        var b=document.createElement('button');b.type='button';
        b.setAttribute('aria-label','Ampliar foto '+(k+1)+': '+it.cap);
        if(rep){b.setAttribute('aria-hidden','true');b.tabIndex=-1}
        var im=document.createElement('img');im.src=it.thumb;im.alt=rep?'':it.cap;im.width=280;im.decoding='async';
        if(k>11)im.loading='lazy';
        b.appendChild(im);
        b.addEventListener('click',function(){open(k)});
        track.appendChild(b);
      });
    }
  }
  function half(){return track.scrollWidth/2}
  function sync(){pos=track.scrollLeft}
  function hold(ms){paused=true;resumeAt=performance.now()+ms}
  function tick(t){
    if(!last)last=t;var dt=Math.min(t-last,64);last=t;
    if(paused&&resumeAt&&t>=resumeAt){paused=false;resumeAt=0;sync()}
    if(!paused&&!isOpen&&visible&&!reduce&&!document.hidden){
      pos+=dt*0.04;                       // ~40 px por segundo
      var h=half();if(h>0&&pos>=h)pos-=h;
      track.scrollLeft=pos;
    }
    requestAnimationFrame(tick);
  }
  buildMinis();
  requestAnimationFrame(tick);
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){visible=es[0].isIntersecting}).observe(minis);
  }
  // pausa enquanto a pessoa mexe
  minis.addEventListener('mouseenter',function(){paused=true;resumeAt=0;sync()});
  minis.addEventListener('mouseleave',function(){paused=false;sync()});
  minis.addEventListener('focusin',function(){paused=true;resumeAt=0});
  minis.addEventListener('focusout',function(){paused=false;sync()});
  minis.addEventListener('touchstart',function(){hold(3000);sync()},{passive:true});
  minis.addEventListener('wheel',function(){hold(2500)},{passive:true});
  track.addEventListener('scroll',function(){
    var h=half();
    if(h>0){if(track.scrollLeft>=h)track.scrollLeft-=h;else if(track.scrollLeft<=0&&paused)track.scrollLeft+=h}
  },{passive:true});
  minis.querySelector('.m-l').addEventListener('click',function(){hold(3500);track.scrollBy({left:-track.clientWidth*0.8,behavior:'smooth'})});
  minis.querySelector('.m-r').addEventListener('click',function(){hold(3500);track.scrollBy({left:track.clientWidth*0.8,behavior:'smooth'})});

  /* ---------- controles ---------- */
  document.getElementById('c-close').addEventListener('click',close);
  vp.querySelector('.c-p').addEventListener('click',function(){show(i-1)});
  vp.querySelector('.c-n').addEventListener('click',function(){show(i+1)});
  tabs.forEach(function(t){
    t.addEventListener('click',function(){
      cur=t.dataset.tab;
      tabs.forEach(function(x){var on=x===t;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});
      buildMinis();
      if(isOpen)show(0);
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
  var els=document.querySelectorAll('.facts,.servicos li,#galeria .tabs,#contato .wrap > *');
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}});
  },{threshold:.05});
  els.forEach(function(el){el.classList.add('rv');io.observe(el)});
})();
