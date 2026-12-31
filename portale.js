'use strict';
const cards = [...document.querySelectorAll('.game')];
const panels = [...document.querySelectorAll('.panel')];
const guideNav = document.querySelector('.guide-nav');
function chooseGame(id,scroll=false) {
  const panel = panels.find(p=>p.id===id);
  if (!panel) return;
  panels.forEach(p=>p.hidden=p!==panel);
  cards.forEach(a=>a.dataset.for===id ? a.setAttribute('aria-current','true') : a.removeAttribute('aria-current'));
  guideNav.href='#guida-'+id;
  if (scroll) {
    const list=document.querySelector('.games');
    const target=window.innerHeight>list.offsetHeight+510 ? list : panel;
    target.scrollIntoView({block:'start'});
  }
}
function readHash() {
  const id=location.hash.slice(1).replace(/^guida-/,'');
  if (panels.some(p=>p.id===id)) {
    chooseGame(id);
    const target=document.getElementById(location.hash.slice(1));
    requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
  }
}
chooseGame('boundless');
readHash();
window.addEventListener('hashchange',readHash);
cards.forEach(card=>card.addEventListener('click',event=>{
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const id=card.dataset.for;
  if (location.hash!=='#'+id) history.pushState(null,'','#'+id);
  chooseGame(id,true);
}));

for (const panel of panels) {
  const copy=panel.querySelector('.copy');
  let timer;
  copy.addEventListener('click',async()=>{
    const url=new URL('#'+panel.id,location.href).href;
    try {
      await navigator.clipboard.writeText(url);
      const text=copy.querySelector('span'),path=copy.querySelector('use');
      text.textContent='Copiato!';
      path.setAttribute('href','#tick');
      clearTimeout(timer);
      timer=setTimeout(()=>{ text.textContent='Copia link'; path.setAttribute('href','#link'); },2000);
    } catch { window.prompt('Copia il link di questa sezione',url); }
  });
}

function setupPicker(picker) {
  const parent=picker.closest('.action');
  const get=selector=>picker.querySelector(selector);
  const input=get('input[type=file]'), drop=get('.drop'), initial=get('.initial'), feedback=get('.feedback');
  const status=get('.status'), progress=get('progress'), save=get('.result'), reset=get('.reset');
  const options=parent.querySelectorAll('input[type=radio]');
  const edition=()=>parent.querySelector('input:checked')?.value || picker.dataset.game;
  let job=null, url=null;
  function clear() {
    job?.terminate();
    job=null;
    if (url) URL.revokeObjectURL(url);
    url=null;
    save.removeAttribute('href');
    input.value='';
    options.forEach(i=>i.disabled=false);
    initial.hidden=false;
    feedback.hidden=true;
    drop.classList.remove('error','over');
    status.textContent='';
    progress.value=0;
    progress.hidden=save.hidden=true;
  }
  function finish(ok,message) {
    job?.terminate();
    job=null;
    options.forEach(i=>i.disabled=false);
    progress.hidden=true;
    status.textContent=message;
    reset.textContent=ok?'Scegli un altro file':'Riprova';
    drop.classList.toggle('error',!ok);
  }
  function start(file) {
    if (!file || job) return;
    clear();
    initial.hidden=true;
    feedback.hidden=false;
    progress.hidden=false;
    reset.textContent='Annulla';
    status.textContent='Controllo del file…';
    options.forEach(i=>i.disabled=true);
    try {
      if (!window.isSecureContext || !window.Worker || !window.crypto?.subtle) throw Error();
      const worker=new Worker('worker.js?v=wishes09');
      job=worker;
      worker.onerror=()=>{if (job===worker) finish(false,'Elaborazione interrotta. Libera memoria o usa un browser aggiornato su PC.');};
      worker.onmessage=({data})=>{
        if (job!==worker) return;
        if (data.type==='progress') {
          progress.value=data.percent;
          status.textContent=data.message+' · '+data.percent+'%';
        } else if (data.type==='error') finish(false,data.message);
        else if (data.type==='done') {
          url=URL.createObjectURL(data.blob);
          save.href=url;
          save.download=data.name;
          save.hidden=false;
          finish(true,'File pronto e verificato · CRC32 '+data.code);
        }
      };
      worker.postMessage({file,edition:edition()});
    } catch {finish(false,'Per applicare la patch, apri il sito HTTPS in un browser aggiornato o segui la procedura manuale.');}
  }
  for(const opt of options) opt.addEventListener('change',()=>{
    clear();
    if (picker.dataset.game==='heartfelt') {
      parent.querySelector('.edition-note').textContent=edition()==='heartZoom' ?
        'Inquadratura ravvicinata, adatta a Nintendo DS e agli emulatori a risoluzione nativa.' :
        'Inquadratura standard, consigliata su PC se aumenti la risoluzione interna dell’emulatore.';
      return;
    }
    parent.querySelector('.edition-note').textContent=edition()==='definitive' ?
      'La mod di FariVII con incontri visibili sulla mappa e sfondi 3D. Aggiornata il 29 dicembre 2026 · CRC32 finale 611A576A.' :
      'La versione originale di Boundless Black 2 v1.1.0 tradotta in italiano.';
  });
  get('.choose').addEventListener('click',()=>input.click());
  input.addEventListener('change',()=>start(input.files[0]));
  reset.addEventListener('click',()=>{clear();get('.choose').focus({preventScroll:true});});
  drop.addEventListener('dragover',event=>{event.preventDefault();if(!job)drop.classList.add('over');});
  drop.addEventListener('dragleave',()=>drop.classList.remove('over'));
  drop.addEventListener('drop',event=>{
    event.preventDefault();
    drop.classList.remove('over');
    start(event.dataTransfer.files[0]);
  });
}
document.querySelectorAll('.picker').forEach(setupPicker);
for (const type of ['dragover','drop']) document.addEventListener(type,event=>{
  if (event.dataTransfer.types.includes('Files')) event.preventDefault();
});
