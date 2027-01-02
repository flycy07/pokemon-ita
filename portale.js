'use strict';
{for(const f of ['schede.html','schede2.html']){const x=new XMLHttpRequest();x.open('GET',f,false);x.send();document.getElementById('sheets').insertAdjacentHTML('beforeend',x.responseText);}}
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const app=$('#app'),modal=$('#scheda'),portal=location.origin+location.pathname;
const games=[
 ['boundless','Boundless Black 2','NDS','1.1.1','Unima','Pokémon Nero 2 in inglese','Scegli tra Standard e Definitive e torna a esplorare Unima.','nd','218 69% 46%'],
 ['quetzal','Pokémon Quetzal','GBA','7B22-J5','Hoenn','Pokémon Smeraldo in inglese','Riparti da Hoenn con la patch italiana per Game Boy Advance.','gb','164 73% 32%'],
 ['heartfelt','Heartfelt Gold','NDS','1.0.15','Johto','Pokémon HeartGold in inglese','Torna a Johto con la patch italiana per Pokémon HeartGold.','nd','36 94% 52%'],
 ['platinum','Platinum Reforged','NDS','0.8.2 beta','Sinnoh','Pokémon Platino in inglese, versione 1.1','Una nuova avventura a Sinnoh con la traduzione italiana inclusa nella patch.','nd','268 47% 47%'],
 ['anil','Pokémon Añil','APP','ITA','Kanto','Windows e Android','Esplora Kanto su PC o Android con l’italiano già incluso.','app','354 75% 51%'],
 ['sinjoh','Sinjoh Chronicles','APP','Windows · Beta 0.5.0','Sinjoh','Windows, macOS e Android','Le Cronache di Sinjoh in italiano, per computer e Android.','app','189 66% 40%'],
 ['wishes','Wishes of Tomorrow','GBA','1.3.1 · ITA beta 0.9','Wishes','Pokémon Smeraldo in inglese','Una sola patch per il gioco e la traduzione italiana.','gb','237 29% 26%'],
 ['pokemonz','Pokémon Z','APP','Patch ITA 1.0','Kalos','Windows · gioco base in spagnolo v2.19','Il fangame per PC di EricLostie con la traduzione italiana di itsDEEZ.','app','24 82% 52%'],
 ['kanto5g','Pokémon Kanto 5G','WEB','1.0.0','Kanto','Web, computer e dispositivi mobili','Riscopri Kanto in italiano. Gioca dal browser o scarica la versione per il tuo dispositivo.','app','16 91% 52%'],
 ['ghostgrey','Pokémon Ghost Grey','GBA','ITA','Kanto','Gioco per Game Boy Advance','La ROM hack per Game Boy Advance, pronta da scaricare e giocare.','app','12 0% 14%']
].map(([id,name,short,ver,region,base,desc,kind,color],i)=>({id,name,short,ver,region,base,desc,kind,color,i,patch:kind!=='app',label:({NDS:'Nintendo DS',GBA:'Game Boy Advance',APP:'Download diretto',WEB:'Web e app'})[short]}));
const symbols={
 link:'<path d="M8 11 5.2 13.8a3.65 3.65 0 0 0 5.2 5.2l3.1-3.1M16 13l2.8-2.8a3.65 3.65 0 0 0-5.2-5.2l-3.1 3.1M9 15l6-6"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 heart:'<path d="M5 4h5v2h4V4h5v2h2v2h1v5h-2v2h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4v-2H2V8h1V6h2z" stroke-width="2" stroke-linejoin="miter" shape-rendering="crispEdges"/>',
 book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14Z"/>',
 search:'<circle cx="10.6" cy="10.6" r="7.5"/><path d="m16.1 16.1 5 5"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
 arrow:'<path d="m6 18 12-12M6 6h12v12"/>',
 go:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
 left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 play:'<path fill="currentColor" d="m6 4 14 8-14 8Z"/>',
 sparkle:'<path d="m10 4 2.6 6.4L19 13l-6.4 2.6L10 22l-2.6-6.4L1 13l6.4-2.6L10 4ZM19 2v6m-3-3h6"/>',
 globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
 help:'<circle cx="12" cy="12" r="9.7"/><path d="M9 9a3 3 0 1 1 5 2.4c-1.6 1-2 1.4-2 2.8m0 3h.01"/>',
 ds:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 12h16M8 16h1m6 0h1"/>',
 pad:'<path d="M7 6h10q3 0 4 5l1 6c.4 3-3 3-4.5 1L15 15H9l-2.5 3c-1.5 2-4.9 2-4.5-1l1-6q1-5 4-5Z"/><path d="M6 11h4m-2-2v4m7-1 .01 0M18 10h.01"/>',
 tools:'<path d="M4 21l-1-2 8-8a6 6 0 0 1 7-8l-4 4 3 3 4-4a6 6 0 0 1-8 7l-8 8Z"/>',
 disk:'<path d="M3 3h14l4 4v14H3ZM7 3v7h9V3M7 21v-7h10v7"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 moon:'<path d="M20.8 14.8A9.2 9.2 0 0 1 9.2 3.2a9.2 9.2 0 1 0 11.6 11.6Z"/>'
};
const ico=name=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]}</svg>`;
const logo=g=>`<span class="logo ${g.id}" role="img" aria-label="${g.name}"></span>`;
const banner=g=>`<span aria-hidden="true" class="view ${g.id}"><span class="world"></span>${logo(g)}</span>`;
const brand=`<a href="#inizio" class="brand" aria-label="flycy, inizio"><i class="brand-ball" aria-hidden="true"></i><span>fly<b>cy</b></span></a>`;
const flag='<span class="flag"><i></i> ITA</span>';
const help=`<button data-help aria-label="Guida per iniziare" aria-haspopup="dialog">${ico('book')}<span>Guida</span></button>`;
const modalClose=`<div class="close-holder"><button class="dismiss" data-close aria-label="Chiudi">${ico('close')}</button></div>`;
let likes=new Set(),filter='all',query='';
try{likes=new Set(JSON.parse(localStorage.getItem('fari-galleria-fav')||'[]'))}catch{}
const like=g=>`<button class="like" data-like="${g.id}" aria-pressed="${likes.has(g.id)}" aria-label="Preferiti, ${bname(g)}">${ico('heart')}</button>`;
const fav=`<button data-fav aria-label="Preferiti" aria-haspopup="dialog">${ico('heart')}<span>Preferiti</span><em>${likes.size||''}</em></button>`;
const find=`<label class="find">${ico('search')}<input type="search" aria-label="Cerca un gioco" placeholder="Cerca un gioco…" enterkeyhint="search" maxlength="60" autocomplete="off"></label>`;
const title=name=>`<h2 id="titolo">${name}</h2>`;
function pop(html){
 modal.innerHTML=modalClose+html;
 modal.querySelector('.close-holder').prepend(modal.querySelector('h2'));
 if(!modal.open)modal.showModal();
 modal.scrollTop=0; modal.querySelector('[data-close]').focus({preventScroll:true});
}
function explain(){
 pop(`<div class="paper help">${title('Come si gioca?')}<p>Apri la copertina del gioco che ti interessa. Ogni scheda ti spiega quali file servono e come iniziare.</p>
 <h3>${ico('tools')} Patch italiana</h3><p>Una patch modifica una copia del gioco di partenza. Controlla la lingua e la versione indicate nella scheda. Se hai un file ZIP, estrailo prima. Premi <b>Scegli file .nds</b> o <b>Scegli file .gba</b>. La patch si applica automaticamente sul dispositivo. Quando è pronta, scarica la copia in italiano.</p>
 <h3>${ico('download')} Download diretto</h3><p>Scegli la versione per il tuo dispositivo. Per <b>Pokémon Añil</b> basta il pacchetto del gioco. Per <b>Cronache di Sinjoh</b> prepara anche i due file indicati nella guida.</p>
 <h3>${ico('windows')} Gioco per PC</h3><p>Per <b>Pokémon Z</b> scarica il gioco in spagnolo v2.19 e applica la patch italiana seguendo la guida nella scheda.</p>
 <h3>${ico('globe')} Gioco nel browser</h3><p>Per Kanto 5G prepara i tre file .nds indicati nella guida e premi <b>Gioca nel browser</b>. Salva prima di chiudere la scheda.</p>
 <h3>${ico('dl')} File .gba</h3><p>Per <b>Pokémon Ghost Grey</b> scarica il file .gba dal pulsante nella scheda e aprilo con un emulatore per Game Boy Advance.</p>
 <button class="outline" data-faq>Domande frequenti ${ico('go')}</button></div>`);
}

const action=g=>g.patch?'Patch italiana':g.id==='kanto5g'?'Web e download':'Download diretto';
const drawer=`<button data-lookup aria-label="Cerca un gioco" aria-haspopup="dialog">${ico('search')}</button>`;
const hue=`<button data-theme aria-label="Tema scuro" aria-pressed="false" title="Tema scuro">
<svg class="sun" viewBox="0 0 18 18" aria-hidden="true" fill="currentColor"><path d="M8 0h2v3H8zM8 15h2v3H8zM0 8h3v2H0zM15 8h3v2h-3zM2 2h2v1h1v2H3V4H2zm12 0h2v2h-1v1h-2V3h1zM3 13h2v2H4v1H2v-2h1zm10 0h2v1h1v2h-2v-1h-1zM7 5h4v1h1v1h1v4h-1v1h-1v1H7v-1H6v-1H5V7h1V6h1z"/></svg>
<svg class="moon" viewBox="0 0 18 18" aria-hidden="true" fill="currentColor"><path d="M7 1h2v2H7v4h1v2h2v1h3v1h3v2h-1v1h-1v1h-2v1H6v-1H4v-1H3v-2H2V6h1V4h2V2h2zM13 1h1v2h2v1h-2v2h-1V4h-2V3h2z"/></svg></button>`;
const nav=`<button class="skip" data-skip>Vai al contenuto</button><header><div class="wrap">${brand}<nav aria-label="Menu principale"><button data-main aria-current="page">${ico("pad")}<span>Giochi</span></button>${fav}${help}</nav>
<div class="extra"><div class="q">${find}<kbd>/</kbd></div>${drawer}${hue}</div></div></header>`;
const bottom=`<footer><div class="town">${document.querySelector('#percorso').innerHTML}</div>
<div class="foot wrap"><span>${flag}<span>flycy · Pokémon in italiano</span></span><button data-faq>Domande frequenti e crediti ${ico('right')}</button></div></footer>`;
const tabs=`<div class="types" role="group" aria-label="Tipo di gioco">${['Tutti','Patch','Download'].map((n,j)=>`<button data-type="${j}" aria-pressed="${!j}">${n}</button>`).join('')}</div>`;
const empty=`<div class="nothing" role="status" hidden><p>Nessun gioco trovato.</p><button class="outline" data-reset>Mostra tutti</button></div>`;
const norm=str=>str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const aliases={
  boundless:'black 2 bb2 standard definitive',
  quetzal:'emerald smeraldo usa',
  heartfelt:'heart gold oro',
  platinum:'platinum usa platino 1.1',
  anil:'pc apk',
  sinjoh:'cronache di sinjoh pc mac apk',
  wishes:'emerald smeraldo usa',
  pokemonz:'z windows pc itsdeez ericlostie spagnolo',
  kanto5g:'k5 windows mac macos linux ios iphone ipad android apk browser',
  ghostgrey:'gba rom hack ghost grey'
};
const words=s=>norm(s).replace(/[^a-z0-9]+/g,' ').trim();
const termsByGame=games.map(g=>words([g.name,g.label,g.base,g.region,g.short,g.ver,action(g),aliases[g.id]].join(' ')));
const matches=(g,s)=>{
  const terms=termsByGame[g.i];
  const q=words(s).replace(/^pokemon(?: |$)/,'');
  return q.split(' ').every(word=>terms.includes(word))||terms.replaceAll(' ','').includes(q.replaceAll(' ',''));
};
let savedPage=null;
async function copyGame(b){
 const url=portal+'#'+b.dataset.copy;
 let done=false;
 try{await navigator.clipboard.writeText(url);done=true}catch{
 const present=b.closest('.record').querySelector('.copy-manual');if(present){present.select();return}
 const area=document.createElement('input');area.readOnly=true;
 area.setAttribute('aria-label','Link alla scheda sul portale');area.value=url;
 b.closest('.gamebar').after(area);area.className='copy-manual';area.select();
 try{done=document.execCommand('copy')}catch{}
 if(done){area.remove();b.focus()}else{b.textContent='Link selezionato';area.scrollIntoView({block:'nearest'});return}
 }
 b.innerHTML=ico('check')+'Link copiato';
 clearTimeout(b.resetText);b.resetText=setTimeout(()=>{b.innerHTML=ico('link')+'Copia link'},2100)
}
function drawFavorites(){
 for(const b of $$('[data-like]')){const on=likes.has(b.dataset.like);b.setAttribute('aria-pressed',String(on));b.title=on?'Rimuovi dai preferiti':'Aggiungi ai preferiti'}
 $('[data-fav] em').textContent=likes.size||'';
}
function lookup(stars=false,q=''){
 savedPage={stars,q};
 pop(`<div class="paper help">${title(stars?'I tuoi preferiti':'Cerca un gioco')}${find}<span class="sr" role="status" id="matches-total"></span><div class="searchResults" id="matches"></div></div>`);
 const input=$('dialog input');input.setAttribute('aria-controls','matches');input.value=q;
 input.addEventListener('input',()=>{savedPage.q=input.value;results()});
 input.focus({preventScroll:true});results()
}
function results(){
 const arr=games.filter(g=>(!savedPage.stars||likes.has(g.id))&&matches(g,savedPage.q));
 $('#matches-total').textContent=arr.length?(arr.length===1?'Un risultato':arr.length+' risultati'):(savedPage.stars&&!likes.size?'Nessun preferito.':'Nessun gioco trovato.');
 $('.searchResults').innerHTML=arr.map(g=>`<div class="res"><button data-open="${g.i}">${banner(g)}<span>${bname(g)}<small>${action(g)}</small></span></button>${like(g)}</div>`).join('')||`<p>${savedPage.stars&&!likes.size?'Usa il cuore nella scheda di un gioco per aggiungerlo ai preferiti.':'Nessun gioco trovato.'}</p>`;
 drawFavorites()
}
const meta=g=>g.patch?g.label+' · Patch italiana':g.id==='kanto5g'?'Web, computer e dispositivi mobili':g.id==='ghostgrey'?'Game Boy Advance · Download diretto':g.i===5?'Windows, macOS e Android':'Windows e Android';
const bname=g=>g.id==='sinjoh'?'Cronache di Sinjoh':g.name;
const card=g=>`<article data-entry="${g.i}"><button data-open="${g.i}" class="tile">
${banner(g)}<span class="caption"><strong>${bname(g)}</strong><small>${meta(g).replace('Game Boy Advance','<span class="gb">Game Boy Advance</span><span class="gba">GBA</span>').replace('Nintendo DS','<span class="longName">Nintendo DS</span><span class="shortName">NDS</span>').replace('Windows, macOS e Android','<span class="longName">Windows, macOS e Android</span><span class="shortName">PC, Mac e Android</span>').replace('Web, computer e dispositivi mobili','<span class="longName">Web, computer e dispositivi mobili</span><span class="shortName">Web e app</span>')}</small></span></button>${like(g)}</article>`;
function gallery(){
 app.insertAdjacentHTML('afterbegin',`${nav}<main id="catalog" class="wrap">
 <div class="tools"><h1 class="hero" tabindex="-1">Pokémon in italiano<i aria-hidden="true"></i></h1>${tabs}</div>
<p class="hint"><span>Per le patch serve il gioco base.</span> <button data-start aria-haspopup="dialog">Come funziona?</button></p>
 <div class="library">${games.map(card).join('')}</div><span class="sr" role="status" id="total"></span>${empty}</main>`);
 app.insertAdjacentHTML('beforeend',`${bottom}`);
}
function updateHint(){
 $('.hint span').textContent=filter==='patch'?'Scegli un gioco e prepara il file .nds o .gba.':
    filter==='app'?'Scegli un gioco e controlla i requisiti.':'Per le patch serve il gioco base.';
}
function refine(){
 const list=games.filter(g=>matches(g,query)&&(filter==='all'||(filter==='patch')===g.patch));
 $$('[data-entry]').forEach(el=>{el.hidden=!list.includes(games[+el.dataset.entry])});
 $$('[data-type]').forEach(el=>el.setAttribute('aria-pressed',String(['all','patch','app'][el.dataset.type]===filter)));
 $('.nothing').hidden=list.length>0;$('#total').textContent=list.length?(list.length===1?'Un gioco':list.length+' giochi'):'';
}
function restore(){
 query='';filter='all';
 $('.q input').value='';updateHint();refine()
}

let current=null, previousButton=null, previousScroll=0, fromList=null;
const panel=g=>document.getElementById(g.id);
function record(g){
 const category=g.patch?g.label+' · Patch italiana':g.id==='kanto5g'?'Web e app':g.id==='ghostgrey'?'Game Boy Advance · Download diretto':'Download diretto';
 return `<div class="gamebar">
   <button class="return" data-back>${ico('back')}<span>Torna alla galleria</span></button>
   <div class="share"><button data-copy="${g.id}" aria-live="polite">${ico('link')}Copia link</button>${like(g)}</div>
  </div>
  <div class="gameHeading">
   ${banner(g)}
   <div><h1 id="tit-${g.id}" tabindex="-1">${bname(g)}</h1>
   <p class="meta">${category}<span>${panel(g).dataset.version}</span></p></div>
   <button data-jump class="jump">${ico('book')}Vai alla guida</button>
  </div>`
}
function setupRecords(){
 for(const g of games){
  const root=panel(g),action=root.querySelector('.action');
  root.insertAdjacentHTML('afterbegin',record(g));
  const sectionName=g.patch?'Applica la patch':'Scarica il gioco';
  const heading=document.createElement('h2');
  heading.innerHTML=(g.patch?ico('tools'):ico('download'))+sectionName;
  action.prepend(heading);
  const field=action.querySelector('fieldset');
  if(field){
   const lg=field.querySelector('legend');
   lg.classList.add('sr');
   heading.innerHTML=ico(g.i===2?'ds':'tools')+(g.i===2?'Scegli l’inquadratura':lg.textContent);
   if(g.i===2)heading.insertAdjacentHTML('afterend','<p class="camera-note">La scelta vale se parti da HeartGold USA.</p>');
   action.querySelector('.edition-note').setAttribute('aria-live','polite');
  }
  const guide=root.querySelector('.guide');
  for(const [index,li] of Array.from(guide.querySelectorAll('.steps>li')).entries()){
    li.insertAdjacentHTML('afterbegin','<span aria-hidden="true" class="step-number">'+(index+1)+'</span>');
  }
  guide.tabIndex=-1;
  for(const a of guide.querySelectorAll('p a')){
   const after=a.nextSibling;if(!after||after.nodeType!==3||!/^\./.test(after.textContent))continue;
   if(a.textContent.length<20){const container=document.createElement('span');container.className='linked-punctuation';a.replaceWith(container);container.append(a,'.');after.textContent=after.textContent.slice(1)}
  }
  action.tabIndex=-1;
  guide.insertAdjacentHTML('beforeend',`<button class="back-actions" data-actions>${ico('back')}Torna ${g.patch?'alla patch':'ai download'}</button>`);
 }
 $$('.picker').forEach(setupPicker);
}
function jump(el){
 if(el.matches('details'))el.open=true;
 const focus=el.matches('details')?el.querySelector('summary'):el;
 focus.focus({preventScroll:true});
 el.scrollIntoView({block:'start',behavior:'instant'})
}
function show(g,anchor,focus=true){
 if(modal.open)modal.close();
 current=g||null;
 document.body.classList.toggle('inside',!!g);
 $('#catalog').hidden=!!g;
 $('#sheets').hidden=!g;
 games.forEach(game=>panel(game).hidden=game!==g);
 document.title=g?bname(g)+' · flycy':'Pokémon in italiano · flycy';
 const btn=$('[data-help]');
 btn.setAttribute('aria-label',g?'Guida di '+bname(g):'Guida per iniziare');
 if(g)btn.removeAttribute('aria-haspopup');else btn.setAttribute('aria-haspopup','dialog');
 $('[data-main]').setAttribute('aria-current',g?'false':'page');
 if(g){
  const ret=panel(g).querySelector('.return span');
  ret.textContent=fromList?(fromList.stars?'Torna ai preferiti':'Torna ai risultati'):'Torna alla galleria';
  const dest=anchor&&document.getElementById(anchor);
  if(dest&&dest!==panel(g)&&panel(g).contains(dest)){jump(dest);return}
  if(focus)panel(g).querySelector('h1').focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'})
 }else{
  if(focus){
      const target=previousButton?.getClientRects().length?previousButton:$('.hero');
      target.focus({preventScroll:true});
    }
  window.scrollTo({top:previousScroll,behavior:'instant'});
 }
}
function goTo(g,anchor,origin){
 if(!current){previousScroll=window.scrollY;previousButton=origin?.closest('.tile')||$('.tile[data-open="'+g.i+'"]')}
 fromList=modal.open&&$('.searchResults')?{...savedPage}:null;
 const id=anchor||g.id;
 if(location.hash!=='#'+id)history.pushState({record:g.id},'','#'+id);
 show(g,id);
}
function byAnchor(id){
 const node=document.getElementById(id);
 return games.find(g=>node?.closest('.record')===panel(g))
}
function backToGallery(openList=false){
 const list=fromList;
 fromList=null;
 if(current){
  history.replaceState({gallery:true},'','#giochi');
  show(null);
 }
 if(openList&&list)lookup(list.stars,list.q);
}
function restoreLocation(event){
 fromList=null;
 const id=location.hash.slice(1);
 const g=byAnchor(id);
 show(g,id,!!event);
 if(id==='guida')explain();
 if(id==='aiuto'||id==='crediti'){faq();if(id==='crediti')$('#crediti').open=true}
}
function faq(){pop(`<div class="paper help">${title('Domande frequenti')}${$('#faq-content').innerHTML}</div>`)}
function route(b){
 const d=b.dataset;
 if(!modal.open)savedPage=null;
 if('close' in d)modal.close();
 if('skip' in d)jump(current?panel(current).querySelector('h1'):$('.hero'));
 if('start' in d)explain();
 if('open' in d)goTo(games[+d.open],null,b);
 if('jump' in d||'help' in d){if(current)jump(panel(current).querySelector('.guide'));else explain()}
 if('actions' in d&&current)jump(panel(current).querySelector('.action'));
 if('back' in d)backToGallery(true);
 if('faq' in d)faq();
 if('like' in d){
  likes.has(d.like)?likes.delete(d.like):likes.add(d.like);
  try{localStorage.setItem('fari-galleria-fav',JSON.stringify([...likes]))}catch{}
  drawFavorites();
  if($('.searchResults')&&savedPage.stars){results();$('dialog input').focus({preventScroll:true})}
 }
 if('fav' in d)lookup(true);
 if('lookup' in d)lookup();

 if('copy' in d)copyGame(b);
 if('main' in d||'reset' in d){backToGallery();restore();window.scrollTo(0,0);$('.hero').focus({preventScroll:true})}
 if('type' in d){filter=['all','patch','app'][d.type];updateHint();refine()}
}
gallery();setupRecords();drawFavorites();
if('scrollRestoration' in history)history.scrollRestoration='manual';
restoreLocation();
window.addEventListener('popstate',restoreLocation);

$('.q input')?.addEventListener('input',e=>{query=e.target.value;refine()});
$('.brand').addEventListener('click',e=>{e.preventDefault();backToGallery();restore();window.scrollTo(0,0)});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
  const id=a.hash.substring(1),g=byAnchor(id);
  if(g){e.preventDefault();if(current===g&&!modal.open){jump(document.getElementById(id))}else goTo(g,id,a);return}
 }
 const hit=e.target.closest('button');
 if(hit)route(hit);
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
});
modal.addEventListener('close',()=>{if(!modal.open){savedPage=null;modal.replaceChildren()}});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
  if(e.target.matches('input[type="search"]')&&e.key==='Enter'){
    const targets=document.querySelectorAll(modal.open?'.searchResults [data-open]':'[data-entry]:not([hidden]) .tile');
    if(targets.length===1){e.preventDefault();targets[0].click()}
    return;
  }
  if(modal.open||e.target.matches('input,select,textarea'))return;
 if(e.key==='?')route($('[data-help]'));
 if(e.key==='Escape'&&current)backToGallery(true);
 if(e.key==='/'){e.preventDefault();if($('.q')?.clientWidth) $('.q input').focus();else lookup()}
});

// Applicazione locale delle patch
function setupPicker(picker) {
  const parent=picker.closest('.action');
  const get=selector=>picker.querySelector(selector);
  const input=get('input[type=file]'), drop=get('.drop'), initial=get('.initial'), feedback=get('.feedback');
  const status=get('.status'), progress=get('progress'), save=get('.result'), reset=get('.reset');
  const options=parent.querySelectorAll('input[type=radio]');
  const choose=get('.choose'), percent=get('.percent');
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
    percent.textContent='';
    if(ok && document.activeElement===reset)save.focus();
  }
  function start(file) {
    if (!file || job) return;
    const hadFocus=initial.contains(document.activeElement)||feedback.contains(document.activeElement);
    clear();
    initial.hidden=true;
    feedback.hidden=false;
    progress.hidden=false;
    reset.textContent='Annulla';
    status.textContent='Controllo del file…';
    percent.textContent='';
    if(hadFocus)reset.focus();
    options.forEach(i=>i.disabled=true);
    try {
      if (!window.isSecureContext || !window.Worker || !window.crypto?.subtle) throw Error();
      const worker=new Worker('worker.js?v=bb2111');
      job=worker;
      worker.onerror=()=>{if (job===worker) finish(false,'Elaborazione interrotta. Libera memoria o usa un browser aggiornato su PC.');};
      worker.onmessage=({data})=>{
        if (job!==worker) return;
        if (data.type==='progress') {
          progress.value=data.percent;
          if(status.textContent!==data.message)status.textContent=data.message;
          percent.textContent=data.percent+'%';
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
      'La mod di FariVII aggiunge Radiant Shiny, Cura Autonoma con SELECT, incontri visibili, sfondi 3D e strumenti lasciati dai Pokémon selvatici sconfitti.' :
      'La versione originale di Boundless Black 2 v1.1.1 tradotta in italiano.';
  });
  choose.addEventListener('click',()=>input.click());
  input.addEventListener('change',()=>start(input.files[0]));
  reset.addEventListener('click',()=>{clear();choose.focus({preventScroll:true});});
  drop.addEventListener('dragover',event=>{event.preventDefault();if(!job)drop.classList.add('over');});
  drop.addEventListener('dragleave',()=>drop.classList.remove('over'));
  drop.addEventListener('drop',event=>{
    event.preventDefault();
    drop.classList.remove('over');
    start(event.dataTransfer.files[0]);
  });
}
for (const type of ['dragover','drop']) document.addEventListener(type,event=>{
  if (event.dataTransfer.types.includes('Files')) event.preventDefault();
});
