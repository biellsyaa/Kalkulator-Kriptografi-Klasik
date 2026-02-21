const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const A2I = c => AZ.indexOf(c);
const I2A = i => AZ[(i%26+26)%26];
const normAZ = s => (s||'').toUpperCase().replace(/[^A-Z]/g,'');
const gcd = (a,b)=> b?gcd(b,a%b):Math.abs(a);
const egcd = (a,b)=>{ 
  if(b===0) return [a,1,0];
  const [g,x1,y1]=egcd(b,a%b);
  return [g,y1,x1 - Math.floor(a/b)*y1];
};
const invMod = (a,m=26)=>{
  const [g,x] = egcd((a%m+m)%m,m);
  if(g!==1) return null;
  return (x%m+m)%m;
};

function vigenere(str,key,mode='enc'){
  str = normAZ(str);
  key = normAZ(key);
  if(!key) throw new Error('Kunci Vigenère kosong.');
  let out='', j=0;
  for(let i=0;i<str.length;i++){
    const p=A2I(str[i]);
    const k=A2I(key[j%key.length]);
    let c = mode==='enc' ? p+k : p-k;
    out += I2A(c);
    j++;
  }
  return out;
}

function affine(str,a,b,mode='enc'){
  str = normAZ(str);
  if(gcd(a,26)!==1) throw new Error('a tidak koprima dengan 26.');
  const aInv = invMod(a,26);
  let out='';
  for(const ch of str){
    const x=A2I(ch);
    const y = (mode==='enc') ? (a*x + b) : (aInv*(x - b));
    out += I2A(y);
  }
  return out;
}

function pfMatrix(key){
  key = normAZ(key).replace(/J/g,'I');
  let seen=new Set(), table=[];
  const push = c=>{ if(!seen.has(c)){ seen.add(c); table.push(c); } };
  for(const c of key) if(c!=='J') push(c);
  for(const c of AZ) if(c!=='J') push(c);
  return {table, pos: Object.fromEntries(table.map((c,i)=>[c,[Math.floor(i/5), i%5]]))};
}
function pfPrep(str){
  str = normAZ(str).replace(/J/g,'I');
  let digrams=[];
  for(let i=0;i<str.length;){
    const a=str[i], b=str[i+1];
    if(!b || a===b){
      digrams.push([a,'X']);
      i+=1;
    }else{
      digrams.push([a,b]);
      i+=2;
    }
  }
  if(digrams.length && digrams[digrams.length-1][1]===undefined){
    digrams[digrams.length-1][1]='X';
  }
  return digrams;
}
function playfair(str,key,mode='enc'){
  const {table,pos}=pfMatrix(key);
  const shift = mode==='enc'? 1 : -1;
  const di = pfPrep(str);
  let out='';
  for(const [a,b] of di){
    const [ra,ca]=pos[a], [rb,cb]=pos[b];
    if(ra===rb){ 
      out += table[ra*5 + (ca+shift+5)%5];
      out += table[rb*5 + (cb+shift+5)%5];
    }else if(ca===cb){ 
      out += table[((ra+shift+5)%5)*5 + ca];
      out += table[((rb+shift+5)%5)*5 + cb];
    }else{ 
      out += table[ra*5 + cb];
      out += table[rb*5 + ca];
    }
  }
  return out;
}

function hill2(str, K, mode='enc'){
  str = normAZ(str);
  if(str.length%2===1) str += 'X';
  const [a,b,c,d]=K.map(x=>((x%26)+26)%26);
  const det = (a*d - b*c);
  const detInv = invMod(det,26);
  if(detInv===null) throw new Error('Matriks tidak invertible mod 26.');
  const Kinv = [
    ( d*detInv)%26, ((-b)*detInv)%26,
    ((-c)*detInv)%26, ( a*detInv)%26
  ].map(x=>(x%26+26)%26);

  let out='';
  for(let i=0;i<str.length;i+=2){
    const x=A2I(str[i]), y=A2I(str[i+1]);
    let u,v;
    if(mode==='enc'){
      u = a*x + b*y;
      v = c*x + d*y;
    }else{
      const [ai,bi,ci,di]=Kinv;
      u = ai*x + bi*y;
      v = ci*x + di*y;
    }
    out += I2A(u) + I2A(v);
  }
  return out;
}

const ROTORS = {
  I:   {w:'EKMFLGDQVZNTOWYHXUSPAIBRCJ', notch:'Q'},
  II:  {w:'AJDKSIRUXBLHWTMCQGZNPYFVOE', notch:'E'},
  III: {w:'BDFHJLCPRTXVZNYEIWGAKMUSQO', notch:'V'},
  IV:  {w:'ESOVPZJAYQUIRHXLNFTGKDCMWB', notch:'J'},
  V:   {w:'VZBRGITYUPSDNHLXAWMJQOFECK', notch:'Z'},
};
const REFLECTOR_B = 'YRUHQSLDPXNGOKMIEBFZCWVJAT';

function rotorEncode(c, ring, pos, wiring, forward=true){
  const shift = (pos - ring + 26)%26;
  const idx = (A2I(c)+shift)%26;
  let mapped = forward
    ? wiring[idx]
    : I2A(wiring.indexOf(I2A(idx)));
  const out = I2A((A2I(mapped)-shift+26)%26);
  return out;
}
function stepPositions(L,M,R, notchL, notchM, notchR){
  const atNotchM = (M===A2I(notchM));
  const atNotchR = (R===A2I(notchR));
  let Rn = (R+1)%26;
  let Mn = M, Ln = L;
  if(atNotchR){ 
    Mn = (Mn+1)%26;
  }
  if(atNotchM){ 
    Mn = (Mn+1)%26;
    Ln = (Ln+1)%26;
  }
  return [Ln,Mn,Rn];
}
function parsePlugboard(s){
  s = (s||'').trim().toUpperCase();
  if(!s) return {};
  const map={};
  const used = new Set();
  for(const pair of s.split(/\s+/)){
    if(!/^[A-Z]{2}$/.test(pair)) continue;
    const a=pair[0], b=pair[1];
    if(a===b || used.has(a) || used.has(b)) continue;
    map[a]=b; map[b]=a;
    used.add(a); used.add(b);
    if(Object.keys(map).length>=20) break; 
  }
  return map;
}
function plugSwap(c,plug){ return plug[c] || c; }

function enigma(str, config, mode='enc'){
  let {rotL,rotM,rotR, ringL, ringM, ringR, posL, posM, posR, plug} = config;
  const wL=ROTORS[rotL].w, wM=ROTORS[rotM].w, wR=ROTORS[rotR].w;
  const notchL=ROTORS[rotL].notch, notchM=ROTORS[rotM].notch, notchR=ROTORS[rotR].notch;
  let L=A2I(posL), M=A2I(posM), R=A2I(posR);
  const rL=A2I(ringL), rM=A2I(ringM), rR=A2I(ringR);
  const plugMap = parsePlugboard(plug);
  let out='', input = normAZ(str);
  for(const ch of input){
    [L,M,R] = stepPositions(L,M,R, notchL, notchM, notchR);
    let x = plugSwap(ch,plugMap);
    x = rotorEncode(x, rR, R, wR, true);
    x = rotorEncode(x, rM, M, wM, true);
    x = rotorEncode(x, rL, L, wL, true);
    x = REFLECTOR_B[A2I(x)];
    x = rotorEncode(x, rL, L, wL, false);
    x = rotorEncode(x, rM, M, wM, false);
    x = rotorEncode(x, rR, R, wR, false);
    x = plugSwap(x,plugMap);
    out += x;
  }
  return out;
}

const algoSel = document.getElementById('algo');
const modeSel = document.getElementById('mode');
const plainEl = document.getElementById('plain');
const cipherEl = document.getElementById('cipher');
const msgEl = document.getElementById('msg');

function showParams(){
  document.querySelectorAll('.param').forEach(p=>{
    p.style.display = (p.getAttribute('data-for')===algoSel.value)?'block':'none';
  });
}
algoSel.addEventListener('change', showParams);
showParams();

document.getElementById('clearBtn').onclick=()=>{
  plainEl.value=''; cipherEl.value=''; msgEl.textContent='';
};
document.getElementById('exampleBtn').onclick=()=>{
  const a=algoSel.value;
  msgEl.textContent='';
  if(a==='vigenere'){
    plainEl.value='ATTACKATDAWN';
    document.getElementById('vigKey').value='LEMON';
  }else if(a==='affine'){
    plainEl.value='HELLOWORLD';
    document.getElementById('affA').value=5;
    document.getElementById('affB').value=8;
  }else if(a==='playfair'){
    plainEl.value='HIDETHEGOLDINTHETREESTUMP';
    document.getElementById('pfKey').value='PLAYFAIR EXAMPLE';
  }else if(a==='hill'){
    plainEl.value='HELPME';
    document.getElementById('h11').value=3;
    document.getElementById('h12').value=3;
    document.getElementById('h21').value=2;
    document.getElementById('h22').value=5;
  }else if(a==='enigma'){
    plainEl.value='HELLOWORLD';
    document.getElementById('rotL').value='I';
    document.getElementById('rotM').value='II';
    document.getElementById('rotR').value='III';
    document.getElementById('ringL').value='A';
    document.getElementById('ringM').value='A';
    document.getElementById('ringR').value='A';
    document.getElementById('posL').value='A';
    document.getElementById('posM').value='A';
    document.getElementById('posR').value='A';
    document.getElementById('plug').value='AM FI NZ';
  }
};

document.getElementById('runBtn').onclick=()=>{
  try{
    msgEl.textContent='';
    const mode = modeSel.value;
    const algo = algoSel.value;
    if(mode==='enc'){
      const pt = plainEl.value;
      if(!pt.trim()) throw new Error('Plaintext kosong.');
      cipherEl.value = runAlgo(algo, 'enc', pt);
    }else{
      const ct = cipherEl.value;
      if(!ct.trim()) throw new Error('Ciphertext kosong.');
      plainEl.value = runAlgo(algo, 'dec', ct);
    }
  }catch(e){
    msgEl.textContent='⚠️ '+e.message;
  }
};

function runAlgo(algo, m, text){
  switch(algo){
    case 'vigenere':
      return vigenere(text, document.getElementById('vigKey').value, m);
    case 'affine':
      return affine(text,
        parseInt(document.getElementById('affA').value,10),
        parseInt(document.getElementById('affB').value,10),
        m);
    case 'playfair':
      return playfair(text, document.getElementById('pfKey').value, m);
    case 'hill':
      return hill2(text, [
        parseInt(document.getElementById('h11').value,10),
        parseInt(document.getElementById('h12').value,10),
        parseInt(document.getElementById('h21').value,10),
        parseInt(document.getElementById('h22').value,10),
      ], m);
    case 'enigma':
      return enigma(text, {
        rotL: document.getElementById('rotL').value,
        rotM: document.getElementById('rotM').value,
        rotR: document.getElementById('rotR').value,
        ringL: document.getElementById('ringL').value.toUpperCase(),
        ringM: document.getElementById('ringM').value.toUpperCase(),
        ringR: document.getElementById('ringR').value.toUpperCase(),
        posL: document.getElementById('posL').value.toUpperCase(),
        posM: document.getElementById('posM').value.toUpperCase(),
        posR: document.getElementById('posR').value.toUpperCase(),
        plug: document.getElementById('plug').value
      }, m);
  }
}