function toggleTheme(light=!document.documentElement.classList.contains('light')){
 document.documentElement.classList.toggle('light',light);
 const el=document.querySelector('#theme');
 el.title=light?'Switch to dark mode':'Switch to light mode';el.setAttribute('aria-label',el.title);
 el.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none">'+(light?'<path d="M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>')+'</svg>';
 try{localStorage.setItem('teloTheme',light?'light':'dark')}catch{}
}
let mode=location.hash.slice(1);try{mode=mode||localStorage.getItem('teloTheme')}catch{}
toggleTheme(mode==='light')
