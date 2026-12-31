// Decodifica VCDIFF (RFC 3284, tabella predefinita) con finestre xdelta3.
// La sorgente è un Blob locale. Su dispositivi con poca RAM si leggono blocchi più piccoli.
'use strict';
const MB = 1024 * 1024;
const crcTable = Uint32Array.from({ length: 256 }, (_, v) => {
  for (let i=0; i<8; i++) v = (v >>> 1) ^ ((v & 1) ? 0xedb88320 : 0);
  return v >>> 0;
});
function crc32(data, previous = 0) {
  let n = previous ^ -1;
  for (let i=0; i<data.length; i++) n = (n >>> 8) ^ crcTable[(n ^ data[i]) & 255];
  return (n ^ -1) >>> 0;
}
const hex = n => (n >>> 0).toString(16).padStart(8, '0').toUpperCase();
function adler32(data) {
  let a = 1, b = 0;
  for (let i=0; i<data.length;) {
    const end = Math.min(i + 5552, data.length);
    while (i < end) { a += data[i++]; b += a; }
    a %= 65521;
    b %= 65521;
  }
  return (b * 65536 + a) >>> 0;
}
function check(valid) {
  if (!valid) throw Error('Verifica della patch fallita. Riprova con una copia integra del gioco.');
}
function readLocal(file, start, end) {
  return new Uint8Array(new FileReaderSync().readAsArrayBuffer(file.slice(start,end)));
}
function sourceReader(blob) {
  const lowMemory = typeof navigator !== 'undefined' &&
    (navigator.deviceMemory <= 2 || /iPhone|iPad/.test(navigator.userAgent));
  if (!lowMemory) {
    try {
      const source = readLocal(blob,0,blob.size);
      return (output,pos,addr,length) => output.set(source.subarray(addr,addr+length),pos);
    } catch { /* Riprova a blocchi se il browser limita la dimensione degli ArrayBuffer. */ }
  }
  const size = 16384, pages = new Map();
  let active = -1, block;
  return (output, pos, addr, length) => {
    while (length > 0) {
      const page = Math.floor(addr / size);
      if (page !== active) {
        active = page;
        block = pages.get(page);
        if (block) pages.delete(page);
        else {
          block = readLocal(blob, page*size, (page+1)*size);
          if (pages.size >= 4096) pages.delete(pages.keys().next().value);
        }
        pages.set(page, block);
      }
      const offset = addr % size, n = Math.min(length, block.length-offset);
      check(n > 0);
      output.set(block.subarray(offset,offset+n),pos);
      pos += n; addr += n; length -= n;
    }
  };
}
class Cursor {
  constructor(bytes, start=0, end=bytes.length) {
    this.bytes = bytes; this.at = start; this.end = end;
    check(start <= end && end <= bytes.length);
  }
  byte() { check(this.at < this.end); return this.bytes[this.at++]; }
  int() {
    let v=0, b;
    do { b=this.byte(); v=v*128+(b&127); check(v<=0xffffffff); } while (b&128);
    return v;
  }
  take(n) {
    check(this.at + n <= this.end);
    const part = new Cursor(this.bytes, this.at, this.at+n);
    this.at += n;
    return part;
  }
  done() { return this.at === this.end; }
}
const RUN=-2, ADD=-1; // 0..8 = COPY con il corrispondente modo di indirizzamento
const codes = [[[RUN,0]]];
for (let n=0; n<=17; n++) codes.push([[ADD,n]]);
for (let mode=0; mode<9; mode++) {
  codes.push([[mode,0]]);
  for (let n=4; n<=18; n++) codes.push([[mode,n]]);
}
for (let mode=0; mode<9; mode++)
  for (let n=1; n<=4; n++)
    for (let m=4; m<=(mode<6 ? 6 : 4); m++) codes.push([[ADD,n],[mode,m]]);
for (let mode=0; mode<9; mode++) codes.push([[mode,4],[ADD,1]]);

function xdelta(source, patch, progress, targetSize=source.size) {
  const header = new Cursor(patch), copyFrom = sourceReader(source);
  check(header.byte()===214 && header.byte()===195 && header.byte()===196 && header.byte()===0);
  const flags=header.byte();
  check(flags===0 || flags===4);
  if (flags===4) header.take(header.int());
  const parts=[];
  let size=0, crc=0;
  while (!header.done()) {
    const kind = header.byte();
    check((kind & ~5) === 0);
    const srcLen = kind&1 ? header.int() : 0;
    const start = kind&1 ? header.int() : 0;
    check(start+srcLen <= source.size);
    const window = header.take(header.int()), length = window.int();
    check(length>0 && length<=8*MB && size+length<=targetSize && window.byte()===0);
    const dl=window.int(), il=window.int(), al=window.int();
    const checksum = kind&4 ? new DataView(patch.buffer,patch.byteOffset+window.take(4).at,4).getUint32(0) : null;
    const data=window.take(dl), ins=window.take(il), addr=window.take(al);
    check(window.done());
    const near = new Uint32Array(4), same = new Uint32Array(3*256);
    let next=0, pos=0;
    const out = new Uint8Array(length);
    while (!ins.done()) {
      for (const [mode, fixed] of codes[ins.byte()]) {
        const n = fixed || ins.int();
        check(n>0 && pos+n<=length);
        if (mode===RUN) out.fill(data.byte(),pos,pos+n);
        else if (mode===ADD) {
          check(data.at+n<=data.end);
          out.set(patch.subarray(data.at,data.at+n),pos);
          data.at+=n;
        } else {
          let s;
          if (mode===0) s=addr.int();
          else if (mode===1) s=srcLen+pos-addr.int();
          else if (mode<6) s=near[mode-2]+addr.int();
          else s=same[(mode-6)*256+addr.byte()];
          check(s>=0 && s<srcLen+pos);
          near[next]=s; next=(next+1)%4; same[s%768]=s;
          if (s<srcLen) {
            check(s+n<=srcLen);
            copyFrom(out,pos,start+s,n);
          } else {
            s-=srcLen;
            if (s+n<=pos) out.set(out.subarray(s,s+n),pos);
            else for (let k=0;k<n;k++) out[pos+k]=out[s+k];
          }
        }
        pos += n;
      }
    }
    check(pos===length && data.done() && addr.done());
    if (checksum!==null) check(adler32(out)===checksum);
    crc=crc32(out,crc);
    size+=length;
    parts.push(new Blob([out]));
    progress(size/targetSize);
  }
  check(size===targetSize);
  return { blob:new Blob(parts,{type:'application/octet-stream'}), code:hex(crc) };
}
