/* Invitation de mariage — logique de la page.
   Les textes, horaires, contacts… se modifient dans config.js, pas ici. */
(function(){
  'use strict';
  var d=document,r=d.documentElement,C=window.SITE_CONFIG||{};
  var $=function(i){return d.getElementById(i)};
  var hasIO='IntersectionObserver' in window;
  var reduced=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  var anim=r.classList.contains('anim');

  /* ───────── Outils ───────── */
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function lines(s){return esc(s).replace(/\n/g,'<br>')}
  function pad2(n){return ('0'+n).slice(-2)}
  function src(k){var im=C.images||{};return k?(im[k]||k):''}
  var DIM={columns:[1024,1536],arch:[1200,794],fountain:[640,751],divider:[1000,138],bouquet:[536,424],hands:[1050,918],hall:[785,520],car:[1013,387],dress:[1072,667],seal:[288,290],couple:[900,1350]};
  function dims(k){var v=DIM[k];return v?' width="'+v[0]+'" height="'+v[1]+'"':''}
  function mapsUrl(q){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)}
  function btn(b){
    var href=b.url||(b.maps?mapsUrl(b.maps):'#');
    return '<a class="btn" href="'+esc(href)+'" target="_blank" rel="noopener">'+esc(b.label||'Voir l’itinéraire')+'</a>';
  }
  function removeSection(sec,key){
    if(sec&&sec.parentNode)sec.parentNode.removeChild(sec);
    [].slice.call(d.querySelectorAll('[data-for="'+key+'"]')).forEach(function(n){n.parentNode&&n.parentNode.removeChild(n)});
  }
  function set(id,txt){var e=$(id);if(e)e.textContent=txt}

  /* Images : chaque <img data-img="clé"> reçoit l’illustration définie dans config.js */
  [].slice.call(d.querySelectorAll('img[data-img]')).forEach(function(i){i.src=src(i.getAttribute('data-img'))});

  /* Couleurs (facultatif) */
  (function(){
    var T=C.theme||{},map={ink:'--ink',inkSoft:'--ink-2',paper:'--paper',paperHi:'--paper-hi',sage:'--sage',butter:'--butter',champagne:'--champagne',terracotta:'--terracotta',powder:'--powder',oliveDark:'--olive-dk'};
    Object.keys(map).forEach(function(k){if(T[k])r.style.setProperty(map[k],T[k])});
    if(T.ink&&/^#[0-9a-f]{6}$/i.test(T.ink)){var n=parseInt(T.ink.slice(1),16);r.style.setProperty('--line','rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+',.3)')}
  })();

  /* ───────── Date : l’instant exact, indépendant du pays du visiteur ───────── */
  var D=C.date||{year:2027,month:4,day:23,hour:11,minute:30,timeZone:'Europe/Paris'};
  function tzOffset(t,tz){
    var f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
    var p={};f.formatToParts(new Date(t)).forEach(function(x){p[x.type]=x.value});
    var asUtc=Date.UTC(+p.year,+p.month-1,+p.day,(+p.hour)%24,+p.minute,+p.second);
    return asUtc-Math.floor(t/1000)*1000;
  }
  function zoned(y,mo,da,h,mi,s,tz){
    var guess=Date.UTC(y,mo-1,da,h,mi,s||0);
    try{var t=guess-tzOffset(guess,tz);t=guess-tzOffset(t,tz);return t}
    catch(e){return Date.UTC(y,mo-1,da,h-2,mi,s||0)}   /* repli : heure d’été de Paris (UTC+2) */
  }
  var TZ=D.timeZone||'Europe/Paris';
  var T=zoned(D.year,D.month,D.day,D.hour,D.minute,0,TZ);
  var MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  var JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
  function fmt(o){try{return new Intl.DateTimeFormat('fr-FR',Object.assign({timeZone:TZ},o)).format(new Date(T))}catch(e){return ''}}
  var weekday=fmt({weekday:'long'})||JOURS[new Date(Date.UTC(D.year,D.month-1,D.day)).getUTCDay()];
  var monthName=fmt({month:'long'})||MOIS[D.month-1];

  /* ───────── Contenu ───────── */
  function renderHero(){
    var c=C.couple||{},h=C.hero||{},v=h.venues||{};
    $('hero-copy').innerHTML=
      '<h1 class="names"><span data-hw>'+esc(c.first)+'</span><span class="amp" data-hw>&amp;</span><span data-hw>'+esc(c.second)+'</span></h1>'+
      '<p class="invite" data-h style="--i:3">'+lines(h.invite)+'</p>'+
      '<div class="date" data-h style="--i:4"><i>'+esc(monthName)+'</i><span class="num">'+D.day+'</span><i>'+D.year+'</i></div>'+
      '<p class="day" data-h style="--i:5">'+esc(weekday)+'</p>'+
      '<p class="venues" data-h style="--i:6">'+esc(v.first)+'<br><i>'+esc(v.link)+'</i> '+esc(v.second)+'</p>';
    var t=(c.first||'')+' & '+(c.second||'');if(c.first)d.title=C.pageTitle||t;
    set('cd-label',(C.countdown||{}).label||'Plus que');
  }

  function artHtml(a){
    if(!a||!a.image)return '';
    var u=esc(src(a.image)),dm=dims(a.image),w=a.width?+a.width:0,html;
    if(a.reveal==='open'){
      html='<div class="'+(w?'vw ':'')+(a.still?'still ':'')+'art-open" data-r="open"'+(w?' style="width:'+w+'%;margin-inline:auto"':'')+'><img class="art" src="'+u+'" alt=""'+dm+' decoding="async"></div>';
    }else{
      html='<img class="art flo" data-r="rise" src="'+u+'" alt=""'+dm+(w?' style="width:'+w+'%"':'')+' decoding="async">';
    }
    return a.mirror?'<div class="mirror">'+html+'</div>':html;
  }
  function renderProgramme(){
    var P=C.programme||{},steps=P.steps||[];
    var h='<h2 data-r="title">'+esc(P.title||'Le programme')+'</h2>'+(P.dayline?'<p class="dayline" data-r="rise">'+esc(P.dayline)+'</p>':'');
    h+='<ol class="tl" id="tl">';
    steps.forEach(function(s){
      if(s.type==='road'){
        h+='<li class="step road-step" data-r="step"><span class="dot" aria-hidden="true"></span>'+
          '<h3>'+esc(s.title)+'</h3>'+(s.text?'<p class="soft">'+esc(s.text)+'</p>':'')+
          '<div class="car-wrap" aria-hidden="true"><img class="car" data-drive src="'+esc(src(s.image||'car'))+'" alt=""'+dims('car')+' decoding="async"></div></li>';
        return;
      }
      h+='<li class="step" data-r="step"'+(s.event?' data-event="'+esc(s.event)+'"':'')+'><span class="dot" aria-hidden="true"></span>'+
        (s.when?'<p class="when">'+esc(String(s.when).replace(/ /g,' '))+'</p>':'')+
        artHtml(s.art)+
        '<h3>'+esc(s.title)+'</h3>'+
        (s.place?'<p class="place">'+esc(s.place)+'</p>':'')+
        (s.text?'<p class="soft">'+esc(s.text)+'</p>':'')+
        (s.address&&s.address.length?'<p class="addr">'+s.address.map(esc).join('<br>')+'</p>':'')+
        (s.buttons&&s.buttons.length?'<p class="links">'+s.buttons.map(btn).join('')+'</p>':'')+
        '</li>';
    });
    h+='</ol>';
    $('prog-mount').innerHTML=h;
  }

  function renderTenue(){
    var Tn=C.tenue||{},sec=$('tenue');
    if(Tn.show===false){removeSection(sec,'tenue');return}
    var h='<h2 data-r="title">'+esc(Tn.title)+'</h2>'+(Tn.sub?'<p class="sub" data-r="rise">'+esc(Tn.sub)+'</p>':'')+
      '<div data-r="wipe"><img class="art dress" src="'+esc(src(Tn.image||'dress'))+'" alt="'+esc(Tn.alt||'')+'"'+dims(Tn.image||'dress')+' decoding="async"></div>'+
      (Tn.paletteTitle?'<p class="pal-title" data-r="rise">'+esc(Tn.paletteTitle)+'</p>':'')+
      '<ul class="pal" data-r="pop">'+(Tn.palette||[]).map(function(p,i){return '<li style="--i:'+i+'"><span class="sw" style="--i:'+i+';background:'+esc(p.color)+'"></span>'+esc(p.name)+'</li>'}).join('')+'</ul>'+
      (Tn.note?'<p class="note" data-r="rise">'+esc(Tn.note)+'</p>':'');
    $('tenue-mount').innerHTML=h;
  }

  function renderInfos(){
    var I=C.infos||{},sec=$('infos');
    var faq=(I.faq||[]).filter(function(x){return x&&x.q&&x.a}),dm=I.domain||{};
    if(I.show===false||(!faq.length&&dm.show===false)){removeSection(sec,'infos');return}
    var h='<h2 data-r="title">'+esc(I.title||'Informations pratiques')+'</h2>';
    faq.forEach(function(x){h+='<div class="qa" data-r="rise"><h3>'+esc(x.q)+'</h3><p>'+lines(x.a)+'</p></div>'});
    if(dm.show!==false&&dm.name){
      var addr=(dm.address||[]);
      h+='<div class="dom" data-r="rise"><p class="lbl">'+esc(dm.label||'Le domaine')+'</p><p class="nm">'+esc(dm.name)+'</p>'+
        (addr.length?'<address>'+addr.map(esc).join('<br>')+'</address>':'')+
        (addr.length?'<p class="links">'+btn({label:dm.button||'Voir l’itinéraire',maps:addr.join(', ')})+'</p>':'')+'</div>';
    }
    $('infos-mount').innerHTML=h;
  }

  function renderFinale(){
    var F=C.finale||{},c=C.couple||{};
    var tr=F.treatment==='photo'?'t-photo':'t-illustration';
    var h='';
    if(F.image){
      h+='<div class="fphoto '+tr+'"><div class="blend" data-r="photo"><img src="'+esc(src(F.image))+'" alt="'+esc(F.alt||'')+'"'+dims(F.image)+' decoding="async"></div></div>';
    }
    h+='<div class="sig"><p class="a" data-r="rise">'+esc(F.closing||'')+'</p><span class="nm" data-r="rise">'+esc(F.signature||((c.first||'')+' & '+(c.second||'')))+'</span>'+
      (F.date?'<p class="d" data-r="rise">'+esc(F.date)+'</p>':'')+'</div>';
    $('final-mount').innerHTML=h;
  }

  function renderDock(){
    var L=C.dock||[],dock=$('dock');
    L=L.filter(function(l){return d.getElementById(l.target)});
    dock.innerHTML=L.map(function(l){return '<a href="#'+esc(l.target)+'"'+(l.cta?' class="cta"':'')+'>'+esc(l.label)+'</a>'}).join('');
    dock.style.gridTemplateColumns=L.map(function(l){return l.cta?'1.1fr':'1fr'}).join(' ');
  }

  renderHero();renderProgramme();renderTenue();renderInfos();renderFinale();renderDock();

  /* ───────── Musique ───────── */
  var M=C.music||{},audio=null,snd=$('snd'),wasPlaying=false,fadeT=null;
  function pressed(v){snd.setAttribute('aria-pressed',v?'true':'false');snd.setAttribute('aria-label',v?'Couper la musique':'Activer la musique');snd.title=v?'Couper la musique':'Activer la musique'}
  function fade(to,done){
    if(!audio)return;clearInterval(fadeT);
    var from=audio.volume,steps=24,i=0;
    fadeT=setInterval(function(){i++;try{audio.volume=Math.max(0,Math.min(1,from+(to-from)*i/steps))}catch(e){}
      if(i>=steps){clearInterval(fadeT);done&&done()}},70);
  }
  function musicOn(){
    if(!M.src)return;
    if(!audio){audio=new Audio();audio.src=M.src;audio.loop=M.loop!==false;audio.preload='auto';try{audio.volume=0}catch(e){}}
    var p=audio.play();
    function ok(){wasPlaying=true;pressed(true);fade(M.volume==null?.45:M.volume)}
    if(p&&p.then)p.then(ok,function(){wasPlaying=false;pressed(false)});else ok();
  }
  function musicOff(){wasPlaying=false;pressed(false);if(audio)fade(0,function(){audio.pause()})}
  if(M.src){
    pressed(false);snd.hidden=false;snd.classList.add('wait');
    snd.addEventListener('click',function(){if(audio&&!audio.paused&&wasPlaying)musicOff();else musicOn()});
    d.addEventListener('visibilitychange',function(){
      if(!audio)return;
      if(d.hidden){if(!audio.paused){audio.pause()}}
      else if(wasPlaying){var p=audio.play();if(p&&p.catch)p.catch(function(){})}
    });
  }

  /* ───────── Écriture manuscrite des prénoms ───────── */
  function writeNames(){
    var els=[].slice.call(d.querySelectorAll('[data-hw]'));
    if(!els.length)return;
    if(!anim){els.forEach(function(e){e.classList.add('hw-done')});return}
    var dur=[1900,650,1700],st=[],t=450;
    dur.forEach(function(x,i){st.push(t);t+=x-(i===0?380:260)});
    var t0=performance.now();
    function e(x){return .3*x+.7*(.5-.5*Math.cos(Math.PI*x))}
    function step(now){
      var done=true,tt=now-t0;
      els.forEach(function(el,i){
        var k=Math.min(1,Math.max(0,(tt-st[i])/dur[i]));
        el.style.setProperty('--e',(-20+122*e(k)).toFixed(2));
        if(k<1)done=false;
      });
      if(done){els.forEach(function(el){el.classList.add('hw-done')})}else requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ───────── Démarrage de la page (après l’enveloppe) ───────── */
  var started=false;
  var heroImgs=[].slice.call(d.querySelectorAll('.hero img'));
  var heroReady=Promise.race([Promise.all(heroImgs.map(function(i){return i.decode?i.decode().catch(function(){}):0})),new Promise(function(f){setTimeout(f,1800)})]);
  function startSite(){
    if(started)return;started=true;
    heroReady.then(function(){r.classList.add('go');writeNames()});
  }

  /* ───────── Enveloppe d’ouverture ─────────
     La séquence est calculée image par image à partir du temps écoulé depuis le toucher (fonction frame(t)) :
     c’est ce qui garantit des mouvements fluides, enchaînés et identiques partout, et permet de sauter l’introduction à tout moment. */
  var introEl=$('intro'),sheet=$('sheet'),dockEl=$('dock');
  var I=C.intro||{},introOn=r.classList.contains('has-intro')&&I.enabled!==false;
  var left=false,opened=false,timers=[],raf=0;
  function setInert(v){[sheet,dockEl].forEach(function(e){if(!e)return;try{e.inert=v}catch(x){}if(v)e.setAttribute('aria-hidden','true');else e.removeAttribute('aria-hidden')})}
  function leave(){
    if(left)return;left=true;timers.forEach(clearTimeout);timers=[];
    if(raf)cancelAnimationFrame(raf);
    introEl.classList.add('leaving');
    introEl.style.transition='opacity .75s ease';introEl.style.opacity='0';introEl.style.pointerEvents='none';
    r.classList.remove('intro-lock');setInert(false);
    try{window.scrollTo(0,0)}catch(e){}
    startSite();
    setTimeout(function(){r.classList.add('intro-done');snd.classList.remove('wait')},850);
  }
  var clamp=function(x,a,b){return x<a?a:x>b?b:x};
  var seg=function(t,a,b){return clamp((t-a)/(b-a),0,1)};
  var eio=function(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};      /* départ et arrivée en douceur */
  var eo=function(x){return 1-Math.pow(1-x,3)};                         /* freine à l’arrivée */
  var sm=function(x){return x*x*(3-2*x)};
  var mix=function(a,b,k){return a+(b-a)*k};
  /* Courbe lisse (C¹) passant par des points [t, valeur] — interpolation de Hermite monotone (Fritsch–Butland) :
     la vitesse est continue d’un point à l’autre (aucun dépassement) et ne s’annule qu’au premier et au dernier point.
     C’est ce qui enchaîne les mouvements sans à-coups : rien ne s’arrête entre le rabat, la carte et le zoom. */
  function curve(pts){
    var n=pts.length,m=new Array(n),dd=new Array(n-1),hh=new Array(n-1),i;
    for(i=0;i<n-1;i++){hh[i]=pts[i+1][0]-pts[i][0];dd[i]=(pts[i+1][1]-pts[i][1])/hh[i]}
    m[0]=0;m[n-1]=0;
    for(i=1;i<n-1;i++){
      if(dd[i-1]*dd[i]<=0){m[i]=0}
      else{var w1=2*hh[i]+hh[i-1],w2=hh[i]+2*hh[i-1];m[i]=(w1+w2)/(w1/dd[i-1]+w2/dd[i])}
    }
    return function(t){
      if(t<=pts[0][0])return pts[0][1];
      if(t>=pts[n-1][0])return pts[n-1][1];
      var k=0;while(t>pts[k+1][0])k++;
      var s=(t-pts[k][0])/hh[k],s2=s*s,s3=s2*s;
      return (2*s3-3*s2+1)*pts[k][1]+(s3-2*s2+s)*hh[k]*m[k]+(-2*s3+3*s2)*pts[k+1][1]+(s3-s2)*hh[k]*m[k+1];
    };
  }
  function letters(id,txt){
    var el=$(id);if(!el)return [];
    el.innerHTML=Array.prototype.map.call(String(txt||''),function(c){return '<i class="ch">'+esc(c)+'</i>'}).join('');
    return [].slice.call(el.querySelectorAll('.ch'));
  }
  function setupIntro(){
    var cp=C.couple||{};
    set('c-lead',I.lead||'Nous nous marions');
    var L1=letters('c-n1',cp.first),L2=letters('c-n2',cp.second);
    set('c-date',(weekday?weekday.charAt(0).toUpperCase()+weekday.slice(1):'')+' '+D.day+' '+monthName+' '+D.year);
    set('in-hint-t',I.hint||'Touchez pour ouvrir');set('in-skip',I.skip||'Passer l’introduction');
    var lin=src('envLinen');if(lin)introEl.style.setProperty('--linen','url("'+lin+'")');
    if(I.hands===false)introEl.classList.add('no-hands');
    var stage=$('in-stage'),env=$('env'),btnSeal=$('seal-btn'),probe=$('in-probe'),hint=$('in-hint');
    var E={card:$('e-card'),cshadow:$('c-shadow'),back:$('env-back'),front:$('env-front'),fopen:$('e-fopen'),fcast:$('e-fcast'),fin:$('e-flap-in'),fout:$('e-flap-out'),
      gl:$('g-l'),gr:$('g-r'),sealImg:$('e-seal').querySelector('img'),sealInImg:$('e-seal-in').querySelector('img'),ring:$('s-ringw'),
      lead:$('c-lead'),amp:$('c-amp'),date:$('c-date')};
    var finShade=E.fin.querySelector('.f-shade'),foutShade=E.fout.querySelector('.f-shade');
    var CARD_W=564,CARD_H=762,TOP0=58,RISE=910;     /* la carte (564 × 762 u) dans l’enveloppe (1200 × 860 u) ; elle monte de 910 u pour sortir entièrement */
    var END=8300;
    var ew=0,eh=0,u=0,vw=0,vh=0,cwr=0,cwM=0,chM=0,DL=0,DR=0,Y0=0,YR=0,last=0;
    var ch={};                                       /* les courbes de la séquence, recalculées à chaque changement de taille d’écran */
    /* Taille de la carte qui recouvre tout l’écran (corps de la carte : ±305 × ±420 u, coins arrondis de 90 u) */
    function coverScale(){
      var a=vw/2,b=vh/2,hw=305,hh=420,rc=90,s;
      for(s=1;s<9;s+=.02){
        var k=cwr*s/740,x=a/k,y=b/k;
        if(x<=hw&&y<=hh){var dx=Math.max(0,x-(hw-rc)),dy=Math.max(0,y-(hh-rc));if(dx*dx+dy*dy<=rc*rc)return s*1.04}
      }
      return 5;
    }
    function measure(){
      vw=introEl.clientWidth;vh=introEl.clientHeight;
      ew=env.offsetWidth;eh=ew*860/1200;u=ew/1200;cwr=probe.offsetWidth||Math.min(.86*vw,430);
      var send=coverScale();
      cwM=cwr*Math.min(send,1.7);chM=cwM*1000/740;      /* la carte est tracée une fois pour toutes à sa taille maximale (texte net), puis seulement réduite */
      E.card.style.width=cwM.toFixed(1)+'px';introEl.style.setProperty('--cw',cwM.toFixed(1)+'px');
      /* distance dont chaque gant doit s’éloigner pour sortir de l’écran (px) */
      DL=665*u+(vw-ew)/2+70;DR=(ew+vw)/2+70-271*u;
      Y0=9*u;YR=-.012*vh;
      /* ── les courbes (temps en ms depuis le toucher) ── */
      ch.glove=curve([[0,0],[1300,1]]);                                       /* les gants se retirent */
      ch.ang=curve([[350,0],[1250,80],[1750,150],[2250,180]]);                /* le rabat s’ouvre, le sceau sur sa pointe */
      ch.rise=curve([[1650,0],[2450,.12],[3400,.58],[4200,.93],[4900,1]]);    /* la carte monte hors de la pochette */
      ch.cam=curve([[0,1],[2800,1.06],[5600,1.11]]);                           /* léger rapprochement de la caméra */
      var w0=CARD_W*u,wA=w0*ch.cam(4200),lnW=curve([[4200,Math.log(wA)],[5000,Math.log(Math.max(wA*1.15,cwr*.85))],[5700,Math.log(cwr)],[6700,Math.log(cwr*1.12)],[7500,Math.log(cwr*send)],[8300,Math.log(cwr*send*1.1)]]);
      ch.w0=w0;ch.width=function(t){return t<=4200?w0*ch.cam(t):Math.exp(lnW(t))};   /* largeur de la carte à l’écran (px) */
    }
    function frame(t){
      last=t;
      var rad=Math.PI/180,ca=ch.cam(t),rho=ch.rise(t),G=ch.glove(t);
      /* 1 · les mains se retirent (elles quittent l’écran par les côtés) ; le sceau est « pressé » au toucher */
      var press=1-.07*Math.sin(Math.PI*seg(t,0,420));
      E.sealImg.style.transform=E.sealInImg.style.transform='scale('+press.toFixed(4)+')';
      E.gl.style.transform='translate3d('+(-DL*G).toFixed(2)+'px,'+(-22*u*G).toFixed(2)+'px,0)';
      E.gr.style.transform='translate3d('+(DR*G).toFixed(2)+'px,'+(22*u*G).toFixed(2)+'px,0)';
      E.gl.style.visibility=E.gr.style.visibility=G>=.999?'hidden':'';
      hint.style.opacity=(1-sm(seg(t,0,320))).toFixed(3);
      E.ring.style.opacity=(1-seg(t,0,260)).toFixed(3);
      /* 2 · le rabat s’ouvre : face extérieure (dentelle, sceau) jusqu’à la verticale, puis revers doublé */
      var ang=ch.ang(t),P=(1.7*ew).toFixed(1);
      if(ang<90){
        E.fout.style.visibility='visible';E.fin.style.visibility='hidden';
        E.fout.style.transform='perspective('+P+'px) rotateX('+ang.toFixed(2)+'deg)';
        foutShade.style.opacity=(.9*Math.sin(ang*rad)).toFixed(3);
      }else{
        var phi=180-ang;
        E.fout.style.visibility='hidden';E.fin.style.visibility='visible';
        E.fin.style.transform='perspective('+P+'px) rotateX('+(-phi).toFixed(2)+'deg)';
        finShade.style.opacity=(.9*Math.sin(phi*rad)).toFixed(3);
      }
      E.fcast.style.opacity=(1-sm(seg(ang,0,35))).toFixed(3);
      E.fopen.style.opacity=(sm(seg(ang,110,180))*.95).toFixed(3);
      /* 3 · la carte : position dans l’enveloppe (relY), taille à l’écran (width), puis la caméra se cale pour que la carte arrive au centre */
      var relY=Y0-RISE*u*rho,wc=ch.width(t);
      var Ys=Y0+(YR-Y0)*sm(seg(t,1650,5400));
      var cy=Ys-ca*relY;                                   /* la caméra suit la carte : l’enveloppe glisse vers le bas */
      stage.style.transform='translate3d(0,'+cy.toFixed(2)+'px,0) scale('+ca.toFixed(4)+')';
      var se=wc/(ca*cwM),sw=Math.sin(Math.PI*rho);
      var cxc=ew/2+4*u*sw,cyc=eh/2+relY,rot=.9*sw;
      E.card.style.transform='translate3d('+(cxc-cwM/2).toFixed(2)+'px,'+(cyc-chM/2).toFixed(2)+'px,0) rotate('+rot.toFixed(3)+'deg) scale('+se.toFixed(4)+')';
      var bottom=cyc+chM*se/2;                             /* bord bas de la carte, depuis le haut de l’enveloppe */
      E.card.style.zIndex=(bottom<=-24*u||t>=4300)?15:'';  /* la carte passe devant l’enveloppe une fois entièrement sortie */
      E.cshadow.style.opacity=mix(.4,.9,sm(seg(t,2600,4200))).toFixed(3);
      E.cshadow.style.transform='translate3d(0,'+(2+4*sm(seg(t,4200,5600))).toFixed(2)+'%,0)';
      /* 4 · l’enveloppe s’efface derrière la carte */
      var fade=1-eio(seg(t,4700,5900)),vis=fade<=.001?'hidden':'';
      E.back.style.opacity=E.front.style.opacity=fade.toFixed(3);
      E.back.style.visibility=E.front.style.visibility=vis;
      /* 5 · les mots s’écrivent lettre à lettre : la phrase, le prénom, « & », le prénom, la date ; puis ils s’effacent dans le zoom */
      var tx=1-sm(seg(t,6700,7300));
      var l1=sm(seg(t,4400,5100))*tx;
      E.lead.style.opacity=l1.toFixed(3);E.lead.style.transform='translateY('+((1-l1)*5).toFixed(2)+'px)';
      write(L1,t,4700,5700,tx);write(L2,t,5200,6200,tx);
      E.amp.style.opacity=(sm(seg(t,5200,5700))*tx).toFixed(3);
      var dt=sm(seg(t,5900,6500))*tx;E.date.style.opacity=dt.toFixed(3);E.date.style.transform='translateY('+((1-dt)*4).toFixed(2)+'px)';
      /* 6 · la carte, devenue crème de la couleur de la page, remplit l’écran : l’invitation apparaît dessous */
      var out=seg(t,7500,8300);
      introEl.style.opacity=out>0?(1-eio(out)).toFixed(3):'';
      if(t>=7400)startSite();
    }
    function write(ls,t,a,b,tx){
      var n=ls.length,i;
      for(i=0;i<n;i++){
        var s0=a+(b-a)*.55*i/Math.max(1,n-1),k=sm(seg(t,s0,s0+(b-a)*.45));
        ls[i].style.opacity=(k*tx).toFixed(3);
      }
    }
    measure();frame(0);
    setInert(true);
    var imgs=[].slice.call(introEl.querySelectorAll('img'));
    var imgsReady=Promise.all(imgs.map(function(i){return i.decode?i.decode().catch(function(){}):0}));
    var fontsReady=(d.fonts&&d.fonts.load)?Promise.all([d.fonts.load('64px "Pinyon Script"'),d.fonts.load('italic 20px "EB Garamond"')]).catch(function(){}):0;
    var armedAt=Infinity;
    Promise.race([Promise.all([imgsReady,fontsReady]),new Promise(function(f){setTimeout(f,2600)})]).then(function(){
      measure();frame(0);
      introEl.classList.add('in-ready');armedAt=performance.now()+1100;
      try{btnSeal.focus({preventScroll:true})}catch(e){}
    });
    function onSize(){if(left)return;measure();frame(last)}
    addEventListener('resize',onSize);addEventListener('orientationchange',onSize);
    function open(){
      if(opened||left)return;
      var wait=armedAt-performance.now();
      if(wait>0){timers.push(setTimeout(open,wait+20));return}      /* un toucher pendant l’entrée en scène attend la fin de celle-ci */
      opened=true;
      introEl.classList.add('is-opening');
      musicOn();                                   /* le geste de l’invité autorise le son */
      if(reduced){timers.push(setTimeout(leave,260));return}
      measure();
      var st=null;
      (function loop(ts){
        if(left)return;
        if(st===null)st=ts;
        var t=ts-st;frame(t);
        if(t>=END){leave();return}
        raf=requestAnimationFrame(loop);
      })(performance.now());
    }
    introEl.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#in-skip'))return;open()});
    $('in-skip').addEventListener('click',leave);
    introEl.addEventListener('keydown',function(e){
      if(e.key==='Escape'){leave();return}
      introEl.classList.add('kb');                 /* l’anneau de focus n’apparaît qu’au clavier */
    });
    /* Aide à la vérification : se placer à un instant précis de la séquence */
    window.__introSeek=function(t){if(raf)cancelAnimationFrame(raf);opened=true;armedAt=0;introEl.classList.add('is-opening');measure();frame(t)};
  }
  if(introOn)setupIntro();
  else{r.classList.remove('has-intro');r.classList.remove('intro-lock');r.classList.add('intro-done');snd.classList.remove('wait');startSite()}

  /* ───────── Apparitions au passage ───────── */
  var rev=[].slice.call(d.querySelectorAll('[data-r]')),pend=rev.slice();
  /* On attend que l’image soit chargée avant de lancer son apparition, pour qu’on voie le mouvement et pas un vide. */
  function show(el){
    var k=pend.indexOf(el);if(k<0)return;pend.splice(k,1);
    var im=el.tagName==='IMG'?el:el.querySelector('img');
    if(im&&!im.complete){
      var go=function(){el.classList.add('in')};
      im.addEventListener('load',go,{once:true});im.addEventListener('error',go,{once:true});setTimeout(go,2500);
    }else el.classList.add('in');
  }
  if(anim&&hasIO){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{threshold:.2,rootMargin:'0px 0px -6% 0px'});
    rev.forEach(function(el){io.observe(el)});
  }else{rev.forEach(function(el){show(el)})}
  /* Garde-fou : si l’observateur ne répond pas (certains affichages intégrés), on renonce aux apparitions et tout reste visible. */
  function plain(){r.classList.remove('anim');r.classList.add('go');[].slice.call(d.querySelectorAll('[data-hw]')).forEach(function(e){e.classList.add('hw-done')});pend.slice().forEach(show)}
  if(anim&&hasIO){
    var alive=false,seen=false,probe=d.querySelector('.copy');
    new IntersectionObserver(function(es){alive=true;es.forEach(function(e){if(e.isIntersecting)seen=true})}).observe(probe);
    setTimeout(function(){
      var q=probe.getBoundingClientRect();
      if(!alive||(!seen&&q.top<innerHeight&&q.bottom>0&&d.visibilityState==='visible'))plain();
    },2800);
  }
  var seal=$('seal');
  seal.addEventListener('animationend',function(){seal.classList.add('settled')});

  /* ───────── Barre flottante ───────── */
  var dock=dockEl,heroOut=false,endIn=false;
  function dk(){dock.classList.toggle('on',heroOut&&!endIn)}
  if(hasIO){
    new IntersectionObserver(function(a){heroOut=!a[0].isIntersecting;dk()}).observe(d.querySelector('.hero'));
    new IntersectionObserver(function(a){endIn=a[0].isIntersecting;dk()},{rootMargin:'0px 0px -30% 0px'}).observe($('fin'));
    var links={};
    [].slice.call(dock.querySelectorAll('a')).forEach(function(a){
      var id=a.getAttribute('href').slice(1);links[id]=a;
      /* On défile sans modifier l’adresse de la page. */
      a.addEventListener('click',function(e){var t=$(id);if(t){e.preventDefault();t.scrollIntoView()}});
    });
    var act=new IntersectionObserver(function(es){es.forEach(function(e){var a=links[e.target.id];if(a&&e.isIntersecting){Object.keys(links).forEach(function(k){links[k].removeAttribute('aria-current')});a.setAttribute('aria-current','true')}})},{rootMargin:'-45% 0px -50% 0px'});
    Object.keys(links).forEach(function(k){var s=$(k);if(s)act.observe(s)});
  }else{dock.classList.add('on')}

  /* ───────── Profondeur, route et fil du programme (liés au défilement) ───────── */
  var layers=[].slice.call(d.querySelectorAll('[data-scroll]'));
  var car=d.querySelector('[data-drive]'),tl=$('tl'),dots=tl?tl.querySelectorAll('.dot'):[],lastDot=dots[dots.length-1],moving=!reduced;
  var tick2=false;
  function frame(){
    tick2=false;
    var vh=innerHeight,y=scrollY;
    /* Filet : tout ce qui a été dépassé au défilement est forcément révélé. */
    for(var k=pend.length-1;k>=0;k--){if(pend[k].getBoundingClientRect().top<vh*.72)show(pend[k])}
    if(tl&&lastDot){
      var b=tl.getBoundingClientRect(),H=lastDot.getBoundingClientRect().top-b.top+7;
      tl.style.setProperty('--tlh',H+'px');tl.style.setProperty('--tl',Math.min(1,Math.max(0,(vh*.62-b.top)/H)).toFixed(3));
    }
    if(!moving)return;
    if(y<vh*1.6)layers.forEach(function(el){el.style.transform='translate3d(0,'+(y*parseFloat(el.dataset.scroll)).toFixed(1)+'px,0)'});
    if(car){var w=car.parentElement.getBoundingClientRect(),t=Math.min(1,Math.max(0,(vh-w.top)/(vh*.6))),e=1-Math.pow(1-t,3),x0=innerWidth-w.left+30;car.style.transform='translate3d('+(x0*(1-e)).toFixed(1)+'px,0,0)'}
  }
  function ask(){if(!tick2){tick2=true;requestAnimationFrame(frame)}}
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);frame();

  /* ───────── Compte à rebours : vers l’instant exact de la cérémonie civile ───────── */
  var cd=$('cd'),cells=cd.querySelectorAll('.n'),labs=cd.querySelectorAll('.l');
  var LAB=[['jour','jours'],['heure','heures'],['minute','minutes'],['seconde','secondes']];
  var iv=setInterval(count,1000);count();
  function count(){
    var s=Math.floor((T-Date.now())/1000);
    if(s<=0){cd.removeAttribute('role');cd.innerHTML='<p class="today">'+esc((C.countdown||{}).done||'C’est le grand jour !')+'</p>';clearInterval(iv);return}
    var v=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];
    cells.forEach(function(c,i){c.textContent=i?pad2(v[i]):v[i];labs[i].textContent=LAB[i][v[i]===1?0:1]});
  }

  /* ═════════ Réponse des invités ═════════ */
  var RS=C.rsvp||{},SB=RS.supabase||{},CT=C.contacts||{};
  /* Mode « link » : un bouton ouvre le formulaire en ligne (Google Forms…) dans un nouvel onglet.
     Seule une adresse https:// est acceptée ; sinon le site garde son fonctionnement habituel. */
  var formUrl=(function(u){u=String(u||'').trim();return /^https:\/\/[^\s"'<>\\]+$/i.test(u)?u:''})(RS.formUrl);
  var linkMode=RS.mode==='link'&&!!formUrl;
  var online=!linkMode&&RS.mode!=='whatsapp'&&!!(SB.url&&SB.anonKey);
  var f=$('f'),yo=$('yo'),st={code:'',inv:null,maxCo:(RS.companionsWithoutCode|0),allowed:null,requireCode:RS.requireCode!==false,deadline:null,busy:false,lastPayload:null};
  var STEPS=(C.programme&&C.programme.steps)||[];

  set('rsvp-title',RS.title||'Serez-vous des nôtres ?');set('rsvp-sub',RS.subtitle||'Merci de nous répondre');
  set('di-label',RS.dietaryLabel||'Allergies et restrictions alimentaires');set('di-hint',RS.dietaryHint||'');
  set('m-label',RS.messageLabel||'Un petit mot pour les mariés');
  set('submit',online?'Envoyer ma réponse':'Préparer ma réponse');
  if(!online&&!linkMode&&RS.provisionalNote){set('mode-note',RS.provisionalNote);$('mode-note').hidden=false}
  if(linkMode){
    f.hidden=true;
    var go=$('rsvp-go'),gn=$('rsvp-go-note'),gt=RS.formNote===undefined?'Le formulaire s’ouvre dans une nouvelle page.':String(RS.formNote||'');
    go.href=formUrl;go.textContent=RS.formButton||'Répondre à l’invitation';
    gn.textContent=gt;gn.hidden=!gt;
    $('rsvp-link').hidden=false;
  }

  /* Date limite (jamais inventée : seulement si elle est renseignée) */
  function deadlineInstant(){
    var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(st.deadline||RS.deadline||'');
    if(m)return zoned(+m[1],+m[2],+m[3],23,59,59,TZ);
    if(st.deadline){var t=Date.parse(st.deadline);if(!isNaN(t))return t}
    return null;
  }
  function applyDeadline(){
    var di=deadlineInstant(),box=$('rsvp-deadline');
    if(!di){box.hidden=true;return}
    var txt=(RS.deadlineText||'Merci de répondre avant le {date}.').replace('{date}',fmtDate(di));
    box.textContent=txt;box.hidden=false;
    if(Date.now()>di)closeForm();
  }
  function closeForm(){
    f.hidden=true;$('rsvp-link').hidden=true;$('sent').hidden=true;$('rsvp-deadline').hidden=true;
    var cl=$('closed');cl.textContent=RS.closedText||'Les réponses sont closes.';cl.hidden=false;
  }
  function fmtDate(t){try{return new Intl.DateTimeFormat('fr-FR',{timeZone:TZ,day:'numeric',month:'long',year:'numeric'}).format(new Date(t))}catch(e){return new Date(t).toLocaleDateString('fr-FR')}}
  applyDeadline();

  /* Célébrations proposées */
  function eventList(){
    var ids=st.allowed&&st.allowed.length?st.allowed:(RS.events||[]);
    return ids.map(function(id){
      var s=STEPS.filter(function(x){return x.event===id})[0]||{};
      return {id:id,label:s.title||id,detail:[s.when,s.place].filter(Boolean).join(' · '),when:s.when||''};
    });
  }
  function renderEvents(checked){
    $('events').innerHTML=eventList().map(function(e){
      var on=checked?checked.indexOf(e.id)>-1:true;
      return '<label class="opt"><input type="checkbox" name="ev" value="'+esc(e.id)+'"'+(on?' checked':'')+'><span>'+esc(e.label)+(e.detail?'<small>'+esc(e.detail.replace(/ /g,' '))+'</small>':'')+'</span></label>';
    }).join('');
  }
  function renderCompanions(vals){
    var n=st.maxCo|0,fs=$('fs-co'),box=$('co');
    vals=vals||[];
    if(!n){fs.hidden=true;box.innerHTML='';return}
    fs.hidden=false;
    set('co-legend',n>1?'Accompagnants invités':'Accompagnant(e) invité(e)');
    set('co-hint','Uniquement les personnes mentionnées sur votre invitation. Laissez vide si vous venez seul(e).');
    var h='';
    for(var i=0;i<n;i++)h+='<div class="co-row"><label class="t" for="co'+i+'">Prénom et nom'+(n>1?' — accompagnant '+(i+1):' de l’accompagnant(e)')+'</label><input id="co'+i+'" type="text" autocomplete="off" maxlength="120" value="'+esc(vals[i]||'')+'"></div>';
    box.innerHTML=h;
  }
  renderEvents();renderCompanions();

  /* Réponse oui / non : on masque ce qui ne concerne pas une absence */
  function syncAnswer(){
    var yes=(new FormData(f)).get('p')==='oui';
    yo.hidden=!yes;$('ph-box').hidden=!yes;
  }
  f.addEventListener('change',function(e){if(e.target&&e.target.name==='p')syncAnswer()});
  syncAnswer();
  ['fn','ln','em'].forEach(function(id){$(id).addEventListener('input',function(){$(id+'-err').hidden=true})});
  f.addEventListener('change',function(e){if(e.target&&e.target.name==='ev')$('ev-err').hidden=true});

  /* ── Mode en ligne (Supabase) : appels de fonctions sécurisées, sans clé secrète ── */
  /* Clé publique : toujours dans « apikey ». Ancienne clé « anon » (un JWT, commence par eyJ) : aussi en Authorization.
     Nouvelle clé « publishable » (sb_publishable_…) : surtout PAS en Authorization (ce n’est pas un JWT). */
  function apiHeaders(){
    var h={'apikey':SB.anonKey,'Content-Type':'application/json'};
    if(/^eyJ/.test(String(SB.anonKey)))h['Authorization']='Bearer '+SB.anonKey;
    return h;
  }
  function rpc(name,body){
    var ctl='AbortController' in window?new AbortController():null,to=setTimeout(function(){if(ctl)ctl.abort()},15000);
    return fetch(String(SB.url).replace(/\/+$/,'')+'/rest/v1/rpc/'+name,{
      method:'POST',headers:apiHeaders(),
      body:JSON.stringify(body||{}),signal:ctl?ctl.signal:undefined
    }).then(function(res){clearTimeout(to);return res.json().then(function(j){return {status:res.status,json:j}},function(){return {status:res.status,json:null}})},
      function(err){clearTimeout(to);throw err});
  }
  var ERR={
    code_required:'Merci de saisir le code figurant sur votre invitation.',
    code_invalid:'Ce code d’invitation n’est pas reconnu. Vérifiez-le ou contactez les mariés.',
    closed:'Les réponses sont closes.',
    too_many_companions:'Votre invitation ne prévoit pas autant d’accompagnants.',
    event_not_allowed:'Une des célébrations choisies n’est pas prévue pour votre invitation.',
    invalid:'Certaines informations sont incorrectes. Vérifiez le formulaire.',
    too_many:'Trop de tentatives successives. Patientez quelques minutes, puis réessayez.'
  };
  function normCode(v){return String(v||'').toUpperCase().replace(/[\s\-]+/g,'')}
  var codeBox=$('code-box'),codeIn=$('code');
  function showHello(txt){var h=$('hello');h.textContent=txt||'';h.hidden=!txt}
  function lookup(code){
    code=normCode(code);st.code='';st.inv=null;st.allowed=null;st.maxCo=RS.companionsWithoutCode|0;showHello('');$('code-err').hidden=true;
    if(!code){renderEvents();renderCompanions();return Promise.resolve(false)}
    return rpc('rsvp_lookup',{p_code:code}).then(function(res){
      var j=res.json;
      if(res.status===200&&j&&j.ok===true){
        st.code=code;st.inv=j;st.allowed=j.allowed_events&&j.allowed_events.length?j.allowed_events:null;st.maxCo=j.max_companions|0;
        var rp=j.response;
        renderEvents(rp&&rp.events);renderCompanions(rp&&rp.companions);
        showHello((j.label?'Invitation de « '+j.label+' ». ':'')+(rp?'Vous avez déjà répondu : vous pouvez modifier votre réponse ci-dessous.':''));
        if(rp){
          f.elements.p.value=rp.attending?'oui':'non';$('fn').value=rp.first_name||'';$('ln').value=rp.last_name||'';$('em').value=rp.email||'';$('ph').value=rp.phone||'';$('di').value=rp.dietary||'';$('m').value=rp.message||'';syncAnswer();
        }
        return true;
      }
      var e=$('code-err');e.textContent=(j&&ERR[j.error])||'Le code n’a pas pu être vérifié pour le moment. Réessayez dans un instant.';e.hidden=false;
      renderEvents();renderCompanions();return false;
    },function(){var e=$('code-err');e.textContent='Connexion impossible pour vérifier le code. Réessayez dans un instant.';e.hidden=false;return false});
  }
  if(online){
    var urlCode='';try{urlCode=new URLSearchParams(location.search).get('code')||''}catch(e){}
    rpc('rsvp_settings',{}).then(function(res){
      var j=res.json;
      if(res.status===200&&j&&j.ok===true){
        st.requireCode=!!j.require_code;
        if(j.deadline){st.deadline=j.deadline;applyDeadline()}
        if(j.open===false)closeForm();
        if(!j.require_code)st.maxCo=Math.max(st.maxCo,j.open_max_companions|0);
        codeBox.hidden=!(st.requireCode||urlCode);
        if(!st.inv)renderCompanions();
      }
    },function(){});
    codeBox.hidden=!(st.requireCode||urlCode);
    codeIn.addEventListener('change',function(){lookup(codeIn.value)});
    if(urlCode){codeIn.value=normCode(urlCode);lookup(urlCode)}
  }

  /* ── Lecture et vérification du formulaire ── */
  function collect(){
    var fd=new FormData(f),yes=fd.get('p')==='oui',co=[];
    if(yes)[].slice.call(d.querySelectorAll('#co input')).forEach(function(i){var v=i.value.trim();if(v)co.push(v)});
    return {
      attending:yes,first_name:String(fd.get('fn')||'').trim(),last_name:String(fd.get('ln')||'').trim(),email:String(fd.get('em')||'').trim(),
      phone:yes?String(fd.get('ph')||'').trim():'',events:yes?fd.getAll('ev'):[],companions:co,
      dietary:yes?String(fd.get('di')||'').trim():'',message:String(fd.get('m')||'').trim(),website:String(fd.get('website')||'')
    };
  }
  function validate(p){
    var ok=true,first=null;
    function bad(id){var e=$(id+'-err');if(e)e.hidden=false;ok=false;if(!first)first=$(id)}
    if(!p.first_name)bad('fn');
    if(!p.last_name)bad('ln');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email))bad('em');
    if(p.attending&&!p.events.length){$('ev-err').hidden=false;ok=false;if(!first)first=$('events')}
    if(online&&st.requireCode&&!st.code){var ce=$('code-err');ce.textContent=codeIn.value.trim()?ERR.code_invalid:ERR.code_required;ce.hidden=false;ok=false;first=codeIn}
    if(first&&first.focus)try{first.focus()}catch(e){}
    return ok;
  }
  function eventNames(ids){return ids.map(function(id){var e=eventList().filter(function(x){return x.id===id})[0];return e?e.label+(e.when?' ('+e.when+')':''):id})}

  /* ── Mode provisoire : message à envoyer par WhatsApp ── */
  function composeMessage(p){
    var L=['Bonjour,','voici ma réponse à votre invitation.','','Nom : '+p.first_name+' '+p.last_name,'E-mail : '+p.email];
    if(p.attending&&p.phone)L.push('Téléphone : '+p.phone);
    L.push(p.attending?'Réponse : avec une immense joie':'Réponse : à regret, je ne pourrai pas être là');
    if(p.attending){
      L.push('Présence : '+eventNames(p.events).join(', '));
      if(p.companions.length)L.push('Accompagnant(s) : '+p.companions.join(', '));
      if(p.dietary)L.push('Allergies et restrictions alimentaires : '+p.dietary);
    }
    if(p.message)L.push('',p.message);
    return L.join('\n');
  }
  function waLabel(w,n){return n>1?('WhatsApp'+(w.name?' · '+w.name:'')):'Envoyer par WhatsApp'}
  function actionsHtml(msg){
    var q=encodeURIComponent(msg),wa=(CT.whatsapp||[]).filter(function(w){return w&&w.number}),em=(CT.emails||[]).filter(Boolean),h='<div class="acts">';
    wa.forEach(function(w){h+='<a class="btn solid" target="_blank" rel="noopener" href="https://wa.me/'+esc(String(w.number).replace(/\D/g,''))+'?text='+q+'">'+esc(waLabel(w,wa.length))+'</a>'});
    h+='<button class="btn" type="button" id="copy">Copier le message</button>';
    if(em.length)h+='<a class="btn" href="mailto:'+esc(em.join(','))+'?subject='+encodeURIComponent('Réponse à l’invitation')+'&amp;body='+q+'">E-mail</a>';
    h+='</div>';
    if(wa.length>1)h+='<p class="hint">Chaque bouton ouvre une conversation distincte : appuyez sur « Envoyer » dans chacune (WhatsApp ne permet pas l’envoi automatique à plusieurs personnes).</p>';
    return h+'<p id="cp" role="status"></p>';
  }
  function wireCopy(){
    var b=$('copy');if(!b)return;
    b.addEventListener('click',function(){
      var ta=$('msg'),cp=$('cp');
      function sel(){ta.focus();ta.select();cp.textContent='Message sélectionné : appuyez longuement pour le copier.'}
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(ta.value).then(function(){cp.textContent='Message copié.'},sel);else sel();
    });
  }
  function pressSeal(){seal.classList.remove('press');void seal.offsetWidth;seal.classList.add('press')}
  function showProvisional(p){
    var msg=composeMessage(p),box=$('sent');
    box.innerHTML='<div class="status warn" role="status"><strong>Votre réponse n’est pas encore envoyée.</strong> Mode provisoire : envoyez le message ci-dessous aux mariés par WhatsApp, ou copiez-le.</div>'+
      '<label class="t intro-t" for="msg">Votre message</label><textarea id="msg" readonly rows="8"></textarea>'+actionsHtml(msg);
    var ta=$('msg');ta.value=msg;box.hidden=false;ta.style.height='auto';ta.style.height=(ta.scrollHeight+6)+'px';wireCopy();pressSeal();
    box.scrollIntoView({block:'center'});
  }

  /* ── Mode en ligne : enregistrement réel, succès affiché seulement s’il est confirmé ── */
  function showSaved(p,res){
    var box=$('sent');
    var rec=[];
    rec.push('<li><b>Réponse :</b> '+(p.attending?'avec une immense joie':'à regret, vous ne serez pas des nôtres')+'</li>');
    if(p.attending){
      rec.push('<li><b>Présence :</b> '+esc(eventNames(p.events).join(', '))+'</li>');
      if(p.companions.length)rec.push('<li><b>Accompagnant(s) :</b> '+esc(p.companions.join(', '))+'</li>');
      if(p.dietary)rec.push('<li><b>Allergies et restrictions :</b> '+esc(p.dietary)+'</li>');
    }
    box.innerHTML='<div class="status ok" role="status"><strong>Votre réponse a bien été enregistrée.</strong> Merci '+esc(p.first_name)+' !</div>'+
      '<ul class="recap">'+rec.join('')+'</ul><div class="acts"><button class="btn" type="button" id="edit">Modifier ma réponse</button></div>';
    f.hidden=true;box.hidden=false;pressSeal();
    $('edit').addEventListener('click',function(){box.hidden=true;f.hidden=false;f.scrollIntoView({block:'start'})});
    box.scrollIntoView({block:'center'});
  }
  function showFailed(p,msgTxt){
    var m=$('form-err');m.textContent=msgTxt;m.hidden=false;
    var box=$('sent'),wa=(CT.whatsapp||[]).filter(function(w){return w&&w.number});
    if(wa.length){
      var msg=composeMessage(p);
      box.innerHTML='<div class="status warn" role="status"><strong>Rien n’a été enregistré.</strong> Si le problème persiste, vous pouvez prévenir les mariés par message (solution de secours) :</div>'+
        '<label class="t intro-t" for="msg">Votre message</label><textarea id="msg" readonly rows="8"></textarea>'+actionsHtml(msg);
      var ta=$('msg');ta.value=msg;box.hidden=false;ta.style.height='auto';ta.style.height=(ta.scrollHeight+6)+'px';wireCopy();
    }
    m.scrollIntoView({block:'center'});
  }
  function submitOnline(p){
    st.busy=true;var b=$('submit');b.disabled=true;b.textContent='Envoi en cours…';$('form-err').hidden=true;$('sent').hidden=true;
    function done(){st.busy=false;b.disabled=false;b.textContent='Envoyer ma réponse'}
    rpc('rsvp_submit',{p_code:st.code||null,p_data:p}).then(function(res){
      done();var j=res.json;
      if(res.status===200&&j&&j.ok===true&&j.id){showSaved(p,j);return}
      showFailed(p,(j&&ERR[j.error])||'Votre réponse n’a pas pu être enregistrée. Rien n’a été envoyé : réessayez dans un instant.');
    },function(){
      done();showFailed(p,'Votre réponse n’a pas pu être enregistrée (connexion impossible). Rien n’a été envoyé : vérifiez votre connexion et réessayez.');
    });
  }

  f.addEventListener('submit',function(e){
    e.preventDefault();if(st.busy)return;
    var p=collect();
    if(!validate(p))return;
    if(online){
      if(codeIn.value&&normCode(codeIn.value)!==st.code){lookup(codeIn.value).then(function(ok){if(ok)submitOnline(collect())});return}
      submitOnline(p);
    }else showProvisional(p);
  });

  /* Tout s’est bien passé : on le signale au filet de sécurité de la page. */
  window.__ok=true;
})();
