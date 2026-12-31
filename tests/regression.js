(function(){
'use strict';
const B=BrandKit;
function expect(v,msg='Assertion failed'){if(!v)throw new Error(msg);}
function throws(f){let failed=false;try{f();}catch{failed=true;}expect(failed);}
const svg={name:'test.svg',data:'data:image/svg+xml;base64,'+btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>')};
const tests=[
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
['Export filename is safe',()=>expect(B.slug(' Aster & Loom / 2026 ')==='aster-loom-2026')]
];let passed=0;for(const [name,test] of tests){const li=document.createElement('li');try{test();passed++;li.textContent='PASS: '+name;}catch(e){li.textContent='FAIL: '+name+' — '+e.message;}document.getElementById('results').append(li);}document.getElementById('summary').textContent=passed+'/'+tests.length+' tests passed';document.documentElement.dataset.testResult=passed===tests.length?'pass':'fail';
})();
