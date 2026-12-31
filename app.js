(function () {
  'use strict';
  const $=id=>document.getElementById(id), B=BrandKit, A=BrandKitStudio, esc=B.escape;
  let simple=!['#advanced','#mockups'].includes(location.hash),step=0;
  let state=simple?A.guidedBook():A.fresh(), current=0, overview=false, renderingPage=null, activePanel='identity', selectedLayer='headline', dragLayer=null, fontRevision=0, fontFaces=[], fontReady=Promise.resolve(), fontLoadResult={heading:false,body:false};
  const text=(key,fallback='')=>esc(state[key]||fallback);
  const spec=()=>renderingPage||state.pages[current], pageText=(key,fallback='')=>esc(spec()[key]||fallback);
  const pageCopy=(fallback='')=>pageText('body',fallback);
  const pageHeading=(fallback='')=>pageText('heading',fallback);
  const brand=()=>text('name','Your brand');
  function status(message,error=false){$('quick-status').textContent=message;$('quick-status').classList.toggle('error',error);$('status').textContent=message;$('status').classList.toggle('error',error);}
  const displayName='Druk Wide Medium';
  let drukAvailable=false;
  const effectiveHeading=()=>state.primaryFont===displayName&&!state.headingFile&&!drukAvailable?'Inter':state.primaryFont;
  function fontStack(name,fallback){if(name===displayName)return '"Druk Wide Medium", Inter, sans-serif';const safe=String(name||'').replace(/[^a-zA-Z0-9 _-]/g,'').trim();return safe?'"'+safe+'", '+fallback:fallback;}
  function logo(asset,options={}){
    const choice=asset==='reverse'?(state.reverseLogo||state.primaryLogo):asset==='mark'?(state.markLogo||state.primaryLogo):asset==='mono'?(state.monoLogo||state.primaryLogo):state.primaryLogo;
    return choice?'<img class="logo-image" src="'+esc(choice.data)+'" alt="'+brand()+' logo">':'<span class="mock-wordmark">'+brand()+'</span>';
  }
  function lightLogo(){return logo('primary');}
  function darkLogo(){return logo('reverse');}
  function contextualLogo(color){return B.ink(color)==='#FFFFFF'?darkLogo():lightLogo();}
  function resolveColor(choice,custom,defaultValue){
    const idx=['primary','secondary','ink','paper','accent'].indexOf(choice);
    return idx>=0?state.colors[idx]:choice==='white'?'#FFFFFF':choice==='black'?'#111111':choice==='custom'?custom:defaultValue;
  }
  function page(number,p){
    renderingPage=p;
    const st=state.settings, f=A.formats[st.format];
    const baseBg=['cover','campaign','divider','closing'].includes(p.type)?state.colors[0]:state.colors[3];
    const bg=resolveColor(p.background,p.customBg,baseBg),fg=resolveColor(p.foreground,p.customFg,p.background==='auto'&&baseBg===state.colors[3]?state.colors[2]:B.ink(bg));
    const margin=p.margin||st.margin, head=(st.headingScale*p.headingScale/10000)*(state.headingFile ? 1 : state.primaryFont===displayName ? (drukAvailable ? .78 : .94) : state.primaryFont==='Unbounded' ? .84 : 1), body=(st.bodyScale*p.bodyScale/10000), scale=st.logoScale*p.logoScale/10000;
    const header=p.header==='show'||(p.header==='inherit'&&st.header),footer=p.footer==='show'||(p.footer==='inherit'&&st.footer);
    const nav=st.sectionNav&&state.chapters.length?'<nav class="sheet-chapters" aria-label="Chapters">'+state.chapters.map(c=>'<span class="'+(c===p.chapter?'selected':'')+'">'+esc(c)+'</span>').join('')+'</nav>':'';
    const cls=p.type==='cover'?'cover':p.type==='split'&&p.layout==='full'?'full-split':p.type==='image'&&p.layout==='full'?'full-image':'';
    const style='--sheet-bg:'+bg+';--sheet-fg:'+fg+';--margin:'+margin+'cqw;--heading-scale:'+head+';--body-scale:'+body+';--logo-scale:'+scale+';--image-width:'+p.imageWidth+'%;--ratio:'+f.w+'/'+f.h+';--page-align:'+p.align+';';
    const extra=p.caption&&p.type!=='canvas'?'<p class="page-caption">'+esc(p.caption)+'</p>':'';
    const html='<article class="sheet '+cls+' type-'+p.type+' align-'+p.align+' '+(!footer?'no-footer ':'')+(p.layout==='full'?' layout-full':'')+'" style="'+style+'" data-page="'+(number-1)+'" aria-label="Page '+number+': '+esc(p.label)+'">'+
      (header?'<header class="sheet-header"><strong>'+brand()+'</strong><span>'+esc(p.label)+'</span></header>':'')+nav+'<div class="sheet-content">'+contentFns[p.type]()+extra+'</div>'+
      (footer?'<footer class="sheet-footer"><span>'+esc(p.chapter||'Brand identity guidelines')+' · V'+text('version','1.0')+'</span><span>'+String(number).padStart(2,'0')+' / '+String(state.pages.length).padStart(2,'0')+'</span></footer>':'')+'</article>';
    renderingPage=null;return html;
  }
  function title(t){return '<h2 class="sheet-title">'+pageHeading(t)+'</h2>';}
  function motif(){
    const m=spec().motif==='auto'?state.settings.coverMotif:spec().motif;
    return m==='none'?'':'<div class="hero-shape motif-'+m+'" aria-hidden="true"></div>';
  }
  function cover(){
    const p=spec(), custom=p.heading?esc(p.heading):'Brand identity<br>guidelines.';
    return '<div class="cover-top"><div class="cover-logo">'+(p.logoChoice==='primary'&&!state.primaryLogo?contextualLogo(state.colors[0]):logo(p.logoChoice))+'</div><span class="label-copy">'+text('industry','Brand identity')+'</span></div>'+
      motif()+'<div><h1 class="cover-title">'+custom+'</h1><p class="cover-sub" style="margin-top:1.8cqw">'+pageCopy(state.tagline)+'</p></div>';
  }
  function story(){
    const traits=String(state.personality||'').split(',').map(x=>x.trim()).filter(Boolean).slice(0,5).map(x=>'<span class="trait">'+esc(x)+'</span>').join('');
    return title('Who we are.')+'<div class="story-grid"><div><p class="label-copy" style="margin-bottom:1.1cqw">Introduction</p><p class="body-copy">'+pageCopy(state.story||'Describe your brand and what makes it distinctive.')+'</p><div class="traits">'+traits+'</div></div><section class="mission"><p class="label-copy">Our mission</p><h3>'+text('mission','Describe your mission.')+'</h3></section></div>';
  }
  function logoSystem(){
    return title('Logo system.')+'<div class="logo-panel-grid"><div class="logo-panel"><span class="label-copy">Primary · Light background</span><div class="logo-display">'+lightLogo()+'</div><span class="small-copy">Original artwork</span></div><div class="logo-panel dark-panel"><span class="label-copy">Reverse · Dark background</span><div class="logo-display">'+darkLogo()+'</div><span class="small-copy">'+(state.reverseLogo?'Reverse artwork':state.primaryLogo?'Primary artwork · reverse file not supplied':'Sample reverse wordmark')+'</span></div></div><p class="small-copy logo-description">'+pageCopy(state.logoGuidance||'Keep the logo clear and consistent across applications.')+'</p>';
  }
  function palette(){
    const st=state.settings, colors=A.colorList(state);
    const swatches=colors.map(({hex,name,role})=>'<div class="swatch" style="background:'+hex+';color:'+B.ink(hex)+'"><small>'+esc(role)+'</small><div>'+(st.showColorNames?'<div class="swatch-name">'+esc(name)+'</div>':'')+'<div class="color-data">'+(st.showHex?hex+'<br>':'')+(st.showRGB?'RGB '+B.rgb(hex).join(' / ')+'<br>':'')+(st.showCMYK?'CMYK* '+A.cmyk(hex).join(' / '):'')+'</div></div></div>').join('');
    const ratio=B.contrast(state.colors[2],state.colors[3]);
    return title('Color palette.')+'<div class="swatches '+(colors.length>10?'swatch-dense':colors.length>5?'swatch-multi':'')+'">'+swatches+'</div><div class="palette-note"><p class="small-copy">'+pageCopy(st.showCMYK?'*CMYK is an approximate mathematical conversion; confirm with your print provider.':'Use the primary color for recognition and the neutral pairing for legible communication.')+'</p><div><span class="label-copy">Ink on paper</span><p class="body-copy" style="font-weight:700">'+ratio.toFixed(2)+':1</p></div></div>';
  }
  function typography(){
    return title('Typography.')+'<div class="typography-grid"><div class="type-tile heading-spec"><span class="label-copy">Primary · display</span><div class="specimen">Aa</div><h3>'+esc(effectiveHeading()||'Heading typeface')+'</h3><p class="alphabet">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 !?&amp;</p></div><div class="type-tile body-spec"><span class="label-copy">Secondary · text</span><div class="specimen">Aa</div><h3>'+text('secondaryFont','Body typeface')+'</h3><p class="alphabet">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 !?&amp;</p></div></div><p class="small-copy type-footer">'+pageCopy('Use the display typeface for headlines and hierarchy. Use the secondary typeface for supporting information and longer passages.')+'</p>';
  }
  function graphics(){
    return title('Visual language.')+'<div class="graphic-grid"><div class="poster"><div class="logo-display">'+contextualLogo(state.colors[0])+'</div><h3>'+text('headline','Your example headline.')+'</h3><span class="label-copy">'+text('tagline','')+'</span><div class="poster-shape" aria-hidden="true"></div></div><div class="graphic-right"><div class="card-example"><div class="logo-display">'+darkLogo()+'</div><p class="small-copy">'+text('contact','Contact information')+'</p></div><div class="pattern-example"><div class="pattern" aria-hidden="true"></div><p class="label-copy">Graphic motif<br>Color + form</p></div></div></div><p class="small-copy" style="margin-top:1.2cqw">'+pageCopy('Illustrative applications: campaign layout, stationery and a geometric brand motif.')+'</p>';
  }
  function usage(){
    const mark=lightLogo();
    return title('Use it consistently.')+'<div class="usage-grid"><div class="usage-tile clearspace"><span class="rule-tag">DO</span><div class="logo-display">'+mark+'</div><div><b class="label-copy">Maintain clear space</b><p class="usage-caption">Give the original artwork room to breathe.</p></div></div><div class="usage-tile bad wrong-stretch"><span class="rule-tag">DON’T</span><div class="logo-display">'+mark+'</div><div><b class="label-copy">Distort proportions</b><p class="usage-caption">Scale proportionally; never stretch.</p></div></div><div class="usage-tile bad wrong-rotate"><span class="rule-tag">DON’T</span><div class="logo-display">'+mark+'</div><div><b class="label-copy">Rotate the mark</b><p class="usage-caption">Maintain its approved orientation.</p></div></div></div><p class="small-copy" style="margin-top:1.5cqw">'+pageCopy('Examples illustrate general principles. Review the brand-specific sizing and clear-space specification.')+'</p>';
  }
  function voice(){
    return title('Speak with purpose.')+'<div class="voice-grid"><div><p class="label-copy" style="margin-bottom:1.1cqw">Tone of voice</p><p class="body-copy">'+pageCopy(state.voiceText||'Describe your tone of voice.')+'</p><h3 class="voice-quote" style="margin-top:2.1cqw">“'+text('headline','Your example headline.')+'”</h3></div><div class="contact-card"><span class="label-copy">Brand ownership</span><h3>'+brand()+'</h3><p>Prepared by '+text('designer','Brand identity team')+'<br>'+text('contact','Your contact details')+'</p></div></div>';
  }
  function imageBox(key='image1',extra=''){
    const p=spec(), a=p[key];
    return '<div class="page-image '+extra+'" style="--img-fit:'+p.imageFit+';--img-pos:'+p.imagePosition+'">'+(a?'<img src="'+esc(a.data)+'" alt="'+esc(a.name)+'">':'<div class="image-empty"><span>+</span><small>Add artwork in the Page inspector</small></div>')+'</div>';
  }
  function statement(){return '<div class="statement-page">'+motif()+'<div class="statement-copy"><p class="label-copy">'+esc(spec().chapter||spec().label)+'</p><h1>'+pageHeading(state.headline||'Make it memorable.')+'</h1><p class="body-copy">'+pageCopy(state.tagline)+'</p></div></div>';}
  function construction(){return title('Logo construction.')+'<div class="construction-grid">'+(spec().image1?imageBox('image1','construction-art'):'<div class="construction-art grid-mark"><div class="construction-logo">'+logo(spec().logoChoice)+'</div></div>')+'<div><p class="label-copy">Construction notes</p><h3 class="editorial-sub">'+pageHeading('The mark.')+'</h3><p class="body-copy">'+pageCopy('Upload an approved construction diagram to document the geometry and exact spacing. The grid overlay is illustrative, not a computed vector analysis.')+'</p></div></div>';}
  function lockup(){return '<div class="showcase-lockup">'+logo(spec().logoChoice)+'</div><p class="small-copy">'+pageCopy(spec().heading||spec().label)+'</p>';}
  function variants(){return title('Logo variations.')+'<div class="variants-grid">'+[['primary','Primary'],['reverse','Reverse'],['mark','Symbol'],['mono','Monochrome']].map(([k,n],i)=>'<div class="variant-box variant-'+i+'"><span class="label-copy">'+n+'</span><div>'+logo(k)+'</div><span class="small-copy">'+(state[{primary:'primaryLogo',reverse:'reverseLogo',mark:'markLogo',mono:'monoLogo'}[k]]?'Approved artwork':'Fallback preview')+'</span></div>').join('')+'</div>';}
  function minimum(){return title('Clear space & size.')+'<div class="construction-grid"><div class="clearspace-diagram grid-mark"><div class="clearspace-inner" style="padding:'+state.settings.clearspace/2+'%">'+logo(spec().logoChoice)+'</div></div><div class="minimum-copy"><p class="label-copy">Clear space specification</p><h3 class="editorial-sub">'+state.settings.clearspace+'%</h3><p class="small-copy">Illustrative proportional spacing. Confirm against your approved logo grid.</p><p class="label-copy">Minimum print / digital</p><h3 class="editorial-sub">'+state.settings.minimumPrint+' mm / '+state.settings.minimumDigital+' px</h3><p class="small-copy">'+pageCopy('Scale proportionally and use approved artwork.')+'</p></div></div>';}
  function typeSpec(){const h=spec().typeChoice==='heading',font=h?effectiveHeading():state.secondaryFont;return '<div class="single-type '+(h?'heading-spec':'body-spec')+'"><p class="label-copy">'+(h?'Primary typeface':'Secondary typeface')+'</p><h2>'+pageHeading(font)+'</h2><div class="single-type-grid"><span class="giant-aa">Aa</span><div><p class="alphabet">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 !?&amp;</p><p class="small-copy">'+pageCopy('Use this typeface consistently across applications.')+'</p></div></div></div>';}
  function hierarchy(){return title('Typography hierarchy.')+'<div class="hierarchy"><div><span class="label-copy">Display</span><h1>'+pageHeading(state.headline)+'</h1></div><div><span class="label-copy">Subheading</span><h2>'+text('tagline')+'</h2></div><div><span class="label-copy">Body copy</span><p class="body-copy">'+pageCopy(state.story)+'</p></div></div>';}
  function pairings(){return title('Color combinations.')+'<div class="pairings-grid">'+[[0,3],[1,2],[2,0],[3,2],[4,2],[0,2]].map(([bg,fg])=>{const a=state.colors[bg],b=state.colors[fg],ratio=B.contrast(a,b);return '<div class="pairing" style="background:'+a+';color:'+b+'"><strong>Aa</strong><span>'+a+' / '+b+'</span><span>'+ratio.toFixed(1)+':1 '+(ratio>=4.5?'Normal text':ratio>=3?'Large text':'Low contrast')+'</span></div>';}).join('')+'</div><p class="small-copy">'+pageCopy('Contrast ratios are calculated from the selected HEX colors.')+'</p>';}
  function split(){const p=spec();return '<div class="split-layout image-'+p.layout+'">'+imageBox()+'<div class="split-copy"><p class="label-copy">'+esc(p.chapter||p.label)+'</p><h2>'+pageHeading('Show it in context.')+'</h2><p class="body-copy">'+pageCopy('Describe the application or campaign.')+'</p></div></div>';}
  function image(){return (spec().layout==='full'?'':title('Image showcase.'))+imageBox('image1','showcase-image')+(spec().body?'<p class="small-copy">'+pageCopy()+'</p>':'');}
  function gallery(){return title('Applications.')+'<div class="gallery-grid">'+['image1','image2','image3'].map(k=>imageBox(k)).join('')+'</div>'+(spec().body?'<p class="small-copy">'+pageCopy()+'</p>':'');}
  function campaign(){return '<div class="campaign-layout '+(spec().image1?'with-art':'')+'">'+(spec().image1?imageBox():'')+'<div class="campaign-copy"><div class="campaign-logo">'+logo(spec().logoChoice)+'</div><h1>'+pageHeading(state.headline)+'</h1><p class="body-copy">'+pageCopy(state.tagline)+'</p></div>'+motif()+'</div>';}
  function custom(){return spec().image1?split():'<div class="custom-editorial"><p class="label-copy">'+esc(spec().chapter||spec().label)+'</p><h2>'+pageHeading('Your headline here.')+'</h2><p class="body-copy">'+pageCopy('Add your own content.')+'</p></div>';}
  function closing(){return '<div class="closing-page"><div class="campaign-logo">'+logo(spec().logoChoice)+'</div><h1>'+pageHeading('Thank you.')+'</h1><p class="body-copy">'+pageCopy(state.designer+' · '+state.contact)+'</p></div>';}
  function canvas(){
    const p=spec(),labels=A.layerLabels;
    const parts={photo:()=>imageBox(),shape:()=>'',logo:()=>logo(p.logoChoice),headline:()=>pageHeading('Your headline.'),copy:()=>pageCopy('Your body text.'),caption:()=>pageText('caption','Caption')};
    return '<div class="free-canvas">'+Object.entries(p.layers).filter(([k,l])=>l.visible).map(([k,l])=>{
      const col=resolveColor(l.color,l.hex,'var(--sheet-fg)');
      const style='left:'+l.x+'%;top:'+l.y+'%;width:'+l.w+'%;height:'+l.h+'%;z-index:'+l.z+';opacity:'+(l.opacity/100)+';transform:rotate('+l.angle+'deg);font-size:'+l.size+'cqw;color:'+col+';--layer-color:'+col;
      return '<div class="canvas-layer layer-'+k+' geometry-'+l.geometry+'" data-layer-name="'+k+'" aria-label="'+esc(labels[k])+' layer" style="'+style+'">'+parts[k]()+'</div>';
    }).join('')+'</div>';
  }
  const isMock=type=>Object.hasOwn(A.mockups,type);
  const scenes={
    badge:['wear',3,'Staff access','Employee name','Role / department','Portrait'],
    phone:['goods',0,'Digital identity','App name','','App icon'],
    tee:['wear',0,'Team apparel','','','Chest artwork'],
    hoodie:['wear',1,'Team apparel','','','Chest artwork'],
    wall:['wear',2,'Outdoor campaign','Poster headline','Poster footer','Poster artwork'],
    tote:['goods',1,'Merchandise','','','Bag artwork'],
    cup:['goods',2,'Packaging','','','Cup artwork'],
    card:['goods',3,'Stationery','Name','Contact details','Card artwork']
  };
  function mockScene(p){
    const t=p.type,[group,pos]=scenes[t],a=p.image1;
    const asset=a?'<img class="ap-art" alt="'+esc(a.name)+'" src="'+esc(a.data)+'">':'';
    const person=pageText('printName',state.designer||state.name);
    const name=pageText('printName',state.name);
    const details=pageText('printDetail',state.contact);
    const initial=esc(Array.from((state.name||'A').trim())[0]||'A');
    const artLogo=logo(p.logoChoice);
    const graphic=artLogo.startsWith('<img')?artLogo:'<strong class="ap-word">'+(t==='phone'?initial:brand())+'</strong>';
    const mark='<div class="ap-mark">'+graphic+'</div>';
    let content;
    if(t==='badge'){
      content='<div class="ap-id">'+mark+'<div class="ap-photo">'+(asset||initial)+'</div><b>'+person+'</b><small>'+pageText('printDetail',state.industry)+'</small><div class="ap-strip">'+brand()+'</div></div>';
    }else if(t==='wall'){
      content='<div class="ap-poster">'+(asset||mark+'<b>'+pageText('printName',state.headline||state.tagline||state.name)+'</b><div class="ap-orbit"></div><small>'+details+'</small>')+'</div>';
    }else if(t==='card'){
      content='<div class="ap-stationery">'+(asset||mark+'<div><b>'+person+'</b><small>'+details+'</small></div><i></i>')+'</div>';
    }else if(t==='phone'){
      content='<div class="ap-mobile"><div class="ap-clock">9:41</div><div class="ap-icon">'+(asset||mark)+'</div><b>'+name+'</b><div class="ap-dock"><i></i><i></i><i></i><i></i></div></div>';
    }else{
      const auto=t==='hoodie'?(a||state.reverseLogo&&p.logoChoice==='reverse'?'original':'white'):a||artLogo.startsWith('<img')?'original':'primary';
      const tone=p.printTone==='auto'?auto:p.printTone;
      const ink=resolveColor(tone,'#000000',state.colors[2]);
      const src=asset||graphic;
      const url=a?.data||({reverse:state.reverseLogo,mark:state.markLogo,mono:state.monoLogo}[p.logoChoice]||state.primaryLogo)?.data;
      const print=tone!=='original'&&url?'<div class="ap-mask" style="mask-image:url(&quot;'+esc(url)+'&quot;)"></div>':src;
      content='<div class="ap-print tone-'+tone+'" style="--dx:'+p.printX+'%;--dy:'+p.printY+'%;--zoom:'+p.printSize/100+';color:'+ink+'">'+print+'</div>';
    }
    return '<div class="ap-scene scene-'+group+' pos-'+pos+' ap-'+t+'" style="--fit:'+p.imageFit+';--pos:'+p.imagePosition+'">'+content+'</div>';
  }
  function mockup(){
    const p=spec(),only=p.layout==='full';
    const info='<div class="ap-info"><span>'+esc(scenes[p.type][2])+'</span><h2>'+pageHeading(A.mockups[p.type])+'</h2><p>'+pageCopy(state.tagline)+'</p><div class="ap-chips"><i></i><i></i><i></i></div></div>';
    return '<div class="ap-layout ap-'+p.layout+'" style="--scene-width:'+p.imageWidth+'%">'+(only?'':info)+'<div class="ap-window">'+mockScene(p)+'</div></div>';
  }
  const contentFns={...Object.fromEntries(Object.keys(A.mockups).map(k=>[k,mockup])),cover,story,logo:logoSystem,palette,type:typography,visual:graphics,usage,voice,divider:statement,statement,construction,lockup,variants,minimum,typeSpec,hierarchy,pairings,image,split,gallery,campaign,custom,canvas,closing};
  function render(mode='screen'){
    const doc=$('document'), st=state.settings, f=A.formats[st.format];
    doc.style.setProperty('--view-ratio',f.w/f.h);
    ['primary','secondary','ink','paper','accent'].forEach((n,i)=>{doc.style.setProperty('--'+n,state.colors[i]);doc.style.setProperty('--on-'+n,B.ink(state.colors[i]));});
    doc.style.setProperty('--head-font',fontLoadResult.heading&&state.headingFile?'"BrandKitHeading", Arial, sans-serif':fontStack(state.primaryFont,'Arial, sans-serif'));
    doc.style.setProperty('--body-font',fontLoadResult.body&&state.bodyFile?'"BrandKitBody", Georgia, serif':fontStack(state.secondaryFont,'Georgia, serif'));
    for(const [k,v] of Object.entries({'--head-weight':st.headingWeight,'--body-weight':st.bodyWeight,'--tracking':(st.tracking/100)+'em','--leading':st.leading}))doc.style.setProperty(k,v);
    doc.classList.toggle('overview',overview&&mode==='screen');doc.classList.toggle('printing',mode!=='screen');
    const indices=mode==='all'||overview&&mode==='screen'?state.pages.map((_,i)=>i):[current];
    doc.innerHTML=indices.map(i=>'<div class="sheet-frame" data-index="'+i+'">'+page(i+1,state.pages[i])+'</div>').join('');
    $('print-format').textContent='@page{size:'+f.w+'mm '+f.h+'mm;margin:0}@media print{html,body,.workspace,.preview-area,.canvas-wrap,.document,.sheet-frame{width:'+f.w+'mm!important}.sheet{width:'+f.w+'mm!important;height:'+f.h+'mm!important}}';
    $('document-heading').textContent=state.name||'Untitled brand';
    doc.classList.toggle('canvas-editing',state.pages[current].type==='canvas'&&activePanel==='page-settings'&&mode==='screen'&&!overview);if(activePanel==='page-settings'&&mode==='screen')highlightLayer();
    updatePage();updateAssetPreviews();
    if(mode==='screen'){if(simple)syncGuide();requestAnimationFrame(checkOverflow);}
  }
  function checkOverflow(){
    const sheet=$('document').querySelector('.sheet');if(!sheet||overview)return;
    const content=sheet.querySelector('.sheet-content'),footer=sheet.querySelector('.sheet-footer');
    const bottom=footer?footer.getBoundingClientRect().top:sheet.getBoundingClientRect().bottom;
    const children=[...content.children].filter(x=>!x.classList.contains('hero-shape')&&!x.classList.contains('page-caption'));
    const overflow=!sheet.classList.contains('full-image')&&children.some(x=>x.getBoundingClientRect().bottom>bottom+3);
    $('overflow-warning').hidden=!overflow;
  }
  function updatePage(){
    document.querySelectorAll('.page-button').forEach((button,i)=>{button.classList.toggle('active',i===current);button.setAttribute('aria-current',i===current?'page':'false');});
    $('page-counter').textContent=String(current+1).padStart(2,'0')+' / '+String(state.pages.length).padStart(2,'0');
    const scrub=$('scrub');
    scrub.max=state.pages.length;scrub.value=current+1;scrub.disabled=state.pages.length===1;
    scrub.style.setProperty('--progress',100*current/Math.max(1,state.pages.length-1)+'%');
    $('now-viewing').textContent=overview?'All pages':state.pages[current].label;
    scrub.setAttribute('aria-valuetext',(current+1)+' · '+state.pages[current].label);
    $('document-meta').textContent=A.formats[state.settings.format].label+' · '+state.pages.length+' pages';
    $('mock-button').disabled=state.pages.length>=A.limits.pages;$('prev').disabled=current===0;$('next').disabled=current===state.pages.length-1;
    $('move-left').disabled=current===0;$('move-right').disabled=current===state.pages.length-1;$('delete-page').disabled=state.pages.length===1;$('add-page').disabled=state.pages.length>=A.limits.pages;$('duplicate-page').disabled=$('add-page').disabled;
    $('grid-view').setAttribute('aria-pressed',String(overview));$('grid-view').textContent=overview?'Single page':'Overview';$('top-overview').textContent=overview?'Single page':'Overview';$('top-overview').setAttribute('aria-pressed',String(overview));
  }
  function navigate(n){const old=current;current=Math.max(0,Math.min(state.pages.length-1,n));overview=false;syncPage();render();
    if(old!==current&&!reduced.matches&&document.activeElement!==$('scrub'))
      $('document').animate([{opacity:.65,transform:'translateX('+Math.sign(current-old)*10+'px)'},{opacity:1,transform:'none'}],{duration:190,easing:'ease-out'});
    const list=$('page-list'),active=list.querySelector('.active');
    if(active&&list.scrollHeight>list.clientHeight){
      const r=active.getBoundingClientRect(),box=list.getBoundingClientRect();
      if(r.bottom>box.bottom)list.scrollTop+=r.bottom-box.bottom;
      if(r.top<box.top)list.scrollTop+=r.top-box.top;
    }
  }
  function initPageList(){
    galleryDirty=true;
    $('quick-pages').replaceChildren();
    $('page-list').className='page-list';$('page-list').replaceChildren();
    state.pages.forEach((p,i)=>{const button=document.createElement('button');button.type='button';button.className='page-button';button.draggable=true;button.innerHTML='<span class="page-number">'+String(i+1).padStart(2,'0')+'</span><span>'+esc(p.label)+'</span>';button.title=p.label+(p.chapter?' · '+p.chapter:'');button.addEventListener('click',()=>navigate(i));button.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move';});button.addEventListener('dragover',e=>{e.preventDefault();button.classList.add('drop-target');});button.addEventListener('dragleave',()=>button.classList.remove('drop-target'));button.addEventListener('drop',e=>{e.preventDefault();button.classList.remove('drop-target');const from=Number(e.dataTransfer.getData('text/plain'));if(Number.isInteger(from)&&from>=0&&from<state.pages.length)movePage(from,i);});$('page-list').append(button);});
  }
  function setPanel(id){
    activePanel=id;if($('document')){$('document').classList.toggle('canvas-editing',id==='page-settings'&&state.pages[current].type==='canvas'&&!overview);highlightLayer();}
    document.querySelectorAll('.settings-panel').forEach(x=>x.hidden=x.id!==id);
    document.querySelectorAll('.editor-tabs .tab').forEach(x=>{x.classList.toggle('active',x.dataset.panel===id);x.setAttribute('aria-pressed',String(x.dataset.panel===id));});
  }
  function initColorFields(){
    B.roles.forEach((role,i)=>{
      const row=document.createElement('div');row.className='color-row';
      row.innerHTML='<input type="color" id="color-'+i+'" aria-label="'+role+' color"><label><span class="color-role">'+role+'</span><input maxlength="28" id="color-name-'+i+'" aria-label="'+role+' color name"></label><label><span class="color-role">HEX</span><input maxlength="7" id="color-hex-'+i+'" aria-label="'+role+' HEX value"></label>';
      $('color-fields').append(row);
      $('color-'+i).addEventListener('input',e=>{state.colors[i]=e.target.value.toUpperCase();$('color-hex-'+i).value=state.colors[i];render();edit();});
      $('color-name-'+i).addEventListener('input',e=>{state.colorNames[i]=e.target.value;render();edit();});
      $('color-hex-'+i).addEventListener('change',e=>{const value=e.target.value.trim();const normalized=value.startsWith('#')?value:'#'+value;if(!B.validHex(normalized)){e.target.value=state.colors[i];status('Enter a valid six-digit HEX color.',true);return;}state.colors[i]=normalized.toUpperCase();e.target.value=state.colors[i];$('color-'+i).value=state.colors[i];render();edit();status('Palette updated.');});
    });
  }
  function syncForm(){
    for(const key of Object.keys(B.fields))$(key).value=state[key];
    state.colors.forEach((c,i)=>{$('color-'+i).value=c;$('color-hex-'+i).value=c;$('color-name-'+i).value=state.colorNames[i];});
    syncDesign();syncPage();initExtras();updateAssetPreviews();
  }
  function updateAssetPreviews(){
    for(const [key,id,label] of [['primaryLogo','primary','Sample wordmark'],['reverseLogo','reverse','Optional light version'],['markLogo','mark','Optional symbol'],['monoLogo','mono','Optional monochrome']]){
      const box=$(id+'-logo-preview'),asset=state[key];
      box.replaceChildren();
      if(asset){const im=document.createElement('img');im.src=asset.data;im.alt=key==='primaryLogo'?'Primary logo':'Reverse logo';box.append(im);}else box.textContent=state.name||'Sample';
      $(id+'-logo-name').textContent=asset?.name||label;
      document.querySelector('[data-remove="'+key+'"]').hidden=!asset;
    }
    for(const [key,id,kind] of [['headingFile','heading','heading'],['bodyFile','body','body']]){
      const file=state[key];$(id+'-font-status').textContent=file?(fontLoadResult[kind]?file.name:'Pending or unsupported font'):kind==='heading'&&state.primaryFont===displayName?(drukAvailable?'Druk Wide Medium active on this device':'Using Inter. Install Druk Wide Medium and reload to preview it.'):'No local font file';
      document.querySelector('[data-remove="'+key+'"]').hidden=!file;
    }
  }
  function mimeFor(file,kind){
    const ext=file.name.split('.').pop().toLowerCase();
    return kind==='logo'?({svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp'}[ext]):({ttf:'font/ttf',otf:'font/otf',woff:'font/woff',woff2:'font/woff2'}[ext]);
  }
  async function assetFromFile(file,kind){
    if(!file||file.size>B.limits[kind])throw new Error('Choose a supported '+kind+' file up to '+(B.limits[kind]/1024/1024)+' MB.');
    const mime=mimeFor(file,kind);if(!mime)throw new Error('Unsupported '+kind+' format.');
    const url=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(new Error('Could not read file.'));reader.readAsDataURL(file);});
    const asset=B.validateAsset({name:file.name,data:'data:'+mime+';base64,'+url.slice(url.indexOf(',')+1)},kind);
    if(!asset)throw new Error('The '+kind+' file format could not be validated.');
    if(kind==='logo'){const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error('Logo could not be rendered.'));img.src=asset.data;});}
    return asset;
  }
  async function loadFonts(){
    const revision=++fontRevision;
    for(const face of fontFaces)document.fonts.delete(face);
    fontFaces=[];fontLoadResult={heading:false,body:false};
    async function load(key,kind,name){
      if(!state[key])return;
      try{
        const data=state[key].data.split(',')[1],bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
        const face=await new FontFace(name,bytes.buffer).load();
        if(revision!==fontRevision)return;
        document.fonts.add(face);fontFaces.push(face);fontLoadResult[kind]=true;
      }catch{if(revision===fontRevision)status('A font could not load. The preview is using a fallback.',true);}
    }
    await Promise.all([load('headingFile','heading','BrandKitHeading'),load('bodyFile','body','BrandKitBody')]);
    if(revision===fontRevision)render();
  }
  async function handleAsset(key,file){
    const kind=key.endsWith('Logo')?'logo':'font';
    try{
      const asset=await assetFromFile(file,kind);state[key]=asset;
      if(kind==='font'){
        const field=key==='headingFile'?'primaryFont':'secondaryFont';
        state[field]=file.name.replace(/\.[^.]+$/,'').slice(0,B.fields[field]);$(field).value=state[field];
        status('Loading local font…');fontReady=loadFonts();await fontReady;if(fontLoadResult[key==='headingFile'?'heading':'body'])status('Local font applied.');
      }else{render();status('Logo added to your brand guidelines.');}
    }catch(e){status(e.message,true);}
  }
  function download(filename,content,type){
    const url=URL.createObjectURL(new Blob([content],{type}));
    const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function save(){const json=JSON.stringify(state);if(new Blob([json]).size>A.limits.project){status('Project exceeds 160 MB. Reduce or compress artwork before saving.',true);return;}download(B.slug(state.name)+'.brandkit.json',json,'application/json');status('Editable BrandKit project download started.');}
  async function importProject(file){
    if(!file)return;
    try{
      if(file.size>A.limits.project)throw new Error('Project file is too large.');
      const data=A.normalize(JSON.parse(await file.text()));
      // Ensure imported logo assets actually decode before replacing the workspace.
      for(const asset of [...['primaryLogo','reverseLogo','markLogo','monoLogo'].map(k=>data[k]),...data.pages.flatMap(p=>[p.image1,p.image2,p.image3])].filter(Boolean)){const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(new Error('Imported artwork could not be rendered.'));image.src=asset.data;});}
      state=data;if(simple)step=0;current=0;overview=false;syncForm();initPageList();render();record();fontReady=loadFonts();await fontReady;
      if(simple)showStep(0,false);
      if(!(state.headingFile&&!fontLoadResult.heading||state.bodyFile&&!fontLoadResult.body))status('BrandKit project restored.');
    }catch(e){status('Import failed: '+e.message,true);}
  }
  async function printProject(){
    const range=$('print-range').value;$('export-dialog').close();
    $('print').disabled=true;status('Preparing '+(range==='all'?state.pages.length:'one')+' page(s). In the print dialog, select Save as PDF.');
    try{
      await fontReady;await document.fonts.ready;render(range==='all'?'all':'current');
      await Promise.all(Array.from($('document').querySelectorAll('img')).map(img=>img.decode().catch(()=>{})));
      window.print();
    }finally{$('print').disabled=false;render();}
  }
  async function exportHtml(){
    const range=$('print-range').value;
    try{
      await fontReady;await document.fonts.ready;render(range==='all'?'all':'current');
      const css=[...document.styleSheets].flatMap(sheet=>{try{return [...sheet.cssRules].map(r=>r.cssText);}catch{return [];}}).join('\n');
      const fonts=[['headingFile','BrandKitHeading'],['bodyFile','BrandKitBody']].filter(([k])=>state[k]).map(([k,n])=>'@font-face{font-family:'+n+';src:url("'+state[k].data+'");}').join('\n');
      const print=$('print-format').textContent;
      const content=$('document').outerHTML.replace(' tabindex="0"','');
      const notices="<!--\nCopyright 2020 The Inter Project Authors (https://github.com/rsms/inter)\n\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\nThis license is copied below, and is also available with a FAQ at:\nhttps://openfontlicense.org\n\n\n-----------------------------------------------------------\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\n-----------------------------------------------------------\n\nPREAMBLE\nThe goals of the Open Font License (OFL) are to stimulate worldwide\ndevelopment of collaborative font projects, to support the font creation\nefforts of academic and linguistic communities, and to provide a free and\nopen framework in which fonts may be shared and improved in partnership\nwith others.\n\nThe OFL allows the licensed fonts to be used, studied, modified and\nredistributed freely as long as they are not sold by themselves. The\nfonts, including any derivative works, can be bundled, embedded, \nredistributed and/or sold with any software provided that any reserved\nnames are not used by derivative works. The fonts and derivatives,\nhowever, cannot be released under any other type of license. The\nrequirement for fonts to remain under this license does not apply\nto any document created using the fonts or their derivatives.\n\nDEFINITIONS\n\"Font Software\" refers to the set of files released by the Copyright\nHolder(s) under this license and clearly marked as such. This may\ninclude source files, build scripts and documentation.\n\n\"Reserved Font Name\" refers to any names specified as such after the\ncopyright statement(s).\n\n\"Original Version\" refers to the collection of Font Software components as\ndistributed by the Copyright Holder(s).\n\n\"Modified Version\" refers to any derivative made by adding to, deleting,\nor substituting -- in part or in whole -- any of the components of the\nOriginal Version, by changing formats or by porting the Font Software to a\nnew environment.\n\n\"Author\" refers to any designer, engineer, programmer, technical\nwriter or other person who contributed to the Font Software.\n\nPERMISSION & CONDITIONS\nPermission is hereby granted, free of charge, to any person obtaining\na copy of the Font Software, to use, study, copy, merge, embed, modify,\nredistribute, and sell modified and unmodified copies of the Font\nSoftware, subject to the following conditions:\n\n1) Neither the Font Software nor any of its individual components,\nin Original or Modified Versions, may be sold by itself.\n\n2) Original or Modified Versions of the Font Software may be bundled,\nredistributed and/or sold with any software, provided that each copy\ncontains the above copyright notice and this license. These can be\nincluded either as stand-alone text files, human-readable headers or\nin the appropriate machine-readable metadata fields within text or\nbinary files as long as those fields can be easily viewed by the user.\n\n3) No Modified Version of the Font Software may use the Reserved Font\nName(s) unless explicit written permission is granted by the corresponding\nCopyright Holder. This restriction only applies to the primary font name as\npresented to the users.\n\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\nSoftware shall not be used to promote, endorse or advertise any\nModified Version, except to acknowledge the contribution(s) of the\nCopyright Holder(s) and the Author(s) or with their explicit written\npermission.\n\n5) The Font Software, modified or unmodified, in part or in whole,\nmust be distributed entirely under this license, and must not be\ndistributed under any other license. The requirement for fonts to\nremain under this license does not apply to any document created\nusing the Font Software.\n\nTERMINATION\nThis license becomes null and void if any of the above conditions are\nnot met.\n\nDISCLAIMER\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\nOTHER DEALINGS IN THE FONT SOFTWARE.\n\nCopyright 2022 The Unbounded Project Authors (https://github.com/googlefonts/unbounded)\n\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\nThis license is copied below, and is also available with a FAQ at:\nhttps://openfontlicense.org\n\n\n-----------------------------------------------------------\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\n-----------------------------------------------------------\n\nPREAMBLE\nThe goals of the Open Font License (OFL) are to stimulate worldwide\ndevelopment of collaborative font projects, to support the font creation\nefforts of academic and linguistic communities, and to provide a free and\nopen framework in which fonts may be shared and improved in partnership\nwith others.\n\nThe OFL allows the licensed fonts to be used, studied, modified and\nredistributed freely as long as they are not sold by themselves. The\nfonts, including any derivative works, can be bundled, embedded, \nredistributed and/or sold with any software provided that any reserved\nnames are not used by derivative works. The fonts and derivatives,\nhowever, cannot be released under any other type of license. The\nrequirement for fonts to remain under this license does not apply\nto any document created using the fonts or their derivatives.\n\nDEFINITIONS\n\"Font Software\" refers to the set of files released by the Copyright\nHolder(s) under this license and clearly marked as such. This may\ninclude source files, build scripts and documentation.\n\n\"Reserved Font Name\" refers to any names specified as such after the\ncopyright statement(s).\n\n\"Original Version\" refers to the collection of Font Software components as\ndistributed by the Copyright Holder(s).\n\n\"Modified Version\" refers to any derivative made by adding to, deleting,\nor substituting -- in part or in whole -- any of the components of the\nOriginal Version, by changing formats or by porting the Font Software to a\nnew environment.\n\n\"Author\" refers to any designer, engineer, programmer, technical\nwriter or other person who contributed to the Font Software.\n\nPERMISSION & CONDITIONS\nPermission is hereby granted, free of charge, to any person obtaining\na copy of the Font Software, to use, study, copy, merge, embed, modify,\nredistribute, and sell modified and unmodified copies of the Font\nSoftware, subject to the following conditions:\n\n1) Neither the Font Software nor any of its individual components,\nin Original or Modified Versions, may be sold by itself.\n\n2) Original or Modified Versions of the Font Software may be bundled,\nredistributed and/or sold with any software, provided that each copy\ncontains the above copyright notice and this license. These can be\nincluded either as stand-alone text files, human-readable headers or\nin the appropriate machine-readable metadata fields within text or\nbinary files as long as those fields can be easily viewed by the user.\n\n3) No Modified Version of the Font Software may use the Reserved Font\nName(s) unless explicit written permission is granted by the corresponding\nCopyright Holder. This restriction only applies to the primary font name as\npresented to the users.\n\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\nSoftware shall not be used to promote, endorse or advertise any\nModified Version, except to acknowledge the contribution(s) of the\nCopyright Holder(s) and the Author(s) or with their explicit written\npermission.\n\n5) The Font Software, modified or unmodified, in part or in whole,\nmust be distributed entirely under this license, and must not be\ndistributed under any other license. The requirement for fonts to\nremain under this license does not apply to any document created\nusing the Font Software.\n\nTERMINATION\nThis license becomes null and void if any of the above conditions are\nnot met.\n\nDISCLAIMER\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\nOTHER DEALINGS IN THE FONT SOFTWARE.\n\n-->";
      const doc='<!doctype html>'+notices+'<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;;style-src &apos;unsafe-inline&apos;;img-src data:;font-src data:"><title>'+brand()+' · Brand guidelines</title><style>'+css+'\n'+fonts+'\n'+print+'\n@media screen{body{padding:20px;background:#F5F5F5}.document{max-width:1200px;margin:auto}.sheet-frame{margin:0 0 18px}}</style></head><body>'+content+'</body></html>';
      download(B.slug(state.name)+'-brand-book.html',doc,'text/html');status('Standalone HTML book download started. Assets are included; share carefully.');
    }catch(e){status('HTML export failed: '+e.message,true);}finally{render();}
  }
  // History keeps immutable snapshots; large artwork strings are shared by structured cloning.
  let history=[],redoStack=[],queued=null,dirty=false;
  function historyUI(){$('undo').disabled=history.length<2&&!dirty;$('redo').disabled=!redoStack.length;}
  function record(){clearTimeout(queued);dirty=false;history.push(structuredClone(state));if(history.length>16)history.shift();redoStack=[];historyUI();}
  function edit(){dirty=true;redoStack=[];clearTimeout(queued);queued=setTimeout(record,450);historyUI();}
  function flush(){if(dirty)record();}
  function restore(snapshot){state=structuredClone(snapshot);current=Math.min(current,state.pages.length-1);syncForm();initPageList();render();fontReady=loadFonts();historyUI();}
  function undo(){flush();if(history.length<2)return;redoStack.push(history.pop());restore(history.at(-1));status('Undid last edit.');}
  function redo(){if(!redoStack.length)return;const snapshot=redoStack.pop();history.push(snapshot);restore(snapshot);status('Redid last edit.');}
  function movePage(from,to){if(from===to||to<0||to>=state.pages.length)return;flush();const [p]=state.pages.splice(from,1);state.pages.splice(to,0,p);current=to;initPageList();syncPage();render();record();status('Page reordered.');}
  function changePageList(){overview=false;initPageList();syncPage();render();record();}
  function syncDesign(){
    document.querySelectorAll('[data-setting]').forEach(el=>{const val=state.settings[el.dataset.setting];if(el.type==='checkbox')el.checked=val;else el.value=val;const out=$(el.dataset.setting+'-value');if(out)out.value=val;});
    $('chapters').value=state.chapters.join(', ');$('chapter-list').innerHTML=state.chapters.map(c=>'<option value="'+esc(c)+'"></option>').join('');
  }
  const hints={construction:'Upload your approved blueprint or vector construction diagram. Without it, the grid is illustrative.',image:'Upload an image or mockup. Full bleed fills the canvas.',split:'Upload a mockup, campaign photograph or brand application.',gallery:'Upload up to three images for a portfolio-style grid.',campaign:'Optional artwork beside your editable campaign headline.',custom:'Add editorial text, or upload an image to use a split layout.',canvas:'Use the Canvas layers controls below, or drag individual elements on the page.',lockup:'Select the logo variant to display.',typeSpec:'Select heading or body typeface to create a dedicated specimen.'};
  function syncPage(){
    const p=state.pages[current];document.querySelectorAll('[data-page-field]').forEach(el=>{el.value=p[el.dataset.pageField];const out=$('page-'+el.dataset.pageField+'-value');if(out)out.value=el.value;});
    $('selected-page-meta').textContent='Page '+(current+1)+' of '+state.pages.length+' · '+A.templates[p.type];$('template-hint').textContent=hints[p.type]||'Choose another template for dedicated image layouts, logo specimens and more.';
    const mock=isMock(p.type),textile=mock&&!scenes[p.type][3];
    document.querySelector('[data-page-field="layout"] option[value="full"]').textContent=mock?'Scene only':'Full bleed';
    $('mock-controls').hidden=!mock;
    $('placement').hidden=!textile;
    $('mock-text').hidden=!mock||textile;
    $('page-assets').hidden=mock;
    if(mock){
      const [,,,name,detail]=scenes[p.type];
      $('print-name-label').textContent=name;
      $('print-detail-label').textContent=detail;
      $('detail-label').hidden=!detail;
      $('mock-text').hidden=textile||!!p.image1&&['wall','card'].includes(p.type);
      $('mock-help').textContent=p.type==='badge'?'Add a portrait or keep the brand initial.':textile?'The brand logo is linked. Upload a graphic to replace it on this page. Use transparent artwork for single-color printing.':'Upload finished artwork to replace the automatic design on this page.';
      $('template-hint').textContent='Select a logo variant or use Scene only to hide the text column.';
    }
    for(const key of ['typeChoice','motif','align'])document.querySelector('[data-page-field="'+key+'"]').closest('label').hidden=mock;
    renderPageAssets();syncLayer();
  }
  function renderPageAssets(){
    const p=state.pages[current], count=isMock(p.type)?1:p.type==='gallery'?3:['construction','image','split','campaign','custom','canvas'].includes(p.type)?1:0;
    $('page-assets').replaceChildren();$('mock-assets').replaceChildren();
    for(let i=1;i<=count;i++){
      const key='image'+i,a=p[key],row=document.createElement('div');row.className='asset-row';
      row.innerHTML='<div class="asset-preview">'+(a?'<img src="'+esc(a.data)+'" alt="">':'Image '+i)+'</div><div class="asset-info"><b>Artwork '+i+'</b><small>'+esc(a?.name||'SVG, PNG, JPG or WebP')+'</small><button type="button" class="text-button">Upload</button> '+(a?'<button type="button" class="text-button muted">Remove</button>':'')+'</div><input type="file" accept=".svg,.png,.jpg,.jpeg,.webp" hidden>';
      const upload=row.querySelector('input');row.querySelector('button').onclick=()=>upload.click();upload.onchange=async()=>{const file=upload.files[0];if(!file)return;try{const asset=await assetFromFile(file,'logo');if(!state.pages.includes(p))return;flush();p[key]=asset;if(p.type==='canvas')p.layers.photo.visible=true;syncPage();render();record();status('Page artwork added.');}catch(e){status(e.message,true);}};
      if(a)row.querySelectorAll('button')[1].onclick=()=>{flush();p[key]=null;syncPage();render();record();};
      if(isMock(p.type))row.querySelector('b').textContent=scenes[p.type][5];
      $(isMock(p.type)?'mock-assets':'page-assets').append(row);
    }
  }
  function initExtras(){
    $('extra-colors').replaceChildren();
    state.extras.forEach((c,i)=>{const row=document.createElement('div');row.className='extra-color-row';row.innerHTML='<input type="color" aria-label="Extra color '+(i+1)+'" value="'+c.hex+'"><input aria-label="Extra color name '+(i+1)+'" maxlength="28" value="'+esc(c.name)+'"><input aria-label="Extra HEX '+(i+1)+'" maxlength="7" value="'+c.hex+'"><button class="square" aria-label="Remove color '+(i+1)+'">×</button>';const [picker,name,hex]=row.querySelectorAll('input');picker.oninput=()=>{c.hex=picker.value.toUpperCase();hex.value=c.hex;render();edit();};name.oninput=()=>{c.name=name.value;render();edit();};hex.onchange=()=>{if(B.validHex(hex.value)){c.hex=hex.value.toUpperCase();picker.value=c.hex;render();edit();}else{hex.value=c.hex;status('Enter a valid six-digit HEX value.',true);}};row.querySelector('button').onclick=()=>{flush();state.extras.splice(i,1);initExtras();render();record();};$('extra-colors').append(row);});
    $('add-color').disabled=state.extras.length>=A.limits.extraColors;
  }
  function highlightLayer(){document.querySelectorAll('#document .canvas-layer').forEach(el=>el.classList.toggle('selected-layer',el.dataset.layerName===selectedLayer));}
  function syncLayer(){
    const p=state.pages[current];$('layer-inspector').hidden=p.type!=='canvas';if(p.type!=='canvas')return;
    const l=p.layers[selectedLayer];$('layer-picker').value=selectedLayer;
    document.querySelectorAll('[data-layer]').forEach(el=>{if(el.type==='checkbox')el.checked=l[el.dataset.layer];else el.value=l[el.dataset.layer];const out=$('layer-'+el.dataset.layer+'-value');if(out)out.value=el.value;});
    highlightLayer();
  }
  function initLayers(){
    $('layer-picker').innerHTML=Object.entries(A.layerLabels).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
    $('layer-picker').onchange=()=>{selectedLayer=$('layer-picker').value;syncLayer();};
    document.querySelectorAll('[data-layer]').forEach(el=>el.addEventListener(el.type==='checkbox'||el.type==='number'||el.tagName==='SELECT'?'change':'input',()=>{
      const p=state.pages[current];if(p.type!=='canvas')return;const l=p.layers[selectedLayer],k=el.dataset.layer;let v=el.type==='checkbox'?el.checked:typeof l[k]==='number'?Number(el.value):el.value;
      if(typeof l[k]==='number'){if(!Number.isFinite(v)||el.value==='')return;if(el.hasAttribute('min'))v=Math.max(Number(el.min),Math.min(Number(el.max),v));}
      l[k]=v;if(k==='hex')l.color='custom';l.x=Math.max(0,Math.min(100-l.w,l.x));l.y=Math.max(0,Math.min(100-l.h,l.y));syncLayer();render();edit();
    }));
    $('reset-layer').onclick=()=>{flush();state.pages[current].layers[selectedLayer]=A.layersFresh()[selectedLayer];syncLayer();render();record();};
    const doc=$('document');
    doc.addEventListener('pointerdown',e=>{
      const layer=e.target.closest('.canvas-layer');if(!layer||overview||activePanel!=='page-settings'||state.pages[current].type!=='canvas'||e.button!==0)return;
      e.preventDefault();flush();selectedLayer=layer.dataset.layerName;const l=state.pages[current].layers[selectedLayer],r=layer.closest('.free-canvas').getBoundingClientRect();dragLayer={pointer:e.pointerId,startX:e.clientX,startY:e.clientY,x:l.x,y:l.y,w:r.width,h:r.height,el:layer,l,moved:false};doc.setPointerCapture(e.pointerId);syncLayer();
    });
    doc.addEventListener('pointermove',e=>{const d=dragLayer;if(!d||e.pointerId!==d.pointer)return;let dx=(e.clientX-d.startX)/d.w*100,dy=(e.clientY-d.startY)/d.h*100;if(Math.abs(dx)+Math.abs(dy)>.3)d.moved=true;if(!d.moved)return;d.l.x=Math.round(Math.max(0,Math.min(100-d.l.w,d.x+dx))*10)/10;d.l.y=Math.round(Math.max(0,Math.min(100-d.l.h,d.y+dy))*10)/10;d.el.style.left=d.l.x+'%';d.el.style.top=d.l.y+'%';syncLayer();});
    const stop=e=>{const d=dragLayer;if(!d||e.pointerId!==d.pointer)return;dragLayer=null;if(doc.hasPointerCapture(e.pointerId))doc.releasePointerCapture(e.pointerId);if(d.moved){record();render();status('Layer positioned.');}};
    doc.addEventListener('pointerup',stop);doc.addEventListener('pointercancel',stop);
  }
  function openLibrary(mock){
    const lib=$('template-library');
    lib.style.cssText=$('document').style.cssText;
    $('show-mockups').setAttribute('aria-pressed',String(mock));
    $('show-pages').setAttribute('aria-pressed',String(!mock));
    $('insert-set').hidden=!mock;
    $('insert-set').disabled=state.pages.length+8>A.limits.pages;
    $('library-note').textContent=mock?($('insert-set').disabled?'Adding all scenes requires eight available pages.':'Choose a scene to add after this page. Customize its artwork in Page.'):'Choose a layout to add after this page.';
    try{
      for(const b of lib.querySelectorAll('.template-card')){
        const t=b.dataset.type;
        b.hidden=isMock(t)!==mock;
        if(b.hidden)continue;
        const p=A.newPage(t);
        renderingPage=p;
        b.querySelector('.template-preview').innerHTML=mock?mockScene(p):'<div class="sheet-frame">'+page(1,p)+'</div>';
      }
    }finally{renderingPage=null;}
    if(!$('add-dialog').open)$('add-dialog').showModal();
    $('add-dialog').scrollTop=0;
  }
  function insertPages(types){
    if(state.pages.length+types.length>A.limits.pages)return;
    flush();
    const chapter=state.pages[current].chapter;
    state.pages.splice(current+1,0,...types.map(t=>A.newPage(t,isMock(t)?'Applications':chapter)));
    current++;$('add-dialog').close();changePageList();setPanel('page-settings');
    document.querySelector('.editor-scroll').scrollTop=0;
    status(types.length===1?'Page added.':'Added eight mockup pages.');
  }
  function initStudio(){
    $('variant-assets').innerHTML=[['markLogo','mark','Logo symbol'],['monoLogo','mono','Monochrome logo']].map(([key,id,label])=>'<div class="asset-row"><div class="asset-preview" id="'+id+'-logo-preview"></div><div class="asset-info"><b>'+label+'</b><small id="'+id+'-logo-name"></small><button class="text-button" type="button" data-upload="'+key+'">Upload</button> <button class="text-button muted" type="button" data-remove="'+key+'" hidden>Remove</button></div></div><input hidden type="file" id="'+key+'" data-asset="'+key+'" accept=".svg,.png,.jpg,.jpeg,.webp">').join('');
    $('format').innerHTML=Object.entries(A.formats).map(([k,v])=>'<option value="'+k+'">'+v.label+'</option>').join('');
    $('page-template').innerHTML=Object.entries(A.templates).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
    document.querySelectorAll('.color-choice').forEach(el=>{el.innerHTML=['auto','primary','secondary','ink','paper','accent','white','black','custom'].map(k=>'<option value="'+k+'">'+(k==='auto'?'Automatic':k.charAt(0).toUpperCase()+k.slice(1))+'</option>').join('');});
    for(const [k,v] of Object.entries(A.templates)){const button=document.createElement('button');button.className='template-card';button.dataset.type=k;button.innerHTML='<span class="template-preview" aria-hidden="true"><span class="template-icon template-'+k+'"><i></i><i></i><i></i></span></span><span>'+esc(v)+'</span>';button.onclick=()=>insertPages([k]);$('template-library').append(button);}
    document.querySelectorAll('[data-setting]').forEach(el=>{el.addEventListener(el.type==='checkbox'||el.tagName==='SELECT'||el.type==='number'?'change':'input',()=>{const key=el.dataset.setting,old=state.settings[key];let value=el.type==='checkbox'?el.checked:typeof old==='number'?Number(el.value):el.value;if(typeof old==='number'&&(!Number.isFinite(value)||el.value===''))return;if(typeof old==='number'&&el.hasAttribute('min')&&el.hasAttribute('max'))value=Math.max(Number(el.min),Math.min(Number(el.max),value));state.settings[key]=value;const out=$(key+'-value');if(out)out.value=value;render();edit();});});
    $('chapters').addEventListener('change',()=>{state.chapters=[...new Set($('chapters').value.split(',').map(x=>x.trim().slice(0,30)).filter(Boolean))].slice(0,12);syncDesign();render();edit();});
    document.querySelectorAll('[data-page-field]').forEach(el=>{el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{const p=state.pages[current],k=el.dataset.pageField;let val=typeof p[k]==='number'?Number(el.value):el.value;if(k==='label'&&val==='')val=A.templates[p.type];p[k]=val;const out=$('page-'+k+'-value');if(out)out.value=val;if(k==='customBg'){p.background='custom';document.querySelector('[data-page-field="background"]').value='custom';}if(k==='customFg'){p.foreground='custom';document.querySelector('[data-page-field="foreground"]').value='custom';}if(k==='type'){p.label=A.templates[val];if(isMock(val)){const preset=A.newPage(val);p.imageWidth=preset.imageWidth;p.logoChoice=preset.logoChoice;}syncPage();}if(['type','label','chapter'].includes(k))initPageList();render();edit();});});
    $('new-book').onclick=()=>$('new-dialog').showModal();$('close-new').onclick=()=>$('new-dialog').close();document.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>{if(!confirm('Start a new book? You can undo this or restore a saved project.'))return;flush();state=A.book(b.dataset.book);current=0;overview=false;syncForm();initPageList();render();record();fontReady=loadFonts();$('new-dialog').close();setPanel('identity');status('New brand book created.');});
    $('add-page').onclick=$('show-pages').onclick=()=>openLibrary(false);
    $('mock-button').onclick=$('show-mockups').onclick=()=>openLibrary(true);
    $('insert-set').onclick=()=>insertPages(Object.keys(A.mockups));
    $('reset-print').onclick=()=>{flush();Object.assign(spec(),{printX:0,printY:0,printSize:100,printTone:'auto'});syncPage();render();record();};
    $('close-add').onclick=()=>$('add-dialog').close();
    $('edit-page').onclick=()=>{setPanel('page-settings');syncPage();};
    $('duplicate-page').onclick=()=>{flush();if(state.pages.length>=A.limits.pages)return;const copy=structuredClone(state.pages[current]);copy.label=(copy.label+' copy').slice(0,48);state.pages.splice(++current,0,copy);changePageList();};
    $('delete-page').onclick=()=>{if(state.pages.length===1||!confirm('Delete '+state.pages[current].label+'? You can undo this.'))return;flush();state.pages.splice(current,1);current=Math.max(0,current-1);changePageList();};
    $('move-left').onclick=()=>movePage(current,current-1);$('move-right').onclick=()=>movePage(current,current+1);
    $('grid-view').onclick=$('top-overview').onclick=()=>{overview=!overview;render();};
    $('document').onclick=e=>{if(overview){const frame=e.target.closest('.sheet-frame');if(frame)navigate(Number(frame.dataset.index));}};
    $('reset-page').onclick=()=>{flush();const p=state.pages[current],defaults=A.newPage(p.type,p.chapter);for(const k of ['background','foreground','customBg','customFg','align','layout','margin','headingScale','bodyScale','logoScale','motif','header','footer','imageFit','imagePosition','imageWidth','logoChoice','typeChoice','printSize','printX','printY','printTone'])p[k]=defaults[k];syncPage();render();record();};
    $('add-color').onclick=()=>{flush();if(state.extras.length>=A.limits.extraColors)return;state.extras.push({name:'Color '+(state.extras.length+1),hex:'#808080'});initExtras();render();record();};
    $('undo').onclick=undo;$('redo').onclick=redo;
    $('print').onclick=()=>$('export-dialog').showModal();$('close-export').onclick=()=>$('export-dialog').close();$('pdf-export').onclick=printProject;$('html-export').onclick=exportHtml;
    initLayers();
    $('css-export').onclick=()=>download(B.slug(state.name)+'.css',A.paletteCss(state),'text/css');
    $('gpl-export').onclick=()=>download(B.slug(state.name)+'.gpl',A.paletteGpl(state),'text/plain');
    $('json-export').onclick=()=>download(B.slug(state.name)+'-palette.json',JSON.stringify(A.colorList(state),null,2),'application/json');
  }
  initStudio();
  for(const key of Object.keys(B.fields))$(key).addEventListener('input',e=>{state[key]=e.target.value;render();edit();});
  document.querySelectorAll('.editor-tabs button').forEach(b=>b.addEventListener('click',()=>setPanel(b.dataset.panel)));
  document.querySelectorAll('[data-upload]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.upload).click()));
  document.querySelectorAll('[data-asset]').forEach(i=>i.addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(f){flush();await handleAsset(i.dataset.asset,f);record();}}));
  document.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{flush();const key=b.dataset.remove;state[key]=null;render();if(key.endsWith('File'))fontReady=loadFonts();record();status('Asset removed from workspace.');}));
  $('prev').addEventListener('click',()=>navigate(current-1));$('next').addEventListener('click',()=>navigate(current+1));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const focusView=$('focus-view');
  focusView.onclick=()=>{
    const on=document.body.classList.toggle('focused');
    focusView.setAttribute('aria-pressed',String(on));
    focusView.textContent=on?'Exit focus':'Focus';
    document.querySelector('.preview-top').scrollIntoView({block:'nearest'});
    requestAnimationFrame(checkOverflow);
  };
  $('scrub').oninput=e=>navigate(+e.target.value-1);
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return;
    if(e.key==='Escape'&&document.body.classList.contains('focused')){focusView.click();return;}
    if(e.target.closest('input,textarea,select,[contenteditable],.editor-tabs')||e.shiftKey)return;
    if(e.key.toLowerCase()==='f'&&!e.repeat)focusView.click();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();navigate(current+(e.key==='ArrowLeft'?-1:1));
    }
  });
  const stage=document.querySelector('.canvas-wrap');
  let frame;
  document.addEventListener('pointermove',e=>{
    if(reduced.matches||e.pointerType!=='mouse'||frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const rect=stage.getBoundingClientRect();
      stage.style.setProperty('--mx',e.clientX-rect.left+'px');
      stage.style.setProperty('--my',e.clientY-rect.top+'px');
    });
  },{passive:true});
  document.fonts.ready.then(checkOverflow);

  $('export').addEventListener('click',save);$('import').addEventListener('click',()=>$('project-file').click());
  $('project-file').addEventListener('change',e=>{const file=e.target.files[0];e.target.value='';flush();importProject(file);});
  $('reset').addEventListener('click',()=>{if(!confirm('Reset this workspace to the sample brand? Save your project first if needed.'))return;flush();state=A.fresh();current=0;overview=false;syncForm();initPageList();render();record();fontReady=loadFonts();status('Sample brand restored.');});
  window.addEventListener('beforeprint',()=>{if(!$('document').classList.contains('printing'))render('all');});
  window.addEventListener('afterprint',()=>render());
  // Both views edit the same project, page index and undo history.
  const guideSteps=['brand','scenes','download'];
  const fields={name:'easy-name',tagline:'easy-tagline'};
  const guideColors=['easy-primary','easy-secondary'];
  const stepButtons=[...$('steps').querySelectorAll('button')];
  const sceneButtons=new Map();
  let lastLogo, galleryDirty=true;
  function showStep(index,focus=true){
    step=index;
    for(const [i,key] of guideSteps.entries()){
      $('guide-'+key).hidden=i!==step;
      stepButtons[i].setAttribute('aria-current',i===step?'step':'false');
    }
    $('quick-back').hidden=step===0;
    $('quick-next').hidden=step===2;
    $('quick-next').textContent=step===0?'Choose mockups →':'Review & download →';
    $('quick-status').textContent='';
    if(step===1)galleryDirty=true;
    if(step===0&&focus){const i=state.pages.findIndex(p=>p.type==='cover');if(i>=0)navigate(i);}
    syncGuide();
    if(focus){
      $('guide-'+guideSteps[step]).querySelector('h1').focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }
  function setMode(enabled){
    if(document.body.classList.contains('focused'))focusView.click();
    flush();simple=enabled;overview=false;
    document.body.classList.toggle('simple',simple);
    $('mode-toggle').textContent=simple?'Advanced editor':'Simple mode';
    $('import').textContent=simple?'Open project':'Import project';
    if(simple){setPanel('identity');showStep(state.name.trim()?step:0,false);}
    else{setPanel(isMock(spec().type)?'page-settings':'identity');document.querySelector('.editor-scroll').scrollTop=0;}
    syncForm();render();window.scrollTo(0,0);
  }
  function syncGuide(){
    for(const [key,id] of Object.entries(fields))if($(id).value!==state[key])$(id).value=state[key];
    guideColors.forEach((id,i)=>{if($(id).value.toUpperCase()!==state.colors[i])$(id).value=state.colors[i];});
    const asset=state.primaryLogo;
    if(lastLogo!==asset){
      lastLogo=asset;
      $('quick-clear').hidden=!asset;
      $('quick-logo-title').textContent=asset?'Change logo':'Upload your logo';
      $('quick-symbol').textContent=asset?'':'↑';
      if(asset){const im=new Image();im.alt='';im.src=asset.data;$('quick-symbol').append(im);}
    }
    $('document-heading').textContent=overview?'All pages':spec().label;
    $('quick-count').textContent=state.pages.length+(state.pages.length===1?' page':' pages')+' · Check the preview before downloading.';
    if(!$('quick-pages').childElementCount){
      state.pages.forEach((p,i)=>{
        const btn=document.createElement('button');btn.textContent=p.label;
        btn.onclick=()=>navigate(i);$('quick-pages').append(btn);
      });
    }
    [...$('quick-pages').children].forEach((btn,i)=>{
      btn.setAttribute('aria-current',!overview&&current===i?'page':'false');
      if(i===current&&!overview){
        const rail=$('quick-pages'),box=rail.getBoundingClientRect(),rect=btn.getBoundingClientRect();
        if(rect.right>box.right||rect.left<box.left)rail.scrollLeft+=rect.left-box.left-12;
      }
    });
    if(step!==1)return;
    const holder=$('quick-scenes');
    if(galleryDirty)holder.style.cssText=$('document').style.cssText;
    for(const [t,btn] of sceneButtons){
      const page=state.pages.find(p=>p.type===t);
      btn.setAttribute('aria-pressed',String(!!page));
      btn.disabled=page?state.pages.length===1:state.pages.length>=A.limits.pages;
      if(galleryDirty){
        try{renderingPage=page||A.newPage(t);btn.querySelector('.quick-shot').innerHTML=mockScene(renderingPage);}
        finally{renderingPage=null;}
      }
    }
    galleryDirty=false;
  }
  function toggleScene(type){
    const index=state.pages.findIndex(p=>p.type===type);
    if(index>=0){
      if(state.pages.length<=1)return;
      const page=state.pages[index];
      if(JSON.stringify(page)!==JSON.stringify(A.newPage(type,'Applications'))&&!confirm('Remove “'+page.label+'” from your book? You can undo this.'))return;
      flush();state.pages.splice(index,1);
      current=Math.max(0,current-(index<=current?1:0));
    }else{
      if(state.pages.length>=A.limits.pages)return;
      flush();state.pages.push(A.newPage(type,'Applications'));current=state.pages.length-1;
    }
    galleryDirty=true;changePageList();
    $('quick-status').textContent=A.mockups[type]+(index>=0?' removed.':' added.');
  }
  for(const [type,name] of Object.entries(A.mockups)){
    const button=document.createElement('button');
    button.innerHTML='<span class="quick-shot" aria-hidden="true"></span><span>'+esc(name)+'</span>';
    button.onclick=()=>toggleScene(type);sceneButtons.set(type,button);$('quick-scenes').append(button);
  }
  for(const [key,id] of Object.entries(fields)){
    $(id).oninput=()=>{
      $(key).value=$(id).value;$(key).dispatchEvent(new Event('input'));
    };
  }
  guideColors.forEach((id,i)=>{
    $(id).oninput=()=>{
      const field=$('color-'+i);field.value=$(id).value;field.dispatchEvent(new Event('input'));
    };
  });
  $('quick-upload').onclick=()=>$('primaryLogo').click();
  $('quick-clear').onclick=()=>document.querySelector('[data-remove="primaryLogo"]').click();
  $('mode-toggle').onclick=()=>setMode(!simple);
  function goToStep(i){
    if(i>0&&!state.name.trim()){
      showStep(0);$('easy-name').focus();status('Enter your brand name to continue.',true);return;
    }
    showStep(i);
  }
  stepButtons.forEach((btn,i)=>btn.onclick=()=>goToStep(i));
  $('quick-next').onclick=()=>goToStep(step+1);
  $('quick-back').onclick=()=>goToStep(step-1);
  $('quick-save').onclick=save;
  $('quick-web').onclick=()=>{$('print-range').value='all';exportHtml();};
  $('quick-pdf').onclick=()=>{$('print-range').value='all';printProject();};

  initColorFields();initPageList();syncForm();render();record();
  setMode(simple);
  if(location.hash==='#mockups')openLibrary(true);
  document.fonts.load('700 24px "Druk Wide Medium"').then(faces=>{
    if(faces.length){drukAvailable=true;render();}
  }).catch(()=>{ /* Inter is bundled for devices without Druk. */ });
})();
