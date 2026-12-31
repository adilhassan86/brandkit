'use strict';
// Work in displayed page coordinates. The editor converts deltas back into each
// layer's local axes, so a rotated parent need not share the sheet's axes.
function alignmentOffsets(bounds,axis,mode,point,canvas){
  const start=axis==='x'?'left':'top',end=axis==='x'?'right':'bottom';
  const rows=bounds.map((r,i)=>({
    i,lo:r[start],hi:r[end],size:r[end]-r[start],
    mark:r[start]+(r[end]-r[start])*point
  }));
  const offsets=rows.map(()=>0);
  if(mode==='align'){
    if(!rows.length||(!canvas&&rows.length===1))return offsets;
    const lo=canvas?canvas[start]:Math.min(...rows.map(r=>r.lo));
    const hi=canvas?canvas[end]:Math.max(...rows.map(r=>r.hi));
    const target=lo+(hi-lo)*point;
    return rows.map(r=>target-r.mark);
  }
  if(rows.length<3)return offsets;
  // Preserve the two outer items. Equal gaps and equal centers only agree for
  // identically sized objects.
  rows.sort((a,b)=>mode==='gap'?a.lo-b.lo:a.mark-b.mark);
  const first=rows[0],last=rows.at(-1),intervals=rows.length-1;
  if(mode==='gap'){
    const gap=(last.hi-first.lo-rows.reduce((sum,r)=>sum+r.size,0))/intervals;
    let edge=first.hi+gap;
    for(const r of rows.slice(1,-1)){
      offsets[r.i]=edge-r.lo;
      edge+=r.size+gap;
    }
  }else{
    const step=(last.mark-first.mark)/intervals;
    for(let i=1;i<intervals;i++)offsets[rows[i].i]=first.mark+i*step-rows[i].mark;
  }
  return offsets;
}
if(typeof module!=='undefined')module.exports=alignmentOffsets;
