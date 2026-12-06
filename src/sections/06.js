
(()=>{
 const keys=['ix','iy','slice'];
 function sync(){const c=D?.c;for(const k of keys){const el=$(k),out=$(k+'Readout');if(!c){out.textContent='—';continue;}const v=Number(el.value);out.textContent=k==='ix'?String(c.xl+v*c.step):k==='iy'?String(c.il+v*c.step):v.toLocaleString(undefined,{maximumFractionDigits:3})+(c.domain==='Depth'?' m':' ms');}}
 let frame=0,velocity=false;
 for(const k of keys)$(k).addEventListener('input',()=>{if(!D)return; if(k==='ix')$('display').value='Crossline section';else if(k==='iy')$('display').value='Inline section';else $('display').value='Time slice';sync();velocity=velocity||k==='iy';if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw();if(velocity)model();velocity=false;});});
 const prevDraw=draw;draw=function(){sync();return prevDraw.apply(this,arguments);};
 sync();
})();