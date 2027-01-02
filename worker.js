'use strict';
importScripts('delta.js?v=5');

const heartURL='https://raw.githubusercontent.com/Trinsic64/Heartfelt-Gold/606810da71f77a87baa09c00365c39b35f1a0afe/xDelta/Heartfelt-Gold-v1.0.15-Patch';
const heartBaseSHA='65f02a56842b75aa92d775d56d657a56fe3fa993550b04dc20704ab82d760105';
const heartItalian={
  url:'patch/Heartfelt-Gold-1.0.15-ITA-1.0-Crediti.xdelta',
  title:'Heartfelt Gold ITA 1.0',bytes:13791835,output:221700636,
  sha:'1d2ec757d42830906340ba29bbb67b6ecba946a9cbe401378361b0e8d329dd09'
};

const steps = {
  standardNero2: {
    url:'https://fari-vii.github.io/pokemon-ita/patch/BB2-1.1.1-Standard-ITA-da-Nero-2-ENG.xdelta',
    title:'Standard ITA', bytes:84624103, from:'D4427FD1', to:'D426C624',
    sha:'546bdd3973d0459d1c3c5a4e1ce1822d7f7e4a3af1cd5da3756c7ced6bf5bcf1'
  },
  definitiveNero2: {
    url:'https://fari-vii.github.io/pokemon-ita/patch/BB2-1.1.1-Definitive-ITA-da-Nero-2-ENG.xdelta',
    title:'Definitive ITA', bytes:98047735, from:'D4427FD1', to:'1850DDFC',
    sha:'af71ae685b59cf5ee4de4867dab7122f19c121f5cc54fa2a96e3920d1497f8cb'
  },
  standard: {
    url:'https://fari-vii.github.io/pokemon-ita/patch/BB2-1.1.1-Standard-ITA-da-BB2-1.1.1-ENG.xdelta',
    title:'Standard ITA', bytes:6526372, from:'EB08E554', to:'D426C624',
    sha:'09a88a81b7c20c9c8d6f3f8cab75b76addb538476580fbfd7ab438dd21371643'
  },
  definitive: {
    url:'https://fari-vii.github.io/pokemon-ita/patch/BB2-1.1.1-Definitive-ITA-da-BB2-1.1.1-ENG.xdelta',
    title:'Definitive ITA', bytes:20949062, from:'EB08E554', to:'1850DDFC',
    sha:'6146abfa1334e89b1daf99c501bea678e2b1afaae4008aaa9d6824499332affe'
  },
  heartDefault:{
    url:heartURL+'.xdelta',title:'Heartfelt Gold · Default',bytes:39597405,output:207937504,
    sha:'e65592443c1cb82b636a567191953de290b65923ef9fa098af19c79b3915afcf',
    from:'HeartGold-USA',to:'14ACEA0C'
  },
  heartZoom:{
    url:heartURL+'-Zoomed-In.xdelta',title:'Heartfelt Gold · Zoomed In',bytes:39597405,output:207937504,
    sha:'895a7b8de1600a96a8583644d8bbb848cfb59efcd7374d14003a34633dcf3b96',
    from:'HeartGold-USA',to:'484E134E'
  },
  heartItalianDefault:{...heartItalian,from:'14ACEA0C',to:'FE70A62B',filename:'Heartfelt-Gold-v1.0.15-Default-ITA-1.0.nds'},
  heartItalianZoom:{...heartItalian,from:'484E134E',to:'CF86CE96',filename:'Heartfelt-Gold-v1.0.15-Zoomed-In-ITA-1.0.nds'},
  platinum:{
    url:'patch/Platinum-Reforged-ITA-0.8.2-beta-da-Platinum-USA-Rev1.bps',
    title:'Platinum Reforged ITA 0.8.2',bytes:43035481,output:256*MB,from:'69D628E8',to:'88BD7351',
    sha:'c0fa6baa896121e9915bac41c0d6afddd93c9b568d42742883da8efff225548b',
    filename:'Platinum-Reforged-ITA-v0.8.2-beta.nds'
  },
  wishes: {
    url:'patch/Wishes-of-Tomorrow-ITA-0.9-da-Emerald-USA.bps',output:32*MB,
    filename:'Pokemon-Wishes-of-Tomorrow-ITA-Beta-0.9.gba',
    title:'Wishes of Tomorrow ITA beta 0.9',bytes:20165487,from:'1F1C08FB',to:'1838FA94',
    sha:'4d092238f6b6c89299855d54d888eb2e35bda0afc52653c714224bdc6fd46949'
  },
  quetzal: {
    url:'patch/Quetzal-ITA-7B22-J5-da-Emerald-USA.bps',output:32*MB,
    filename:'Pokemon-Quetzal-ITA-7B22-J5.gba',
    title:'Quetzal ITA 7B22-J5', bytes:15454957, from:'1F1C08FB', to:'67483CE1',
    sha:'1535be634e51518ed092a085d0317b8e6b417c822974a66c631a7b58060ad7f7'
  }
};
let sent='';
function report(message, progress) {
  const percent=Math.max(0,Math.min(99,Math.floor(progress*100)));
  if (sent===message+percent) return;
  sent=message+percent;
  postMessage({type:'progress',message,percent});
}
async function sha256(bytes) {
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  return Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('');
}
async function download(step, progress) {
  let bytes;
  const timer = new AbortController();
  const id = setTimeout(()=>timer.abort(), 240000);
  try {
    const result = await fetch(step.url, {credentials:'omit',referrerPolicy:'no-referrer',signal:timer.signal});
    if (!result.ok) throw Error();
    const reader=result.body.getReader();
    bytes=new Uint8Array(step.bytes);
    let at=0;
    while (true) {
      const {done,value}=await reader.read();
      if (done) break;
      bytes.set(value,at);
      at+=value.length;
      progress(at/step.bytes);
    }
    check(at===step.bytes);
  } catch {
    if (step.from==='HeartGold-USA') throw Error('Download della patch originale non riuscito. Usa la procedura manuale sotto il pulsante, poi scegli il file inglese di Heartfelt Gold 1.0.15.');
    throw Error('Download della patch interrotto. Verifica la connessione e scegli di nuovo il file.');
  } finally { clearTimeout(id); }
  const hash=await sha256(bytes);
  if (hash!==step.sha) throw Error('La patch scaricata non corrisponde alla versione prevista. Aggiorna la pagina e riprova.');
  return bytes;
}

// BPS1 per GBA e Platinum Reforged. Controlla tutti e tre i CRC.
function bps(source,patch,progress,targetSize) {
  const input=readLocal(source,0,source.size);
  const end=patch.length-12, view=new DataView(patch.buffer,patch.byteOffset);
  check(view.getUint32(0)===0x42505331);
  check(crc32(input)===view.getUint32(end,true));
  check(crc32(patch.subarray(0,end+8))===view.getUint32(end+8,true));
  let p=4;
  function num() {
    let v=0, factor=1;
    while (p<end && factor<=0x100000000) {
      const b=patch[p++];
      v+=(b&127)*factor;
      if (b&128) return v;
      factor*=128; v+=factor;
    }
    throw Error('Patch BPS incompleta.');
  }
  function offset() { const n=num(); return (n%2 ? -1 : 1)*Math.floor(n/2); }
  check(num()===source.size && num()===targetSize);
  const skip=num(); p+=skip;
  const out=new Uint8Array(targetSize);
  let t=0,s=0,d=0,marker=0;
  while (t<out.length) {
    const cmd=num(), op=cmd%4, n=Math.floor(cmd/4)+1;
    check(t+n<=out.length);
    if (op===0) {
      check(t+n<=input.length);
      out.set(input.subarray(t,t+n),t);
    } else if (op===1) {
      check(p+n<=end);
      out.set(patch.subarray(p,p+n),t); p+=n;
    } else if (op===2) {
      s+=offset(); check(s>=0 && s+n<=input.length);
      out.set(input.subarray(s,s+n),t); s+=n;
    } else {
      d+=offset(); check(d>=0 && d<t);
      for (let k=0;k<n;k++) out[t+k]=out[d++];
    }
    t+=n;
    if (t>=marker) { progress(t/out.length); marker=t+256*1024; }
  }
  const crc=crc32(out);
  check(p===end && crc===view.getUint32(end+4,true));
  return {blob:new Blob([out],{type:'application/octet-stream'}),code:hex(crc)};
}

function route(code,edition) {
  if (edition==='heartDefault' || edition==='heartZoom') {
    if (code==='FE70A62B' || code==='CF86CE96') throw Error('Hai già Heartfelt Gold ITA 1.0. Apri questo file in melonDS.');
    if (code==='HeartGold-USA') return edition==='heartDefault' ?
      [steps.heartDefault,steps.heartItalianDefault] : [steps.heartZoom,steps.heartItalianZoom];
    if (code==='14ACEA0C') return [steps.heartItalianDefault];
    if (code==='484E134E') return [steps.heartItalianZoom];
    throw Error('File incompatibile (CRC32 '+code+'). Usa HeartGold USA senza modifiche o Heartfelt Gold 1.0.15 in inglese. La versione italiana di Oro HeartGold non è compatibile.');
  }
  if (edition==='platinum') {
    if (code===steps.platinum.from) return [steps.platinum];
    if (code===steps.platinum.to) throw Error('Hai già '+steps.platinum.title+' beta. Puoi aprire questo file in melonDS.');
    if (['6746587E','A0B84709','78EF53C9','FDD75F17','4989D168','AAE7F7F7','C26DBF62','0972AC6E','09A97847','EFDF76A7','C22ED6E6','1EC05D78','31237F11'].includes(code)) {
      throw Error('Hai una versione italiana precedente. Conserva il salvataggio e seleziona Platinum USA 1.1 (Rev. 1) senza modifiche per creare la 0.8.2 italiana.');
    }
    if (code==='66702C35'||code==='B5CCF118'||code==='F13A22E4') throw Error('Hai Reforged in inglese. La patch include già Reforged. Scegli Platinum USA 1.1 (Rev. 1) senza modifiche.');
    throw Error('File incompatibile (CRC32 '+code+'). Serve Platinum USA Rev. 1 senza modifiche, in inglese. Platino in italiano e Reforged già installato non sono compatibili.');
  }
  if (edition==='wishes') {
    if (code===steps.wishes.from) return [steps.wishes];
    throw Error('File incompatibile (CRC32 '+code+'). Per Wishes of Tomorrow serve Pokémon Emerald USA/Europa in inglese. Smeraldo italiano non è compatibile.');
  }
  if (edition==='quetzal') {
    if (code==='1F1C08FB') return [steps.quetzal];
    throw Error('File incompatibile (CRC32 '+code+'). Serve Emerald in inglese USA/Europe, senza modifiche. Smeraldo italiano e Quetzal già installato non vanno bene.');
  }
  const direct=edition==='definitive' ? steps.definitiveNero2 : steps.standardNero2;
  const translation=edition==='definitive' ? steps.definitive : steps.standard;
  if (code===direct.from) return [direct];
  if (code===translation.from) return [translation];
  if (code===direct.to) throw Error('Hai già Boundless Black 2 v1.1.1 '+direct.title+'. Puoi aprire il file in melonDS.');
  if (code===steps.standard.to || code===steps.definitive.to) throw Error('Per cambiare edizione, riparti da Nero 2 o da Boundless 1.1.1 in inglese. Conserva una copia del salvataggio.');
  if (['EDD59D15','4457580C','611A576A'].includes(code)) throw Error('Hai Boundless 1.1.0. Conserva il salvataggio e scegli Nero 2 in inglese oppure Boundless 1.1.1 in inglese.');
  throw Error('File incompatibile (CRC32 '+code+'). Scegli Nero 2 in inglese (USA/Europa) oppure Boundless 1.1.1 in inglese.');
}
async function run({file,edition}) {
  const wishes=edition==='wishes';
  const gba=edition==='quetzal'||wishes;
  const heart=edition==='heartDefault'||edition==='heartZoom';
  const platinum=edition==='platinum';
  if (/\.(zip|rar|7z)$/i.test(file.name)) throw Error('Estrai prima l’archivio. Poi scegli il file '+(gba?'.gba':'.nds')+' che trovi al suo interno.');
  if (!file.name.toLowerCase().endsWith(gba?'.gba':'.nds')) throw Error('Seleziona un file '+(gba?'.gba per Game Boy Advance.':'.nds per Nintendo DS.'));
  if (gba && file.size===32*MB) {
    const code=hex(crc32(readLocal(file,0,file.size)));
    if (wishes) {
      if (code===steps.wishes.to) throw Error('Hai già '+steps.wishes.title+'. Apri questo file nel tuo emulatore GBA.');
      if (['1639BF46','B7162C06'].includes(code)) throw Error('Hai Wishes of Tomorrow ITA beta 0.8. Conserva una copia del salvataggio e riparti da Emerald in inglese per creare la 0.9.');
      throw Error('Questo file da 32 MiB non è la base originale. La patch include già Wishes of Tomorrow. Scegli Emerald USA/Europa in inglese da 16 MiB.');
    }
    if (code==='C98CF80F') throw Error('Hai Quetzal ITA 7B22-J4. Per passare alla J5, riparti da Emerald USA/Europa in inglese e conserva il salvataggio .sav.');
    if (code==='AAC5398D') throw Error('Hai Quetzal ITA 7B22-J3. Per passare alla J5, riparti da Emerald USA/Europa in inglese e conserva il salvataggio .sav.');
    if (code==='0380F7A0') throw Error('Hai Quetzal ITA 7B22-J2. Per passare alla J5, riparti da Emerald USA/Europa in inglese e conserva il salvataggio .sav.');
    if (code==='C2FC53AA') throw Error('Hai Quetzal ITA 7B22-J1. Per passare alla J5, riparti da Emerald USA/Europa in inglese e conserva il salvataggio .sav.');
    if (['5658A592','992081BD'].includes(code)) throw Error('Hai Quetzal ITA 7B22. Per correggere il blocco a Johto, riparti da Emerald USA/Europa in inglese e conserva il salvataggio .sav.');
    if (code===steps.quetzal.to) throw Error('Hai già '+steps.quetzal.title+'. Apri direttamente questo file nel tuo emulatore GBA.');
  }
  if (heart) {
    if (![128*MB,207937504,221700636].includes(file.size)) throw Error('Usa HeartGold USA da 128 MiB o Heartfelt Gold 1.0.15 in inglese. Estrai prima il file .nds completo.');
  } else if (platinum) {
    if (![128*MB,256*MB].includes(file.size)) throw Error('Serve Pokémon Platinum Version USA Rev. 1. Seleziona un file .nds da 128 MiB.');
  } else if (file.size!==(gba?16:512)*MB) throw Error(gba?'Serve Emerald in inglese da 16 MiB, senza modifiche. Estrai il file .gba completo.':'Serve un file .nds da 512 MiB. Usa la copia completa, senza riduzione delle dimensioni (trim).');
  let crc=0;
  for (let at=0; at<file.size; at+=8*MB) {
    crc=crc32(readLocal(file,at,at+8*MB),crc);
    report('Controllo del file',0.15*Math.min(at+8*MB,file.size)/file.size);
  }
  let code=hex(crc), blob=file;
  if (heart && file.size===128*MB) {
    if (await sha256(readLocal(file,0,file.size))===heartBaseSHA) code='HeartGold-USA';
    else throw Error('HeartGold USA non riconosciuto (CRC32 '+code+'). Serve la versione americana in inglese, senza modifiche.');
  }
  const path=route(code,edition);
  for (const [i,step] of path.entries()) {
    check(code===step.from);
    const stepNo=path.length>1 ? (i+1)+'/'+path.length+' · ' : '';
    const status=(mode,f)=>report(stepNo+mode+' '+step.title,0.15+0.85*(i+f)/path.length);
    status('Scarico',0);
    const patch=await download(step,f=>status('Scarico',0.45*f));
    const apply=step.url.endsWith('.bps') ? bps : xdelta;
    const result=apply(blob,patch,f=>status('Applico',0.45+0.55*f),step.output);
    if (result.code!==step.to) throw Error('Il controllo finale non è riuscito. Riprova con una copia integra.');
    blob=result.blob; code=result.code;
  }
  const name=path[path.length-1].filename || 'Boundless-Black-2-v1.1.1-'+(edition==='standard'?'Standard':'Definitive')+'-ITA.nds';
  postMessage({ type:'done', blob, code, name });
}
self.onmessage=({data})=>run(data).catch(e=>postMessage({type:'error',message:e.name==='Error'?e.message:'Impossibile leggere il file. Riprova in un browser aggiornato, preferibilmente su PC.'}));
