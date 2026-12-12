/* Filet de sécurité : si le script principal échoue, tout reste visible. */
(function(){var r=document.documentElement;r.lang='fr';
var m=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!m&&'IntersectionObserver' in window)r.classList.add('anim');
if(!(location.hash&&location.hash.length>1))r.classList.add('has-intro','intro-lock');
setTimeout(function(){if(!window.__ok){r.classList.remove('anim','has-intro','intro-lock');r.classList.add('intro-done','go')}},4500);
})();
