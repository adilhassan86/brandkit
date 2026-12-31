(function (global) {
  'use strict';
  const fields = Object.freeze({name:40, tagline:90, industry:45, version:15, designer:65, contact:90, primaryFont:55, secondaryFont:55, story:410, mission:210, personality:100, voiceText:200, headline:65, logoGuidance:260});
  const roles = ['Primary','Secondary','Ink','Paper','Accent'];
  const limits = { logo: 10 * 1024 * 1024, font: 5 * 1024 * 1024, project: 18 * 1024 * 1024 };
  const sample = Object.freeze({
    schema:1, name:'Aster & Loom', tagline:'Made with intention.', industry:'Independent design studio', version:'1.0', designer:'Brand identity team', contact:'hello@example.com',
    primaryFont:'Druk Wide Medium', secondaryFont:'Inter',
    colors:['#0640F5','#B4FF00','#121212','#F5F5F5','#CAB9FF'],
    colorNames:['Electric Blue','Acid Lime','Carbon Black','Cloud White','Lilac'],
    story:'Aster & Loom is an independent creative studio bringing clarity, warmth, and character to everyday experiences. Our identity balances expressive forms with a purposeful, understated approach.',
    mission:'Create distinctive work that feels human, useful, and lasting.',
    personality:'Confident, Warm, Intentional',
    voiceText:'Clear, thoughtful, and direct. Speak with warmth and conviction. Keep language human, avoid jargon, and make every word count.',
    headline:'Good design starts with intent.',
    logoGuidance:'Use the primary logo on light backgrounds and the reverse logo on dark backgrounds. Maintain clear space around the mark. Never stretch, recolor, or obscure it.',
    primaryLogo:null, reverseLogo:null, headingFile:null, bodyFile:null
  });
  function fresh() { return JSON.parse(JSON.stringify(sample)); }
  function validHex(value){ return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value); }
  function rgb(hex) { if(!validHex(hex))throw new Error('Enter a six-digit HEX color.'); return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)); }
  function luminance(hex){ return rgb(hex).map(v=>v/255).map(s=>s<=.04045?s/12.92:((s+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0); }
  function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
  function ink(hex){ return contrast(hex,'#101010') >= contrast(hex,'#FFFFFF') ? '#101010' : '#FFFFFF'; }
  function escape(value){return String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  const logoMime = new Set(['image/svg+xml','image/png','image/jpeg','image/webp']);
  const fontMime = new Set(['font/ttf','font/otf','font/woff','font/woff2']);
  function validateAsset(a,kind){
    if(!a || typeof a!=='object' || typeof a.name!=='string' || typeof a.data!=='string')return null;
    const m=a.data.match(/^data:([^;,]+);base64,([A-Za-z0-9+/=]+)$/);
    if(!m || !(kind==='logo'?logoMime:fontMime).has(m[1]) || m[2].length > Math.ceil(limits[kind]/3)*4) return null;
    try{
      const raw=atob(m[2]);
      if(raw.length>limits[kind]||!raw.length)return null;
      if(kind==='font'){
        const sig=raw.slice(0,4);
        if(!['wOFF','wOF2','OTTO','\x00\x01\x00\x00','true','ttcf'].includes(sig))return null;
      } else if(m[1]==='image/png' && raw.slice(0,8)!=='\x89PNG\r\n\x1a\n')return null;
      else if(m[1]==='image/jpeg' && !(raw.charCodeAt(0)===255&&raw.charCodeAt(1)===216))return null;
      else if(m[1]==='image/webp' && !(raw.startsWith('RIFF')&&raw.slice(8,12)==='WEBP'))return null;
      else if(m[1]==='image/svg+xml'){
        const xml=new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0)));
        if(/<!\s*(DOCTYPE|ENTITY)\b/i.test(xml))return null;
        const doc=new DOMParser().parseFromString(xml,'image/svg+xml');
        if(doc.getElementsByTagNameNS('*','parsererror').length||doc.documentElement.localName!=='svg'||doc.documentElement.namespaceURI!=='http://www.w3.org/2000/svg')return null;
      }
    }catch{return null;}
    return {name:a.name.slice(0,100),data:a.data};
  }
  function normalize(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.schema!==1)throw new Error('Choose a valid BrandKit project (schema 1).');
    const s=fresh();
    for(const [k,max] of Object.entries(fields)) if(typeof raw[k]==='string')s[k]=raw[k].slice(0,max);
    if(Array.isArray(raw.colors)&&raw.colors.length===5)s.colors=raw.colors.map((x,i)=>validHex(x)?x.toUpperCase():s.colors[i]);
    if(Array.isArray(raw.colorNames)&&raw.colorNames.length===5)s.colorNames=raw.colorNames.map((x,i)=>typeof x==='string'?x.slice(0,28):s.colorNames[i]);
    for(const key of ['primaryLogo','reverseLogo','headingFile','bodyFile']){
      const kind=key.endsWith('Logo')?'logo':'font';
      if(raw[key]) { s[key]=validateAsset(raw[key],kind); if(!s[key])throw new Error('Invalid or oversized '+kind+' asset in project.'); }
    }
    return s;
  }
  function slug(s){return (String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,50)||'brandkit');}
  global.BrandKit=Object.freeze({fields,roles,limits,fresh,rgb,contrast,ink,validHex,escape,normalize,validateAsset,slug});
})(globalThis);
