(function () {
  'use strict';
  const $=id=>document.getElementById(id), B=BrandKit, esc=B.escape;
  const pages=['Cover','Brand story','Logo system','Color palette','Typography','Visual language','Logo usage','Voice & contact'];
  let state=B.fresh(), current=0, activePanel='identity', fontRevision=0, fontFaces=[], fontReady=Promise.resolve(), fontLoadResult={heading:false,body:false};
  const text=(key,fallback='')=>esc(state[key]||fallback);
  const brand=()=>text('name','Untitled brand');
  function status(message,error=false){$('status').textContent=message;$('status').classList.toggle('error',error);}
  function fontStack(name,fallback){const safe=String(name||'').replace(/[^a-zA-Z0-9 _-]/g,'').trim();return safe?'"'+safe+'", '+fallback:fallback;}
  function logo(asset,options={}){
    const choice=asset==='reverse'?(state.reverseLogo||state.primaryLogo):state.primaryLogo;
    return choice?'<img class="logo-image" src="'+esc(choice.data)+'" alt="'+brand()+' logo">':'<span class="mock-wordmark">'+brand()+'</span>';
  }
  function lightLogo(){return logo('primary');}
  function darkLogo(){return logo('reverse');}
  function contextualLogo(color){return B.ink(color)==='#FFFFFF'?darkLogo():lightLogo();}
  function page(number,title,content,extra=''){
    return '<article class="sheet '+extra+(current===number-1?' current':'')+'" data-page="'+(number-1)+'" aria-label="Page '+number+': '+esc(title)+'">'+
      '<header class="sheet-header"><strong>'+brand()+'</strong><span>'+esc(title)+'</span></header><div class="sheet-content">'+content+'</div>'+
      '<footer class="sheet-footer"><span>Brand identity guidelines · V'+text('version','1.0')+'</span><span>'+String(number).padStart(2,'0')+' / 08</span></footer></article>';
  }
  function title(t){return '<h2 class="sheet-title">'+esc(t)+'</h2>';}
  function cover(){
    return '<div class="cover-top"><div class="cover-logo">'+contextualLogo(state.colors[0])+'</div><span class="label-copy">'+text('industry','Brand identity')+'</span></div>'+
      '<div class="hero-shape" aria-hidden="true"></div><div><h1 class="cover-title">Brand identity<br>guidelines.</h1><p class="cover-sub" style="margin-top:1.8cqw">'+text('tagline','')+'</p></div>';
  }
  function story(){
    const traits=String(state.personality||'').split(',').map(x=>x.trim()).filter(Boolean).slice(0,5).map(x=>'<span class="trait">'+esc(x)+'</span>').join('');
    return title('Who we are.')+'<div class="story-grid"><div><p class="label-copy" style="margin-bottom:1.1cqw">Introduction</p><p class="body-copy">'+text('story','Describe your brand and what makes it distinctive.')+'</p><div class="traits">'+traits+'</div></div><section class="mission"><p class="label-copy">Our mission</p><h3>'+text('mission','Describe your mission.')+'</h3></section></div>';
  }
  function logoSystem(){
    return title('Logo system.')+'<div class="logo-panel-grid"><div class="logo-panel"><span class="label-copy">Primary · Light background</span><div class="logo-display">'+lightLogo()+'</div><span class="small-copy">Original artwork</span></div><div class="logo-panel dark-panel"><span class="label-copy">Reverse · Dark background</span><div class="logo-display">'+darkLogo()+'</div><span class="small-copy">'+(state.reverseLogo?'Reverse artwork':state.primaryLogo?'Primary artwork · reverse file not supplied':'Sample reverse wordmark')+'</span></div></div><p class="small-copy logo-description">'+text('logoGuidance','Keep the logo clear and consistent across applications.')+'</p>';
  }
  function palette(){
    const swatches=state.colors.map((color,i)=>'<div class="swatch" style="background:'+color+';color:'+B.ink(color)+'"><small>'+esc(B.roles[i])+'</small><div><div class="swatch-name">'+esc(state.colorNames[i]||B.roles[i])+'</div><div class="color-data">'+color+'<br>RGB '+B.rgb(color).join(' / ')+'</div></div></div>').join('');
    const ratio=B.contrast(state.colors[2],state.colors[3]);
    return title('Color palette.')+'<div class="swatches">'+swatches+'</div><div class="palette-note"><p class="small-copy">Use the primary color for recognition, secondary colors for depth, and the neutral pairing for legible communication. Confirm production conversions with your print provider.</p><div><span class="label-copy">Ink on paper</span><p class="body-copy" style="font-weight:700">'+ratio.toFixed(2)+':1</p><span class="small-copy">'+(ratio>=4.5?'Meets 4.5:1 normal-text target':'Below 4.5:1 normal-text target')+'</span></div></div>';
  }
  function typography(){
    return title('Typography.')+'<div class="typography-grid"><div class="type-tile heading-spec"><span class="label-copy">Primary · display</span><div class="specimen">Aa</div><h3>'+text('primaryFont','Heading typeface')+'</h3><p class="alphabet">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 !?&amp;</p></div><div class="type-tile body-spec"><span class="label-copy">Secondary · text</span><div class="specimen">Aa</div><h3>'+text('secondaryFont','Body typeface')+'</h3><p class="alphabet">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 !?&amp;</p></div></div><p class="small-copy type-footer">Use the display typeface for headlines and hierarchy. Use the secondary typeface for supporting information and longer passages.</p>';
  }
  function graphics(){
    return title('Visual language.')+'<div class="graphic-grid"><div class="poster"><div class="logo-display">'+contextualLogo(state.colors[0])+'</div><h3>'+text('headline','Your example headline.')+'</h3><span class="label-copy">'+text('tagline','')+'</span><div class="poster-shape" aria-hidden="true"></div></div><div class="graphic-right"><div class="card-example"><div class="logo-display">'+darkLogo()+'</div><p class="small-copy">'+text('contact','Contact information')+'</p></div><div class="pattern-example"><div class="pattern" aria-hidden="true"></div><p class="label-copy">Graphic motif<br>Color + form</p></div></div></div><p class="small-copy" style="margin-top:1.2cqw">Illustrative applications: campaign layout, stationery and a geometric brand motif.</p>';
  }
  function usage(){
    const mark=lightLogo();
    return title('Use it consistently.')+'<div class="usage-grid"><div class="usage-tile clearspace"><span class="rule-tag">DO</span><div class="logo-display">'+mark+'</div><div><b class="label-copy">Maintain clear space</b><p class="usage-caption">Give the original artwork room to breathe.</p></div></div><div class="usage-tile bad wrong-stretch"><span class="rule-tag">DON’T</span><div class="logo-display">'+mark+'</div><div><b class="label-copy">Distort proportions</b><p class="usage-caption">Scale proportionally; never stretch.</p></div></div><div class="usage-tile bad wrong-rotate"><span class="rule-tag">DON’T</span><div class="logo-display">'+mark+'</div><div><b class="label-copy">Rotate the mark</b><p class="usage-caption">Maintain its approved orientation.</p></div></div></div><p class="small-copy" style="margin-top:1.5cqw">The examples illustrate general principles. Define exact minimum sizes and clear-space units for your own logo before production use.</p>';
  }
  function voice(){
    return title('Speak with purpose.')+'<div class="voice-grid"><div><p class="label-copy" style="margin-bottom:1.1cqw">Tone of voice</p><p class="body-copy">'+text('voiceText','Describe your tone of voice.')+'</p><h3 class="voice-quote" style="margin-top:2.1cqw">“'+text('headline','Your example headline.')+'”</h3></div><div class="contact-card"><span class="label-copy">Brand ownership</span><h3>'+brand()+'</h3><p>Prepared by '+text('designer','Brand identity team')+'<br>'+text('contact','Your contact details')+'</p></div></div>';
  }
  const contentFns=[cover,story,logoSystem,palette,typography,graphics,usage,voice];
  function render(){
    const doc=$('document');
    const cssNames=['primary','secondary','ink','paper','accent'];
    cssNames.forEach((n,i)=>{doc.style.setProperty('--'+n,state.colors[i]);doc.style.setProperty('--on-'+n,B.ink(state.colors[i]));});
    doc.style.setProperty('--head-font',fontLoadResult.heading&&state.headingFile?'"BrandKitHeading", Arial, sans-serif':fontStack(state.primaryFont,'Arial, sans-serif'));
    doc.style.setProperty('--body-font',fontLoadResult.body&&state.bodyFile?'"BrandKitBody", Georgia, serif':fontStack(state.secondaryFont,'Georgia, serif'));
    doc.innerHTML=pages.map((p,i)=>page(i+1,p,contentFns[i](),i===0?'cover':'')).join('');
    $('document-heading').textContent=state.name||'Untitled brand';
    updatePage();
    updateAssetPreviews();
  }
  function updatePage(){
    document.querySelectorAll('.sheet').forEach((node,i)=>{node.classList.toggle('current',i===current);node.setAttribute('aria-hidden',String(i!==current));});
    document.querySelectorAll('.page-button').forEach((button,i)=>{button.classList.toggle('active',i===current);button.setAttribute('aria-current',i===current?'page':'false');});
    $('page-counter').textContent=String(current+1).padStart(2,'0')+' / '+String(pages.length).padStart(2,'0');
    $('prev').disabled=current===0;$('next').disabled=current===pages.length-1;
  }
  function navigate(n){current=Math.max(0,Math.min(pages.length-1,n));updatePage();}
  function initPageList(){
    $('page-list').className='page-list';
    pages.forEach((name,i)=>{const button=document.createElement('button');button.type='button';button.className='page-button';button.innerHTML='<span class="page-number">'+String(i+1).padStart(2,'0')+'</span><span>'+esc(name)+'</span>';button.addEventListener('click',()=>navigate(i));$('page-list').append(button);});
  }
  function setPanel(id){
    activePanel=id;
    document.querySelectorAll('.settings-panel').forEach(x=>x.hidden=x.id!==id);
    document.querySelectorAll('.editor-tabs .tab').forEach(x=>{x.classList.toggle('active',x.dataset.panel===id);x.setAttribute('aria-pressed',String(x.dataset.panel===id));});
  }
  function initColorFields(){
    B.roles.forEach((role,i)=>{
      const row=document.createElement('div');row.className='color-row';
      row.innerHTML='<input type="color" id="color-'+i+'" aria-label="'+role+' color"><label><span class="color-role">'+role+'</span><input maxlength="28" id="color-name-'+i+'" aria-label="'+role+' color name"></label><label><span class="color-role">HEX</span><input maxlength="7" id="color-hex-'+i+'" aria-label="'+role+' HEX value"></label>';
      $('color-fields').append(row);
      $('color-'+i).addEventListener('input',e=>{state.colors[i]=e.target.value.toUpperCase();$('color-hex-'+i).value=state.colors[i];render();});
      $('color-name-'+i).addEventListener('input',e=>{state.colorNames[i]=e.target.value;render();});
      $('color-hex-'+i).addEventListener('change',e=>{const value=e.target.value.trim();const normalized=value.startsWith('#')?value:'#'+value;if(!B.validHex(normalized)){e.target.value=state.colors[i];status('Enter a valid six-digit HEX color.',true);return;}state.colors[i]=normalized.toUpperCase();e.target.value=state.colors[i];$('color-'+i).value=state.colors[i];render();status('Palette updated.');});
    });
  }
  function syncForm(){
    for(const key of Object.keys(B.fields))$(key).value=state[key];
    state.colors.forEach((c,i)=>{$('color-'+i).value=c;$('color-hex-'+i).value=c;$('color-name-'+i).value=state.colorNames[i];});
    updateAssetPreviews();
  }
  function updateAssetPreviews(){
    for(const [key,id,label] of [['primaryLogo','primary','Sample wordmark'],['reverseLogo','reverse','Optional light version']]){
      const box=$(id+'-logo-preview'),asset=state[key];
      box.replaceChildren();
      if(asset){const im=document.createElement('img');im.src=asset.data;im.alt=key==='primaryLogo'?'Primary logo':'Reverse logo';box.append(im);}else box.textContent=state.name||'Sample';
      $(id+'-logo-name').textContent=asset?.name||label;
      document.querySelector('[data-remove="'+key+'"]').hidden=!asset;
    }
    for(const [key,id,kind] of [['headingFile','heading','heading'],['bodyFile','body','body']]){
      const file=state[key];$(id+'-font-status').textContent=file?(fontLoadResult[kind]?file.name:'Pending or unsupported font'):'No local font file';
      document.querySelector('[data-remove="'+key+'"]').hidden=!file;
    }
  }
  function mimeFor(file,kind){
    const ext=file.name.split('.').pop().toLowerCase();
    return kind==='logo'?({svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp'}[ext]):({ttf:'font/ttf',otf:'font/otf',woff:'font/woff',woff2:'font/woff2'}[ext]);
  }
  async function assetFromFile(file,kind){
    if(!file||file.size>B.limits[kind])throw new Error('Choose a supported '+kind+' file up to 3 MB.');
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
  function save(){download(B.slug(state.name)+'.brandkit.json',JSON.stringify(state,null,2),'application/json');status('Editable BrandKit project download started.');}
  async function importProject(file){
    if(!file)return;
    try{
      if(file.size>B.limits.project)throw new Error('Project file is too large.');
      const data=B.normalize(JSON.parse(await file.text()));
      // Ensure imported logo assets actually decode before replacing the workspace.
      for(const key of ['primaryLogo','reverseLogo'])if(data[key]){const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(new Error('Imported logo could not be rendered.'));image.src=data[key].data;});}
      state=data;current=0;syncForm();render();fontReady=loadFonts();await fontReady;
      if(!(state.headingFile&&!fontLoadResult.heading||state.bodyFile&&!fontLoadResult.body))status('BrandKit project restored.');
    }catch(e){status('Import failed: '+e.message,true);}
  }
  async function printProject(){
    $('print').disabled=true;status('Preparing all 8 pages. In the print dialog, select Save as PDF.');
    try{
      await fontReady;await document.fonts.ready;
      await Promise.all(Array.from($('document').querySelectorAll('img')).map(img=>img.decode().catch(()=>{})));
      window.print();
    }finally{$('print').disabled=false;}
  }
  for(const key of Object.keys(B.fields))$(key).addEventListener('input',e=>{state[key]=e.target.value;render();});
  document.querySelectorAll('.editor-tabs button').forEach(b=>b.addEventListener('click',()=>setPanel(b.dataset.panel)));
  document.querySelectorAll('[data-upload]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.upload).click()));
  document.querySelectorAll('[data-asset]').forEach(i=>i.addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)handleAsset(i.dataset.asset,f);}));
  document.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.remove;state[key]=null;render();if(key.endsWith('File'))fontReady=loadFonts();status('Asset removed from workspace.');}));
  $('prev').addEventListener('click',()=>navigate(current-1));$('next').addEventListener('click',()=>navigate(current+1));
  $('document').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();navigate(current-1);}if(e.key==='ArrowRight'){e.preventDefault();navigate(current+1);}});
  $('export').addEventListener('click',save);$('import').addEventListener('click',()=>$('project-file').click());
  $('project-file').addEventListener('change',e=>{const file=e.target.files[0];e.target.value='';importProject(file);});
  $('print').addEventListener('click',printProject);
  $('reset').addEventListener('click',()=>{if(!confirm('Reset this workspace to the sample brand? Save your project first if needed.'))return;state=B.fresh();current=0;syncForm();render();fontReady=loadFonts();status('Sample brand restored.');});
  initColorFields();initPageList();syncForm();render();
})();
