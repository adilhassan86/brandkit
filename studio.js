(function(g){
'use strict';
const B=g.BrandKit;
const mockups=Object.freeze({
  badge:'ID card',phone:'iPhone app icon',tee:'T-shirt',hoodie:'Hoodie',
  wall:'Wall poster',tote:'Canvas tote',cup:'Coffee cup',card:'Business card'
});
const templates=Object.freeze({
  ...mockups,
  cover:'Cover',story:'Brand story',logo:'Logo system',palette:'Color palette',type:'Typography overview',visual:'Visual language',usage:'Logo usage',voice:'Voice & contact',
  divider:'Section divider',statement:'Big statement',construction:'Logo construction',lockup:'Logo showcase',variants:'Logo variations',minimum:'Clear space & sizing',typeSpec:'Type specimen',hierarchy:'Type hierarchy',pairings:'Color combinations',image:'Image showcase',split:'Image + editorial',gallery:'Image gallery',campaign:'Campaign poster',custom:'Custom editorial',canvas:'Custom canvas',closing:'Closing page'
});
const formats=Object.freeze({'wide':{label:'16:9 widescreen',w:320,h:180},'four-three':{label:'4:3 landscape',w:280,h:210},'a4':{label:'A4 landscape',w:297,h:210},'square':{label:'Square',w:210,h:210}});
const typeKeys=Object.keys(templates), colorChoices=['auto','primary','secondary','ink','paper','accent','white','black','custom'];
const defaultTypes=['cover','story','logo','palette','type','visual','usage','voice'];
const defaultSections=['About','Identity','Typography','Applications','Campaigns'];
const assetKeys=['markLogo','monoLogo'];
const settings={sectionNav:false,header:true,footer:true,format:'wide',margin:4.1,headingScale:100,bodyScale:100,headingWeight:700,bodyWeight:400,tracking:-2,leading:1.4,logoScale:100,clearspace:15,minimumPrint:20,minimumDigital:100,showRGB:true,showCMYK:false,showHex:true,showColorNames:true,coverMotif:'ring'};
const pageDefaults={printX:0,printY:0,printSize:100,printTone:'auto',printName:'',printDetail:'',label:'',chapter:'',heading:'',body:'',caption:'',background:'auto',customBg:'#FFFFFF',foreground:'auto',customFg:'#000000',align:'left',layout:'right',margin:0,headingScale:100,bodyScale:100,logoScale:100,motif:'auto',header:'inherit',footer:'inherit',imageFit:'cover',imagePosition:'center',imageWidth:50,logoChoice:'primary',typeChoice:'heading',image1:null,image2:null,image3:null};
const limits={pages:64,extraColors:10,project:160*1024*1024};
function str(v,d,max){return typeof v==='string'?v.slice(0,max):d;}
function num(v,d,min,max){return typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):d;}
function choose(v,values,d){return values.includes(v)?v:d;}
function bool(v,d){return typeof v==='boolean'?v:d;}
function hex(v,d){return B.validHex(v)?v.toUpperCase():d;}
const layerLabels={photo:'Image',shape:'Graphic shape',logo:'Logo',headline:'Headline',copy:'Body text',caption:'Caption'};
const layerDefaults={
  photo:{visible:false,x:54,y:0,w:46,h:100,size:1,color:'auto',hex:'#000000',opacity:100,angle:0,z:1,geometry:'rect'},
  shape:{visible:true,x:68,y:54,w:32,h:42,size:1,color:'secondary',hex:'#000000',opacity:100,angle:0,z:2,geometry:'circle'},
  logo:{visible:true,x:0,y:0,w:23,h:18,size:2.8,color:'auto',hex:'#000000',opacity:100,angle:0,z:3,geometry:'rect'},
  headline:{visible:true,x:0,y:27,w:78,h:39,size:7,color:'auto',hex:'#000000',opacity:100,angle:0,z:4,geometry:'rect'},
  copy:{visible:true,x:0,y:72,w:60,h:23,size:1.8,color:'auto',hex:'#000000',opacity:100,angle:0,z:5,geometry:'rect'},
  caption:{visible:false,x:0,y:94,w:90,h:6,size:1,color:'auto',hex:'#000000',opacity:100,angle:0,z:6,geometry:'rect'}
};
function layersFresh(){return JSON.parse(JSON.stringify(layerDefaults));}
function normalizeLayers(raw){
  const layers=layersFresh();
  for(const [k,l] of Object.entries(layers)){
    const r=raw?.[k];if(!r||typeof r!=='object')continue;
    l.visible=bool(r.visible,l.visible);l.color=choose(r.color,colorChoices,l.color);l.hex=hex(r.hex,l.hex);l.geometry=choose(r.geometry,['rect','circle','line'],l.geometry);
    for(const [prop,min,max] of [['x',0,100],['y',0,100],['w',3,100],['h',3,100],['size',.6,15],['opacity',0,100],['angle',-180,180],['z',1,9]])l[prop]=num(r[prop],l[prop],min,max);
    l.x=Math.min(l.x,100-l.w);l.y=Math.min(l.y,100-l.h);
  }
  return layers;
}
function newPage(type='custom', chapter=''){
  type=choose(type,typeKeys,'custom');
  return {...pageDefaults,...(Object.hasOwn(mockups,type)?{imageWidth:64,logoChoice:type==='phone'?'mark':type==='hoodie'?'reverse':'primary'}:{}),type,label:templates[type],chapter,edits:{},layers:layersFresh(),
    ...(type==='divider'?{heading:'A new chapter.',background:'primary',motif:'none'}:type==='statement'?{heading:'Make it memorable.',background:'ink',motif:'none'}:type==='closing'?{heading:'Thank you.',background:'primary',align:'center',motif:'none'}:type==='custom'?{heading:'Your headline here.',body:'Add your own story, notes or brand guidelines.'}:type==='split'?{heading:'Show it in context.',body:'Describe the application or campaign.'}:type==='campaign'?{heading:'Make an impression.',background:'primary'}:type==='canvas'?{heading:'Make it your own.',body:'Move and resize individual elements using the layer controls.',background:'ink',header:'hide',footer:'hide'}:{})};
}
// Only data is persisted. CSS and markup are generated by the renderer.
function normalizeEdits(raw){
  const edits={};
  if(!raw||typeof raw!=='object')return edits;
  for(const [key,v] of Object.entries(raw).slice(0,512)){
    if(!/^e-[a-z0-9-]{1,180}$/.test(key)||!v||typeof v!=='object')continue;
    const item={};
    for(const [k,min,max] of [['x',-300,300],['y',-300,300],['sx',.02,15],['sy',.02,15],['angle',-360,360],['alpha',0,100],['order',-100,100],['size',.1,40],['weight',100,900],['tracking',-20,100],['leading',.5,4]]){
      if(Number.isFinite(v[k]))item[k]=num(v[k],0,min,max);
    }
    for(const k of ['hidden','locked','italic'])if(typeof v[k]==='boolean')item[k]=v[k];
    for(const k of ['color','fill'])if(B.validHex(v[k]))item[k]=v[k];
    if(typeof v.text==='string')item.text=v.text.slice(0,3000);
    if(['left','center','right'].includes(v.align))item.align=v.align;
    if(['display','body','inter','serif','mono'].includes(v.font))item.font=v.font;
    if(v.asset){
      item.asset=B.validateAsset(v.asset,'logo');
      if(!item.asset)throw Error('Invalid layer artwork.');
    }
    edits[key]=item;
  }
  return edits;
}
function normalizePage(p){
  if(!p||typeof p!=='object'||!typeKeys.includes(p.type))throw Error('Unrecognized page template.');
  const n=newPage(p.type);
  for(const [k,max] of Object.entries({printName:40,printDetail:60,label:48,chapter:30,heading:130,body:700,caption:180}))n[k]=str(p[k],n[k],max);
  n.label=n.label||templates[p.type];
  for(const [k,choices] of Object.entries({printTone:['auto','original','white','black','primary','secondary'],background:colorChoices,foreground:colorChoices,align:['left','center','right'],layout:['left','right','full'],motif:['auto','ring','bars','grid','none'],header:['inherit','show','hide'],footer:['inherit','show','hide'],imageFit:['cover','contain'],imagePosition:['center','top','bottom','left','right'],logoChoice:['primary','reverse','mark','mono'],typeChoice:['heading','body']}))n[k]=choose(p[k],choices,n[k]);
  for(const k of ['customBg','customFg'])n[k]=hex(p[k],n[k]);
  for(const [k,min,max] of [['printX',-15,15],['printY',-15,15],['printSize',30,170],['margin',0,8],['headingScale',65,150],['bodyScale',65,140],['logoScale',40,150],['imageWidth',30,70]])n[k]=num(p[k],n[k],min,max);
  for(const k of ['image1','image2','image3'])if(p[k]){n[k]=B.validateAsset(p[k],'logo');if(!n[k])throw Error('Invalid page image.');}
  n.layers=normalizeLayers(p.layers);
  n.edits=normalizeEdits(p.edits);
  return n;
}
function fresh(){
  return {...B.fresh(),studio:2,settings:{...settings},chapters:[...defaultSections],extras:[],markLogo:null,monoLogo:null,pages:defaultTypes.map((type,i)=>newPage(type, ['About','About','Identity','Identity','Typography','Applications','Identity','About'][i]))};
}
function normalize(raw){
  const s={...fresh(),...B.normalize(raw)};
  const x=raw.settings&&typeof raw.settings==='object'?raw.settings:{};
  for(const k of ['sectionNav','header','footer','showRGB','showCMYK','showHex','showColorNames'])s.settings[k]=bool(x[k],settings[k]);
  s.settings.format=choose(x.format,Object.keys(formats),settings.format);
  s.settings.coverMotif=choose(x.coverMotif,['ring','bars','grid','none'],settings.coverMotif);
  for(const [k,min,max] of [['margin',2,7],['headingScale',65,150],['bodyScale',65,140],['headingWeight',100,900],['bodyWeight',100,900],['tracking',-6,8],['leading',1,1.8],['logoScale',40,150],['clearspace',5,40],['minimumPrint',1,500],['minimumDigital',8,2000]])s.settings[k]=num(x[k],settings[k],min,max);
  if(Array.isArray(raw.chapters))s.chapters=[...new Set(raw.chapters.filter(x=>typeof x==='string').map(x=>x.trim().slice(0,30)).filter(Boolean))].slice(0,12);
  if(Array.isArray(raw.extras))s.extras=raw.extras.slice(0,limits.extraColors).map((c,i)=>({name:str(c?.name,'Color '+(i+1),28),hex:hex(c?.hex,'#808080')}));
  if(raw.pages!==undefined){if(!Array.isArray(raw.pages)||!raw.pages.length||raw.pages.length>limits.pages)throw Error('A document must contain 1–64 pages.');s.pages=raw.pages.map(normalizePage);}
  for(const k of assetKeys)if(raw[k]){s[k]=B.validateAsset(raw[k],'logo');if(!s[k])throw Error('Invalid logo variant.');}
  return s;
}
function guidedBook(){
  const s=book('complete');
  for(const key of Object.keys(B.fields))if(!['primaryFont','secondaryFont'].includes(key))s[key]='';
  s.colorNames=['Main','Accent','Ink','Paper','Highlight'];
  s.settings.sectionNav=false;
  return s;
}
function book(kind){
  const s=fresh();
  if(kind==='blank')s.pages=[newPage('canvas','About')];
  if(kind==='mockups')s.pages=Object.keys(mockups).map(t=>newPage(t,'Applications'));
  if(kind==='complete'){
    s.chapters=['About','Identity','Color','Typography','Applications','Campaigns'];
    const sections=[
      ['About',['cover','story','statement']],
      ['Identity',['divider','logo','construction','lockup','variants','minimum','usage']],
      ['Color',['divider','palette','pairings']],
      ['Typography',['divider','type','typeSpec','typeSpec','hierarchy']],
      ['Applications',['divider','split','image','gallery','visual',...Object.keys(mockups)]],
      ['Campaigns',['divider','campaign','voice','closing']]
    ];
    s.pages=sections.flatMap(([chapter,types])=>types.map(t=>{const p=newPage(t,chapter);if(t==='divider'){p.label=chapter;p.heading=chapter+'.';}return p;}));
    const specimens=s.pages.filter(p=>p.type==='typeSpec');specimens[0].label='Primary typeface';specimens[1].label='Secondary typeface';specimens[1].typeChoice='body';
    s.settings.sectionNav=true;
  }
  return s;
}
// Insert only missing templates. Preserve the user's objects and their relative order.
function restorePages(existing){
  const result=existing.slice();
  let at=0;
  for(const p of book('complete').pages){
    const i=result.findIndex(q=>q.type===p.type&&(p.type!=='divider'||q.chapter===p.chapter)&&(p.type!=='typeSpec'||q.typeChoice===p.typeChoice));
    if(i>=0)at=i+1;
    else if(result.length<limits.pages)result.splice(at++,0,p);
  }
  return result;
}
function cmyk(h){const v=B.rgb(h).map(x=>x/255),k=1-Math.max(...v);return k>=.999999?[0,0,0,100]:[...v.map(x=>Math.round((1-x-k)/(1-k)*100)),Math.round(k*100)];}
function colorList(s){return [...s.colors.map((hex,i)=>({name:s.colorNames[i]||B.roles[i],role:B.roles[i],hex})),...s.extras.map(c=>({...c,role:'Extended'}))];}
function paletteCss(s){const used=new Set();return ':root {\n'+colorList(s).map((c,i)=>{let n=B.slug(c.name),base=n,j=2;while(used.has(n))n=base+'-'+j++;used.add(n);return '  --'+n+': '+c.hex+';';}).join('\n')+'\n}\n';}
function paletteGpl(s){return 'GIMP Palette\nName: '+String(s.name).replace(/[\r\n]/g,' ')+'\nColumns: 5\n#\n'+colorList(s).map(c=>B.rgb(c.hex).join('\t')+'\t'+String(c.name).replace(/[\r\n]/g,' ')).join('\n')+'\n';}
g.BrandKitStudio=Object.freeze({mockups,templates,formats,settings,limits,layerLabels,layersFresh,normalizeLayers,newPage,normalizePage,normalize,fresh,restorePages,guidedBook,book,cmyk,colorList,paletteCss,paletteGpl});
})(globalThis);
