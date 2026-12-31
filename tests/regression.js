(function(){
'use strict';
const B=BrandKit,A=BrandKitStudio;
function expect(v,msg='Assertion failed'){if(!v)throw new Error(msg);}
function throws(f){let failed=false;try{f();}catch{failed=true;}expect(failed);}
const svg={name:'test.svg',data:'data:image/svg+xml;base64,'+btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>')};
const tests=[
['Restore fills gaps without discarding edits or duplicating pages',()=>{
  const old=['cover','palette','type','tee'].map(t=>A.newPage(t));old[0].heading='Studio';
  const full=A.restorePages(old);expect(full.length===35&&full[0].heading==='Studio'&&old.every(p=>full.includes(p))&&A.restorePages(full).length===35);
}],
['Restoring respects the 64 page limit',()=>expect(A.restorePages(Array.from({length:62},()=>A.newPage('custom'))).length===64)],
['Local transforms and locks survive a JSON round trip',()=>{
  const s=A.guidedBook(),d={angle:-22.4,sx:2.5,sy:.3,x:-12,y:42,order:5,alpha:67,locked:true,color:'#ff1122',text:'Hello',asset:svg};
  s.pages[0].edits['e-logo']=d;
  const result=A.normalize(JSON.parse(JSON.stringify(s)));
  for(const k of Object.keys(d))expect(JSON.stringify(result.pages[0].edits['e-logo'][k])===JSON.stringify(d[k]),k);
  expect(!Object.keys(result.pages[1].edits).length);
}],
['Layer input is bounded and restricted to known properties',()=>{
  const edits=A.normalizePage({type:'logo',edits:{constructor:{},'e-a':{angle:Infinity,sx:200,y:-400,color:'url()',font:'unknown',locked:1,style:'unsafe'}}}).edits;
  expect(Object.keys(edits).length===1&&edits['e-a'].sx===15&&edits['e-a'].y===-300&&Object.keys(edits['e-a']).length===2);
}],
['Invalid layer artwork is rejected',()=>throws(()=>A.normalizePage({type:'cover',edits:{'e-logo':{asset:{data:'invalid'}}}}))],
['Guided books start with all essential and complete pages and no sample copy',()=>{const s=A.guidedBook();expect(s.pages.length===35&&A.fresh().pages.every(p=>s.pages.some(q=>p.type===q.type))&&!s.name&&!s.tagline&&!s.contact&&!s.designer);}],
['Guided books and selected mockups survive import',()=>{const s=A.guidedBook();s.name='Studio';s.colors[0]='#E44310';s.pages.push(A.newPage('hoodie','Applications'));const n=A.normalize(s);expect(n.name===s.name&&n.pages.at(-1).type==='hoodie'&&n.colors[0]===s.colors[0]);}],
['Mockup presentation has eight distinct applications',()=>{const s=A.book('mockups');expect(s.pages.length===8&&new Set(s.pages.map(p=>p.type)).size===8);}],
['Every mockup retains artwork and placement',()=>{for(const type of Object.keys(A.mockups)){const p=A.normalizePage({...A.newPage(type),printName:'Mia',image1:svg,printX:-5,printSize:90,printTone:'secondary'});expect(p.image1.data===svg.data&&p.printX===-5&&p.printName==='Mia'&&p.printSize===90&&p.printTone==='secondary');}}],
['Mockup colors and offsets are bounded',()=>{const p=A.normalizePage({type:'tee',printTone:'url()',printX:99,printSize:0});expect(p.printTone==='auto'&&p.printX===15&&p.printSize===30);}],
['Complete book includes the eight scenes',()=>expect(A.book('complete').pages.filter(p=>A.mockups[p.type]).length===8)],
['Correct HEX to RGB',()=>expect(B.rgb('#FF663D').join(',')==='255,102,61')],
['Invalid colors rejected',()=>{expect(!B.validHex('red'));throws(()=>B.rgb('#ABC'));}],
['WCAG black/white contrast is 21:1',()=>expect(Math.abs(B.contrast('#000000','#FFFFFF')-21)<.00001)],
['Contrast ratio is symmetric',()=>expect(B.contrast('#AA9944','#000000')===B.contrast('#000000','#AA9944'))],
['Swatch labels use contrasting ink',()=>{expect(B.ink('#FFFFFF')==='#101010');expect(B.ink('#000000')==='#FFFFFF');}],
['Fresh projects are independent',()=>{const a=B.fresh();a.colors[0]='#000000';expect(B.fresh().colors[0]!=='#000000');}],
['JSON roundtrip retains edits',()=>{const a=B.fresh();a.name='Test Brand';a.colors[2]='#123456';const b=B.normalize(JSON.parse(JSON.stringify(a)));expect(b.name==='Test Brand'&&b.colors[2]==='#123456');}],
['Invalid schema is rejected',()=>throws(()=>B.normalize({schema:2}))],
['Invalid imported color falls back safely',()=>{const a=B.fresh();a.colors[0]='url(evil)';expect(B.normalize(a).colors[0]===B.fresh().colors[0]);}],
['Imported strings are bounded',()=>{const a=B.fresh();a.name='a'.repeat(999);expect(B.normalize(a).name.length===40);}],
['Markup is escaped',()=>expect(B.escape('<img onerror="x">')==='&lt;img onerror=&quot;x&quot;&gt;')],
['Valid SVG logo is kept',()=>expect(B.validateAsset(svg,'logo').name==='test.svg')],
['Invalid XML and DTDs are rejected',()=>{const bad={name:'bad.svg',data:'data:image/svg+xml;base64,'+btoa('<svg>')};expect(!B.validateAsset(bad,'logo'));const dtd={name:'bad.svg',data:'data:image/svg+xml;base64,'+btoa('<!DOCTYPE svg><svg xmlns="http://www.w3.org/2000/svg"/>')};expect(!B.validateAsset(dtd,'logo'));}],
['External asset URLs are not accepted',()=>expect(!B.validateAsset({name:'a.svg',data:'https://example.com/a.svg'},'logo'))],
['Unrecognized font signatures are rejected',()=>expect(!B.validateAsset({name:'f.ttf',data:'data:font/ttf;base64,'+btoa('fake font')},'font'))],
['Imported logo assets roundtrip',()=>{const a=B.fresh();a.primaryLogo=svg;expect(B.normalize(a).primaryLogo.data===svg.data);}],
['Invalid project asset is rejected',()=>{const a=B.fresh();a.primaryLogo={name:'x',data:'javascript:alert(1)'};throws(()=>B.normalize(a));}],
['Export filename is safe',()=>expect(B.slug(' Aster & Loom / 2026 ')==='aster-loom-2026')],
['Studio includes 32 templates',()=>expect(Object.keys(A.templates).length===32)],
['Legacy project upgrades to 8 pages',()=>expect(A.normalize(B.fresh()).pages.length===8)],
['Complete starter contains 35 pages and six chapters',()=>{const s=A.book('complete');expect(s.pages.length===35&&s.chapters.length===6&&s.settings.sectionNav);}],
['Blank starter contains one editable page',()=>expect(A.book('blank').pages.length===1)],
['Page styles survive JSON roundtrip',()=>{let s=A.fresh();s.pages[0].heading='Hello';s.pages[0].background='custom';s.pages[0].customBg='#123456';s.pages[0].margin=6;s.pages[0].image1=svg;s.settings.format='a4';const n=A.normalize(JSON.parse(JSON.stringify(s)));expect(n.pages[0].heading==='Hello'&&n.pages[0].customBg==='#123456'&&n.pages[0].margin===6&&n.pages[0].image1.data===svg.data&&n.settings.format==='a4');}],
['Invalid page type is rejected',()=>throws(()=>A.normalizePage({type:'<script>'}))],
['Page settings are sanitized and clamped',()=>{const p=A.normalizePage({type:'split',headingScale:1000,margin:-10,customBg:'url(evil)',align:'evil'});expect(p.headingScale===150&&p.margin===0&&p.customBg==='#FFFFFF'&&p.align==='left');}],
['Page count is bounded',()=>{let s=A.fresh();s.pages=[];throws(()=>A.normalize(s));s.pages=Array(65).fill(A.newPage());throws(()=>A.normalize(s));}],
['Page image URLs cannot be remote',()=>throws(()=>A.normalizePage({type:'image',image1:{name:'x',data:'https://example.com/logo.svg'}}))],
['CMYK conversion black and white',()=>expect(A.cmyk('#000000').join(',')==='0,0,0,100'&&A.cmyk('#FFFFFF').join(',')==='0,0,0,0')],
['CSS token names are unique',()=>{let s=A.fresh();s.extras=[{name:s.colorNames[0],hex:'#123456'}];expect(A.paletteCss(s).includes('--'+B.slug(s.colorNames[0])+'-2: #123456'));}],
['GPL palette contains all colors',()=>{let s=A.fresh();s.extras=[{name:'Sky',hex:'#123456'}];expect(A.paletteGpl(s).includes('18\t52\t86\tSky'));}],
['Project normalizer bounds extended palette',()=>{let s=A.fresh();s.extras=Array(15).fill({name:'A',hex:'#123456'});expect(A.normalize(s).extras.length===10);}],
['Font and logo variants remain in project',()=>{let s=A.fresh();s.markLogo=svg;s.monoLogo=svg;expect(A.normalize(s).markLogo.data===svg.data&&A.normalize(s).monoLogo.data===svg.data);}],
['Canvas geometry is bounded',()=>{const p=A.normalizePage({type:'canvas',layers:{headline:{x:99,w:40,angle:1000,opacity:-1,visible:true}}});expect(p.layers.headline.x===60&&p.layers.headline.angle===180&&p.layers.headline.opacity===0);}],
['Canvas layer choices are normalized',()=>{const p=A.normalizePage({type:'canvas',layers:{shape:{color:'url(evil)',hex:'red',geometry:'bad'}}});expect(p.layers.shape.color==='secondary'&&p.layers.shape.hex==='#000000'&&p.layers.shape.geometry==='circle');}],
['Canvas layer arrangement survives project import',()=>{const s=A.book('blank');s.pages[0].layers.photo.visible=true;s.pages[0].layers.photo.x=20;s.pages[0].layers.photo.w=40;const n=A.normalize(s);expect(n.pages[0].type==='canvas'&&n.pages[0].layers.photo.visible&&n.pages[0].layers.photo.x===20);}],
['Invalid format and settings are normalized' ,()=>{let s=A.fresh();s.settings.format='url(evil)';s.settings.headingWeight=10000;expect(A.normalize(s).settings.format==='wide'&&A.normalize(s).settings.headingWeight===900);}]
];let passed=0;for(const [name,test] of tests){const li=document.createElement('li');try{test();passed++;li.textContent='PASS: '+name;}catch(e){li.textContent='FAIL: '+name+' — '+e.message;}document.getElementById('results').append(li);}document.getElementById('summary').textContent=passed+'/'+tests.length+' tests passed';document.documentElement.dataset.testResult=passed===tests.length?'pass':'fail';
})();
