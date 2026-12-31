// Run the real editor in an isolated document with local test data only.
(async function(){
  const status=document.getElementById('editor-result');
  const view=document.createElement('iframe');
  view.title='Editor integration test';
  view.style.cssText='position:absolute;left:-2000px;width:1366px;height:900px';
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function check(ok,name){if(!ok)throw Error(name);}
  try{
    const loaded=new Promise(resolve=>view.onload=resolve);
    view.src='../?test=layers261';document.body.append(view);await loaded;
    const w=view.contentWindow,doc=w.document,$=id=>doc.getElementById(id),q=s=>doc.querySelector('#document '+s);
    await doc.fonts.ready;await wait(100);
    check($('quick-pages').childElementCount===35,'Starter page count');
    const input=(id,value,event='input')=>{$(id).value=value;$(id).dispatchEvent(new Event(event));};
    const click=id=>$(id).click();
    const pointer=(el,event,x,y)=>el.dispatchEvent(new w.PointerEvent(event,{pointerId:1,isPrimary:true,bubbles:true,clientX:x,clientY:y}));
    function drag(el,x,y){
      const r=el.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;
      pointer(el,'pointerdown',cx,cy);pointer(el,'pointermove',cx+x,cy+y);pointer(el,'pointerup',cx+x,cy+y);
    }
    input('easy-name','Studio');
    const title=()=>q('.cover-title'),left=()=>title().getBoundingClientRect().left;
    const ring=q('.hero-shape'),r=ring.getBoundingClientRect();
    check(doc.elementFromPoint(r.left+r.width*.35,r.top+r.height*.3)===ring,'Cover shape hit area');
    const start=left();
    drag(title(),40,-20);check(Math.abs(left()-start-40)<2,'Title drag');
    input('el-text','Design <studio>');input('el-color','#ff3300');
    input('el-sx','80','change');input('el-angle','15','change');
    check(w.getComputedStyle(title()).rotate==='15deg','Rotation');
    click('el-lock');const x=left();drag(title(),60,40);check(Math.abs(left()-x)<1,'Lock');
    drag(q('.cover-logo > *'),10,20);check(Math.abs(+ $('el-y').value)>0,'Move logo separately');
    click('el-add-text');input('el-text','Extra text');
    click('el-done');click('next');click('prev');await wait(250);
    check(title().textContent==='Design <studio>'&&q('.added-text').textContent==='Extra text','Navigate back');
    const downloads=[];
    const create=w.URL.createObjectURL.bind(w.URL);
    w.URL.createObjectURL=blob=>{downloads.push(blob);return create(blob);};
    doc.addEventListener('click',e=>{if(e.target.closest('a[download]'))e.preventDefault();},true);
    click('quick-save');
    const file=downloads.pop();
    const saved=JSON.parse(await file.text());
    check(saved.pages.length===35&&Object.keys(saved.pages[0].edits).length===3,'Save');
    click('quick-web');
    for(let i=0;i<100&&!downloads.length;i++)await wait(50);
    check(downloads.length,'HTML export');
    const html=await downloads.pop().text();
    check(html.includes('Design &lt;studio&gt;')&&html.includes('rotate: 15deg')&&html.includes('Extra text')&&!html.includes('id="el-box"')&&html.match(/<article /g)?.length===35,'HTML layers and pages');
    const dt=new w.DataTransfer();dt.items.add(new w.File([file],'sample.brandkit.json'));
    click('next');$('project-file').files=dt.files;$('project-file').dispatchEvent(new Event('change'));await wait(400);
    check(title()?.dataset.locked==='true'&&q('.added-text')?.textContent==='Extra text','Reopen saved project');
    w.dispatchEvent(new Event('beforeprint'));
    check(doc.querySelectorAll('#document .sheet').length===35&&title().style.rotate==='15deg','Print rendering');
    w.dispatchEvent(new Event('afterprint'));
    click('next');
    for(let i=1;i<35;i++){
      check(q('.sheet').dataset.page===String(i)&&q('.sheet-content [data-element]'),'No layers on page '+(i+1));
      if(i<34)click('next');
    }
    status.textContent='PASS — drag, edit, lock, navigation, save, reopen, HTML and print rendering';
  }catch(e){status.textContent='FAIL — '+e.message;}
  finally{view.remove();}
})();
