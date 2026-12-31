'use strict';
/* Page-local, non-destructive overrides on top of the responsive book templates. */
window.BrandKitLayers=function({$,page,at,render,flush,record,edit,undo,redo,assetFromFile,refresh}){
  const doc=$('document'), stage=doc.parentElement;
  const panel=document.createElement('aside'),box=document.createElement('div');
  panel.id='elements';panel.setAttribute('aria-label','Page layers');
  document.querySelector('.workspace').prepend(panel);
  const numbers=[
    ['x','X offset %',-300,300,0.1],['y','Y offset %',-300,300,0.1],
    ['sx','Width %',2,1500,1],['sy','Height %',2,1500,1],
    ['angle','Rotation °',-360,360,1],['alpha','Opacity %',0,100,1],
    ['size','Type size ¹',.1,40,.1],['weight','Weight',100,900,100],
    ['tracking','Tracking %',-20,100,1],['leading','Line height',.5,4,.05]
  ];
  const fields=(start,end)=>numbers.slice(start,end).map(([id,label,min,max,step])=>
    '<label>'+label+'<input id="el-'+id+'" type="number" min="'+min+'" max="'+max+'" step="'+step+'"></label>').join('');
  panel.innerHTML=`
    <div class="el-row"><h2>Layers</h2><button id="el-done" class="btn primary small">Done ✓</button></div>
    <select id="el-list" aria-label="Select a layer"></select>
    <label id="el-multi-label"><input id="el-multiple" type="checkbox"> Select multiple <span>or Shift-click</span></label>
    <div id="el-group">
      <div class="el-row"><b id="el-count"></b><button id="el-single">Keep last</button></div>
      <div id="el-members"></div>
      <p>Use the buttons under the page to align layers. Select three or more to space them evenly.</p>
    </div>
    <div class="el-row" id="el-actions"><button id="el-lock">Lock</button><button id="el-hide">Hide</button><button id="el-reset">Reset</button></div>
    <p id="el-note" role="status"></p>
    <fieldset id="el-options">
      <div id="el-texts"><label>Text on this page<textarea id="el-text" rows="3" maxlength="3000"></textarea></label></div>
      <button id="el-replace">Change artwork</button><input hidden id="el-file" type="file" accept=".svg,.png,.jpg,.jpeg,.webp">
      <div class="el-grid" id="el-colors">
        <label><span id="el-color-label">Color</span><input type="color" id="el-color"></label>
        <label>Fill<input type="color" id="el-fill"></label>
      </div>
      <div id="el-geometry">
        <div class="el-row"><b>Position &amp; size</b><label><input id="el-ratio" type="checkbox" checked> Proportional</label></div>
        <div class="el-grid">${fields(0,6)}</div>
        <div class="el-row"><button id="el-back">Send back</button><button id="el-front">Bring forward</button></div>
      </div>
      <details id="el-type"><summary>Typography</summary>
        <div class="el-grid">
          <label>Font<select id="el-font"><option value="">Template</option><option value="display">Heading</option><option value="body">Body</option><option value="inter">Inter</option><option value="serif">Serif</option><option value="mono">Mono</option></select></label>
          <label>Align<select id="el-align"><option value="">Default</option><option>left</option><option>center</option><option>right</option></select></label>
          ${fields(6)}
        </div>
        <label><input type="checkbox" id="el-italic"> Italic</label>
        <p>¹ Size as a percentage of page width.</p>
      </details>
    </fieldset>
    <div class="el-row"><button id="el-add-text">+ Text</button><button id="el-add-shape">+ Shape</button><button id="el-add-img">+ Image</button></div>
    <input hidden type="file" id="el-new-file" accept=".svg,.png,.jpg,.jpeg,.webp">
    <p>Edits apply to this page. Arrow keys nudge. Shift moves faster. Esc finishes.</p>`;
  box.id='el-box';box.hidden=true;stage.append(box);
  for(const name of ['nw','n','ne','e','se','s','sw','w','rotate','move']){
    const h=document.createElement('span');h.dataset.handle=name;
    h.title=name==='rotate'?'Rotate':name==='move'?'Move layer':'Resize';
    h.textContent=name==='rotate'?'↻':name==='move'?'✥':'';
    box.append(h);
  }
  let items=new Map(),key='',sheet,owner,drag,busy=false;
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const round=x=>Math.round(x*1000)/1000;
  const fonts={display:'var(--head-font)',body:'var(--body-font)',inter:'Inter, sans-serif',serif:'Georgia, serif',mono:'monospace'};
  const data=()=>page().edits[key]||{};
  const current=()=>items.get(key);
  const textOf=el=>Array.from(el.childNodes,n=>n.nodeName==='BR'?'\n':n.textContent).join('');
  const hex=str=>'#'+(str.match(/\d+/g)||[0,0,0]).slice(0,3).map(n=>Number(n).toString(16).padStart(2,'0')).join('');
  // Selection is editor state only. The last selected item is the active layer.
  let selection=[],multi=false;
  const bar=$('layer-bar'),toolbar=document.createElement('div');
  toolbar.id='align-tools';
  toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label','Align and distribute');
  bar.insertBefore(toolbar,bar.querySelector('span'));
  const commands=new Map();
  function iconButton(mode,axis,point,name){
    const id=mode+'-'+axis+'-'+(point*2);
    commands.set(id,{mode,axis,point,name});
    const graphic=mode==='gap'
      ?'<path d="M3 3h1.6v18H3zm16.4 0H21v18h-1.6zM7 5h4v14H7zm6 0h4v14h-4z"/>'
      :mode==='align'
        ?'<path d="M'+(3+point*16)+' 2h1.5v20H'+(3+point*16)+'Z"/><rect x="'+(4-point)+'" y="5" width="16" height="5" rx=".7"/><rect x="'+(4+point*6)+'" y="14" width="10" height="5" rx=".7"/>'
        :[0,1,2].map((i)=>{
          const h=[12,8,15][i];
          return '<rect x="'+(5+i*5)+'" y="'+(4+point*(16-h))+'" width="4" height="'+h+'" rx=".5"/>';
        }).join('')+'<rect x="2" y="'+(3+point*16)+'" width="20" height="1.5"/>';
    const transpose=mode==='distribute'?axis==='x':axis==='y';
    return '<button type="button" id="'+id+'" data-command="'+id+'" title="'+name+'" aria-label="'+name+'" disabled>'+
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><g'+(transpose?' transform="matrix(0 1 1 0 0 0)"':'')+'>'+graphic+'</g></svg></button>';
  }
  const labels={x:['left edges','horizontal centers','right edges'],y:['top edges','vertical centers','bottom edges']};
  const trio=(mode,axis)=>labels[axis].map((name,i)=>iconButton(mode,axis,i/2,(mode==='align'?'Align ':'Distribute ')+name)).join('');
  toolbar.innerHTML=`
    <div class="align-strip">
      ${trio('align','x')}<i></i>${iconButton('gap','y',0,'Distribute vertical spacing')}<i></i>
      ${trio('align','y')}<i></i>${iconButton('gap','x',0,'Distribute horizontal spacing')}<i></i>
      <button type="button" id="align-more" aria-label="More distribution options" title="More distribution options" aria-expanded="false" aria-controls="align-pop">•••</button>
      <div id="align-pop" hidden>
        <strong>Distribute by edges or centers</strong>
        <div>${trio('distribute','x')}<i></i>${trio('distribute','y')}</div>
        <small>Select at least three layers. The outer two stay in place.</small>
      </div>
    </div>
    <label>Align to <select id="align-target" aria-label="Align to"><option value="canvas">Canvas</option><option value="selection">Selection</option></select></label>`;
  const target=$('align-target');
  function more(open){
    $('align-pop').hidden=!open;
    $('align-more').setAttribute('aria-expanded',String(open));
  }
  $('align-more').onclick=()=>more($('align-pop').hidden);
  document.addEventListener('pointerdown',e=>{if(!toolbar.contains(e.target))more(false);});
  function movable(id){
    const row=items.get(id);
    if(!row||row.base||row.el.closest('[data-locked]')||row.el.querySelector('[data-locked]'))return false;
    return getComputedStyle(row.el).visibility==='visible'&&row.el.getClientRects().length>0;
  }
  function updateTools(){
    const count=selection.length,canMove=count>0&&selection.every(movable);
    if(count<2)target.value='canvas';
    target.options[1].disabled=count<2;
    target.disabled=!canMove||count<2;
    for(const [id,cmd] of commands){
      const button=$(id),distribute=cmd.mode!=='align';
      button.disabled=!canMove||(distribute&&count<3);
      button.title=cmd.name+(button.disabled?(distribute?' · Select 3 or more unlocked layers':' · Select an unlocked layer'):'');
    }
    const grouped=count>1;
    panel.classList.toggle('group-edit',grouped);
    $('el-multiple').checked=multi;
    $('el-count').textContent=count+' layers selected';
    const list=$('el-members');list.replaceChildren();
    doc.querySelectorAll('[data-chosen]').forEach(el=>delete el.dataset.chosen);
    if(!grouped)return;
    for(const id of selection){
      const row=items.get(id);
      row.el.dataset.chosen='true';
      const remove=document.createElement('button');
      remove.textContent=row.name+'  ×';remove.title='Remove '+row.name+' from selection';
      remove.onclick=()=>select(id,true);
      list.append(remove);
    }
  }
  function localOffset(d,inv,unit,x,y){
    const delta=inv.transformPoint({x,y});
    return {x:round((d.x||0)+delta.x/unit),y:round((d.y||0)+delta.y/unit)};
  }
  function arrange({axis,mode,point,name}){
    if(drag||!selection.length||!selection.every(movable))return;
    const canvas=sheet.getBoundingClientRect(),unit=canvas.width/100;
    const rows=selection.map(id=>items.get(id).el);
    const offsets=alignmentOffsets(rows.map(el=>el.getBoundingClientRect()),axis,mode,point,
      target.value==='canvas'?canvas:null);
    const patches=[];
    for(const [i,id] of selection.entries()){
      const delta=offsets[i];
      if(Math.abs(delta)<.01)continue;
      const inv=axes(rows[i].parentElement).inverse();
      const xy=localOffset(owner.edits[id]||{},inv,unit,axis==='x'?delta:0,axis==='y'?delta:0);
      if(![xy.x,xy.y].every(v=>Number.isFinite(v)&&Math.abs(v)<=300)){
        $('el-note').textContent='The selected layer would exceed the position limit.';return;
      }
      patches.push([id,xy]);
    }
    if(!patches.length)return;
    flush();
    for(const [id,xy] of patches)owner.edits[id]={...owner.edits[id],...xy};
    render();refresh();record();
    $('el-note').textContent=name+' · '+selection.length+(selection.length===1?' layer':' layers');
  }
  toolbar.addEventListener('click',e=>{
    const button=e.target.closest('[data-command]');
    if(!button||button.disabled)return;
    more(false);
    arrange(commands.get(button.dataset.command));
  });
  $('el-multiple').onchange=e=>{
    multi=e.target.checked;
    if(!multi&&selection.length>1)select(key);
  };
  $('el-single').onclick=()=>{multi=false;select(key);};
  function role(el){
    if(el.dataset.layerName)return 'canvas-'+el.dataset.layerName;
    if(el.matches('.mock-wordmark,.logo-image,.ap-word,.ap-mask'))return 'logo';
    return (el.classList[0]||el.localName).toLowerCase().replace(/[^a-z0-9-]/g,'');
  }
  // Class paths with per-role counters remain stable when optional content is hidden.
  function collect(root){
    const rows=new Map();
    rows.set('e-page',{el:root,name:'Page background',base:true});
    function visit(parent,path){
      const counts={};
      for(const el of parent.children){
        if(el.localName==='br')continue;
        const part=role(el),n=counts[part]=(counts[part]||0)+1;
        const id=path+'-'+part+(n===1?'':'-'+n);
        const leaf=Array.from(el.children).every(c=>c.localName==='br');
        const image=el.matches('img,.ap-mask,.image-empty,.mock-wordmark,.ap-word');
        const text=leaf&&!!(el.textContent||el.matches('h1,h2,h3,p,b,small,span'));
        const name=part==='div'?'Group · '+(el.textContent.trim().slice(0,25)||'Artwork'):
          part==='hero-shape'?'Cover shape':part==='ap-scene'?'Mockup photo':
          el.matches('.image-empty')?'Artwork placeholder':part==='logo'?'Logo':
          text?(textOf(el).replace(/\s+/g,' ').slice(0,38)||part):el.alt||part.replace(/-/g,' ');
        if(!el.matches('.sheet-content,.free-canvas,.image-empty *')){
          el.dataset.element=id;
          // Let clicks pass through transparent layout boxes to artwork behind them.
          // The whole group is still selectable from the panel.
          if(!leaf&&!image&&el.matches('div:not([class]),.cover-top,.cover-logo,.statement-copy,.statement-page,.campaign-layout,.campaign-copy,.campaign-logo,.graphic-grid,.graphic-right,.split-layout,.split-copy,.ap-layout,.ap-info,.ap-window,.ap-mark,.ap-print,.logo-display,.variants-grid,.usage-grid,.story-grid,.construction-grid,.gallery-grid,.typography-grid,.voice-grid,.pairings-grid,.logo-panel-grid,.swatches,.traits,.palette-note'))
            el.dataset.group='true';
          rows.set(id,{el,name:name[0].toUpperCase()+name.slice(1),text,image,leaf});
        }
        if(!leaf&&!el.matches('.image-empty'))visit(el,id);
      }
    }
    visit(root,'e');
    return rows;
  }
  function position(el,d){
    if(d.x!=null||d.y!=null)el.style.translate='calc(var(--bk-unit) * '+(d.x||0)+') calc(var(--bk-unit) * '+(d.y||0)+')';
    if(d.angle!=null)el.style.rotate=d.angle+'deg';
    if(d.sx||d.sy)el.style.scale=(d.sx||1)+' '+(d.sy||1);
    if(d.x||d.y||d.angle||d.sx||d.sy){
      // Allow moved artwork to leave the original tile while the sheet still clips at its edge.
      for(let p=el.parentElement;p&&!p.matches('.sheet');p=p.parentElement){
        if(p.matches('.ap-poster,.ap-stationery,.poster,.campaign-layout,.pattern-example')){
          // Decorative shapes intentionally bleed into the crop. Preserve their old
          // edges when a different layer is moved out of its original container.
          const decoration=p.querySelector(':scope > :is(.ap-orbit,.poster-shape,.ap-stationery i,.hero-shape,.pattern)');
          if(decoration&&decoration!==el&&!decoration.style.translate&&!decoration.style.clipPath){
            const top=decoration.offsetTop,left=decoration.offsetLeft;
            const clip=[-top,left+decoration.offsetWidth-p.clientWidth,top+decoration.offsetHeight-p.clientHeight,-left];
            decoration.style.clipPath='inset('+clip.map((v,i)=>Math.max(0,v)*100/(i%2?decoration.offsetWidth||1:decoration.offsetHeight||1)+'%').join(' ')+')';
          }
          if(decoration===el)el.style.clipPath='none';
        }
        p.style.overflow='visible';
      }
    }
  }
  function apply(item,d){
    let {el,base,image,text}=item;
    if(base){if(d.fill)el.style.setProperty('--sheet-bg',d.fill);return;}
    if(d.asset&&image){
      if(el.localName==='img')el.src=d.asset.data;
      else {
        const img=new Image();img.src=d.asset.data;img.alt=d.asset.name;
        img.className=el.matches('.image-empty,.ap-mask')?'ap-art':'logo-image';
        img.dataset.element=el.dataset.element;
        el.replaceWith(img);item.el=el=img;
      }
      item.text=text=false;
    }
    const style=el.style;
    if(text&&d.text!=null){el.textContent=d.text;style.whiteSpace='pre-wrap';}
    if(d.hidden)style.visibility='hidden';
    if(d.locked)el.dataset.locked='true';
    if(d.alpha!=null)style.opacity=d.alpha/100;
    if(d.order!=null){
      if(getComputedStyle(el).position==='static')style.position='relative';
      style.zIndex=d.order;
    }
    if(d.color){
      if(el.localName==='img'){
        // Keep the intrinsic image box and replace its pixels with a tinted alpha mask.
        style.maskImage='url("'+el.src+'")';style.maskRepeat='no-repeat';style.maskSize='contain';style.maskPosition='center';
        style.objectPosition='-100000px -100000px';style.backgroundColor=d.color;
      }else if(el.matches('.motif-ring'))style.setProperty('--sheet-bg',d.color);
      else if(el.matches('.pattern'))style.setProperty('--primary',d.color);
      else style.color=d.color;
    }
    if(d.fill){
      delete el.dataset.group;
      if(el.matches('.hero-shape,.layer-shape')){
        style.setProperty('--secondary',d.fill);style.setProperty('--layer-color',d.fill);
      }else if(el.matches('.ap-orbit,.ap-stationery i'))style.borderColor=d.fill;
      else style.backgroundColor=d.fill;
    }
    if(text){
      if(d.size)style.fontSize='calc(var(--bk-unit) * '+d.size+')';
      if(d.weight)style.fontWeight=d.weight;
      if(d.tracking!=null)style.letterSpacing=d.tracking/100+'em';
      if(d.leading)style.lineHeight=d.leading;
      if(d.font)style.fontFamily=fonts[d.font];
      if(d.align)style.textAlign=d.align;
      if(d.italic!=null)style.fontStyle=d.italic?'italic':'normal';
    }
    position(el,d);
  }
  function extras(root,rows,edits){
    for(const [id,d] of Object.entries(edits)){
      const kind=/^e-new-(text|shape|img)-[0-9]+$/.exec(id)?.[1];
      if(!kind||kind==='img'&&!d.asset)continue;
      const el=document.createElement(kind==='img'?'img':'div');
      el.className='added-layer added-'+kind;el.dataset.element=id;
      if(kind==='img')el.alt=d.asset.name;
      root.append(el);
      rows.set(id,{el,leaf:true,text:kind==='text',image:kind==='img',name:d.text?.slice(0,32)||d.asset?.name||'Shape',extra:true});
    }
  }
  function insert(kind,props){
    if(Object.keys(owner.edits).length>=300){$('el-note').textContent='Remove an extra layer before adding another.';return;}
    flush();
    let i=1;while(owner.edits['e-new-'+kind+'-'+i])i++;
    const id='e-new-'+kind+'-'+i;
    owner.edits[id]={order:10,...props};
    render();record();select(id);
  }
  function mount(active){
    if(!active||owner!==page())close();
    $('layer-bar').hidden=!active;
    items=new Map();owner=page();
    for(const root of doc.querySelectorAll('.sheet')){
      const p=at(+root.dataset.page);
      if(!active&&!Object.keys(p.edits).length)continue;
      const rows=collect(root);
      extras(root,rows,p.edits);
      for(const [id,d] of Object.entries(p.edits))if(rows.has(id))apply(rows.get(id),d);
      if(active){items=rows;sheet=root;}
    }
    if(key&&!current())close();
    if(selection.length>1)selection=selection.filter(id=>id===key||movable(id));
    if(!key)updateTools();
    if(key){if(!busy)sync();requestAnimationFrame(frame);}
  }
  function close(){
    if(drag)finish();
    key='';selection=[];multi=false;more(false);
    box.hidden=true;document.body.classList.remove('element-open');updateTools();
  }
  function select(id,add=false){
    if(!items.has(id))return close();
    if(add&&!movable(id)){
      $('el-list').value=key;
      $('el-note').textContent='Choose a visible, unlocked layer.';return;
    }
    const previous=selection.length;
    if(add&&selection.includes(id)){
      selection=selection.filter(other=>other!==id);
      if(!selection.length)return close();
    }else{
      const el=items.get(id).el;
      // A group and its own child cannot both move independently in one operation.
      selection=add?selection.filter(other=>{
        const otherEl=items.get(other).el;
        return movable(other)&&!el.contains(otherEl)&&!otherEl.contains(el);
      }):[];
      selection.push(id);
    }
    if(previous<2&&selection.length>1)target.value='selection';
    const active=selection.at(-1);
    if(active!==key){flush();panel.scrollTop=0;$('el-type').open=false;}
    key=active;document.body.classList.add('element-open');
    sync();frame();
  }
  function sync(){
    updateTools();
    const d=data(),{el,text,image,base}=current(),cs=getComputedStyle(el);
    const list=$('el-list');
    list.replaceChildren();
    let i=0;
    for(const [id,row] of items){
      const v=owner.edits[id];
      list.add(new Option((++i)+'. '+row.name+(v?.locked?' · locked':'')+(v?.hidden?' · hidden':''),id));
    }
    list.value=key;
    $('el-reset').textContent=current().extra?'Delete':'Reset';
    $('el-lock').textContent=d.locked?'Unlock':'Lock';
    $('el-hide').textContent=d.hidden?'Show':'Hide';
    $('el-hide').hidden=$('el-geometry').hidden=!!base;
    $('el-options').disabled=$('el-reset').disabled=$('el-hide').disabled=!!d.locked;
    $('el-note').textContent=d.locked?'Unlock to edit this layer.':d.hidden?'This layer is hidden.':'';
    $('el-texts').hidden=$('el-type').hidden=!text;
    $('el-replace').hidden=!image;
    $('el-replace').textContent=el.matches('.image-empty')?'Upload artwork':'Replace artwork';
    $('el-color').parentElement.hidden=!!base||(!text&&!image&&current().leaf&&!el.matches('.motif-ring,.pattern'));
    $('el-fill').parentElement.hidden=el.matches('img,.ap-mask');
    $('el-color-label').textContent=el.matches('.motif-ring')?'Ring':el.matches('img,.ap-mask')?'Tint':text?'Text color':'Color';
    $('el-color').value=d.color||(el.matches('.motif-ring')?cs.getPropertyValue('--sheet-bg').trim():hex(cs.color));
    $('el-fill').value=d.fill||hex(cs.backgroundColor);
    if(text){
      $('el-text').value=textOf(el);
      $('el-font').value=d.font||'';$('el-align').value=d.align||'';
      $('el-italic').checked=d.italic??cs.fontStyle==='italic';
    }
    const px=parseFloat(cs.fontSize)||1;
    const defaults={alpha:Math.round(+cs.opacity*100),size:round(px*100/sheet.offsetWidth),
      weight:parseInt(cs.fontWeight)||400,tracking:round((parseFloat(cs.letterSpacing)||0)*100/px),
      leading:round(parseFloat(cs.lineHeight)/px||1.2)};
    for(const k of Object.keys(defaults))$('el-'+k).value=d[k]??defaults[k];
    syncGeometry();
  }
  function syncGeometry(){
    const d=data();
    for(const k of ['x','y','angle'])$('el-'+k).value=d[k]||0;
    for(const k of ['sx','sy'])$('el-'+k).value=round(100*(d[k]||1));
  }
  // Compose the parent axes so pointer motion follows the cursor even in a rotated group.
  function axes(el){
    let m=new DOMMatrix();
    for(let p=el;p&&p!==sheet;p=p.parentElement){
      const cs=getComputedStyle(p),scale=cs.scale.split(' ').map(Number);
      const transform=cs.transform==='none'?new DOMMatrix():new DOMMatrix(cs.transform);
      transform.e=transform.f=0;
      m=new DOMMatrix().rotate(parseFloat(cs.rotate)||0).scale(scale[0]||1,scale[1]||scale[0]||1).multiply(transform).multiply(m);
    }
    return m;
  }
  function frame(){
    const item=current();
    box.hidden=selection.length>1||!item||!!item.base||!!data().hidden||!item.el.isConnected;
    if(box.hidden)return;
    const el=item.el,r=el.getBoundingClientRect(),b=stage.getBoundingClientRect(),m=axes(el);
    const w=Math.hypot(m.a,m.b)||1,h=Math.hypot(m.c,m.d)||1;
    const width=el.offsetWidth*w,height=el.offsetHeight*h;
    Object.assign(box.style,{width:width+'px',height:height+'px',
      left:(r.left+r.width/2-b.left-stage.clientLeft-width/2)+'px',
      top:(r.top+r.height/2-b.top-stage.clientTop-height/2)+'px',
      transform:'matrix('+[m.a/w,m.b/w,m.c/h,m.d/h,0,0].join(',')+')'});
    box.classList.toggle('locked',!!data().locked);
    box.classList.toggle('tiny',width<68||height<38);
    box.classList.toggle('below',r.top-b.top<35);
  }
  function change(patch,live=false){
    if(!current()||(data().locked&&patch?.locked!==false))return;
    if(!live)flush();
    if(patch)owner.edits[key]={...data(),...patch};
    else delete owner.edits[key];
    busy=live;
    try{render();}finally{busy=false;}
    refresh();
    if(live)edit();else record();
  }
  function resize(x,y){
    return {sx:round(clamp(x,.02,15)),sy:round(clamp(y,.02,15))};
  }
  function begin(e){
    if(e.button!==0||!e.isPrimary||drag||!items.size||document.body.matches('.focused'))return;
    const handle=e.target.dataset.handle;
    if(!handle){
      const target=e.target.closest('[data-locked]')||e.target.closest('[data-element]');
      if(!target)return close();
      const id=target.dataset.element;
      if(e.shiftKey||multi){
        e.preventDefault();select(id,true);doc.focus({preventScroll:true});return;
      }
      if(selection.length<2||!selection.includes(id))select(id);
    }
    if(!current()||current().base)return;
    e.preventDefault();
    doc.focus({preventScroll:true});
    if(data().locked)return;
    flush();
    const el=current().el,r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    const inv=axes(el).inverse(),parent=axes(el.parentElement).inverse();
    const start=inv.transformPoint({x:e.clientX-x,y:e.clientY-y});
    drag={id:e.pointerId,handle:handle||'move',x,y,start,inv,parent,left:e.clientX,top:e.clientY,
      original:{...data()},unit:sheet.offsetWidth/100,moved:false};
    if(selection.length>1)drag.group=selection.map(id=>({
      id,el:items.get(id).el,original:owner.edits[id]||{},inv:axes(items.get(id).el.parentElement).inverse()
    }));
    if(e.isTrusted)stage.setPointerCapture(e.pointerId);
  }
  function move(e){
    const d=drag;
    if(!d||e.pointerId!==d.id)return;
    const dx=e.clientX-d.left,dy=e.clientY-d.top;
    if(!d.moved&&Math.hypot(dx,dy)<2)return;
    d.moved=true;
    if(d.group){
      for(const {id,el,original,inv} of d.group){
        const xy=localOffset(original,inv,d.unit,dx,dy);
        owner.edits[id]={...original,x:clamp(xy.x,-300,300),y:clamp(xy.y,-300,300)};
        position(el,owner.edits[id]);
      }
      return;
    }
    const a=d.original,handle=d.handle;
    let patch;
    if(handle==='move'){
      const local=d.parent.transformPoint({x:dx,y:dy});
      patch={x:round(clamp((a.x||0)+local.x/d.unit,-300,300)),y:round(clamp((a.y||0)+local.y/d.unit,-300,300))};
    }else if(handle==='rotate'){
      const angle=(a.angle||0)+(Math.atan2(e.clientY-d.y,e.clientX-d.x)-Math.atan2(d.top-d.y,d.left-d.x))*180/Math.PI;
      patch={angle:round((e.shiftKey?Math.round(angle/15)*15:angle)%360)};
    }else{
      const p=d.inv.transformPoint({x:e.clientX-d.x,y:e.clientY-d.y});
      let x=handle.match(/[we]/)?p.x/(d.start.x||1):1,y=handle.match(/[ns]/)?p.y/(d.start.y||1):1;
      if(handle.length===2&&$('el-ratio').checked!==e.shiftKey)
        x=y=(p.x*d.start.x+p.y*d.start.y)/(d.start.x**2+d.start.y**2||1);
      patch=resize((a.sx||1)*x,(a.sy||1)*y);
    }
    owner.edits[key]={...a,...patch};position(current().el,data());frame();syncGeometry();
  }
  function finish(e){
    if(!drag||e&&e.pointerId!==drag.id)return;
    const {moved,id}=drag;drag=null;
    if(stage.hasPointerCapture(id))stage.releasePointerCapture(id);
    if(moved){record();refresh();frame();}
  }
  doc.addEventListener('pointerdown',begin);
  box.addEventListener('pointerdown',begin);
  stage.addEventListener('pointermove',move);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,finish);
  stage.addEventListener('dblclick',e=>{
    if(selection.length>1||box.contains(e.target))return;
    if(!current()||data().locked)return;
    if(current().text){$('el-text').focus();$('el-text').select();}
    else if(current().image)$('el-file').click();
  });
  new ResizeObserver(frame).observe(stage);
  document.fonts.addEventListener('loadingdone',frame);
  $('pick-element').onclick=()=>{select(key||'e-page');$('el-list').focus();};
  $('el-list').onchange=e=>select(e.target.value,multi||selection.length>1);
  $('el-done').onclick=close;
  $('el-reset').onclick=()=>change(null);
  $('el-hide').onclick=()=>change({hidden:!data().hidden});
  $('el-lock').onclick=()=>change({locked:!data().locked});
  $('el-front').onclick=()=>change({order:Math.min(100,Math.max(4,...Object.values(owner.edits).map(d=>d.order||0))+1)});
  $('el-back').onclick=()=>change({order:Math.max(-100,Math.min(0,...Object.values(owner.edits).map(d=>d.order||0))-1)});
  $('el-add-text').onclick=()=>{insert('text',{text:'New text',size:3,weight:700});$('el-text').select();};
  $('el-add-shape').onclick=()=>insert('shape',{fill:hex(getComputedStyle(sheet).color)});
  $('el-add-img').onclick=()=>$('el-new-file').click();
  $('el-new-file').onchange=async e=>{
    const file=e.target.files[0],p=owner;e.target.value='';
    if(!file)return;
    try{const asset=await assetFromFile(file,'logo');if(owner===p&&key)insert('img',{asset});}
    catch(err){$('el-note').textContent=err.message;}
  };
  $('el-replace').onclick=()=>$('el-file').click();
  $('el-file').onchange=async e=>{
    const file=e.target.files[0],p=owner,id=key;e.target.value='';
    if(!file)return;
    try{
      const asset=await assetFromFile(file,'logo');
      if(id===key&&owner===p)change({asset,color:undefined});
    }catch(err){$('el-note').textContent=err.message;}
  };
  for(const [k,,min,max] of numbers){
    $('el-'+k).onchange=e=>{
      if(!e.target.value)return sync();
      const value=clamp(+e.target.value,min,max);
      if(k==='sx'||k==='sy'){
        const x=data().sx||1,y=data().sy||1,v=value/100,link=$('el-ratio').checked;
        change(k==='sx'?resize(v,link?v*y/x:y):resize(link?v*x/y:x,v));
      }else change({[k]:value});
    };
  }
  for(const k of ['text','color','fill']){
    $('el-'+k).oninput=e=>change({[k]:e.target.value},true);
    $('el-'+k).onchange=()=>{if(current()){flush();sync();}};
  }
  for(const k of ['align','font','italic'])$('el-'+k).onchange=e=>change({[k]:k==='italic'?e.target.checked:e.target.value});
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||drag)return;
    if(e.key==='Escape'&&!$('align-pop').hidden){e.preventDefault();more(false);$('align-more').focus();return;}
    if(e.key==='Escape'&&key){e.preventDefault();close();return;}
    if(e.target.closest('input,textarea,select,[contenteditable]'))return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return;}
    if(!key||e.ctrlKey||e.metaKey||e.altKey)return;
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!delta)return;
    e.preventDefault();
    if(current().base||data().locked)return;
    if(selection.length>1){
      const step=e.shiftKey?10:1;
      for(const id of selection){
        const d=owner.edits[id]||{},inv=axes(items.get(id).el.parentElement).inverse();
        const xy=localOffset(d,inv,sheet.offsetWidth/100,delta[0]*step,delta[1]*step);
        owner.edits[id]={...d,x:clamp(xy.x,-300,300),y:clamp(xy.y,-300,300)};
      }
      render();refresh();edit();return;
    }
    const by=(e.shiftKey?1000:100)/sheet.offsetWidth;
    change({x:round(clamp((data().x||0)+by*delta[0],-300,300)),y:round(clamp((data().y||0)+by*delta[1],-300,300))},true);
    syncGeometry();
  },true);
  return {mount,close};
};
