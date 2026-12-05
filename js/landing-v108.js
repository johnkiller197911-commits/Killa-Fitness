/* KILLA FITNESS V10.8.0 — cinematic landing page based on approved concept
   Dynamic stats and actual workout data. No localStorage schema changes. */
(function(){
'use strict';
if(typeof home!=='function'||typeof state==='undefined')return;
const names=['Chest','Back','Shoulders','Arms'];
const goalValue=()=>Math.max(1,Number(state.settings.goal)||5);
const setsOf=h=>(h.exercises||[]).reduce((n,e)=>n+(e.sets||[]).filter(valid).length,0);
const todayFocus=()=>{
 if(state.draft){const draftName=state.draft.ex?.find(e=>e.name)?.name;const g=draftName?muscle(draftName):null;if(names.includes(g))return g;}
 const recent=state.history.at(-1);
 const g=recent?.exercises?.map(e=>muscle(e.name)).find(x=>names.includes(x));
 return g?['Chest','Arms','Back','Shoulders'][(['Chest','Arms','Back','Shoulders'].indexOf(g)+1)%4]:'Chest';
};
function trend(){
 const now=new Date(),mon=new Date(now);mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
 const vals=Array(7).fill(0);week().forEach(h=>{const t=new Date(h.date);if(isNaN(t))return;const z=new Date(t.getFullYear(),t.getMonth(),t.getDate());const d=Math.round((z-mon)/86400000);if(d>=0&&d<7)vals[d]+=setsOf(h)});
 const ceiling=Math.max(1,...vals),points=vals.map((q,i)=>(12+i*52)+','+(84-68*q/ceiling).toFixed(1));
 return '<svg viewBox="0 0 340 94" role="img" aria-label="Logged working sets this week" preserveAspectRatio="none">'
  +'<defs><linearGradient id="k108area" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b0ff30" stop-opacity=".6"/><stop offset="1" stop-color="#b0ff30" stop-opacity="0"/></linearGradient></defs>'
  +'<path d="M12 15H328 M12 42H328 M12 69H328" stroke="#688a57" stroke-width="1" stroke-opacity=".35" stroke-dasharray="3 6"/>'
  +'<polygon points="12,94 '+points.join(' ')+' 324,94" fill="url(#k108area)"/>'
  +'<polyline points="'+points.join(' ')+'" stroke="#baff34" stroke-width="3" stroke-linecap="round" fill="none"/>'
  +vals.map((x,i)=>'<circle cx="'+(12+i*52)+'" cy="'+(84-68*x/ceiling)+'" r="3.5" fill="#b6ff2b"/>').join('')+'</svg>';
}
const safe=typeof esc==='function'?esc:x=>String(x).replace(/[&<>"]/g,'');
home=function(){
 const recentWeek=week(),goal=goalValue(),count=recentWeek.length,completed=recentWeek.reduce((a,h)=>a+setsOf(h),0);
 const progress=Math.min(100,Math.round(count/goal*100));
 const focus=todayFocus(),art=({Chest:'chest',Back:'back',Shoulders:'shoulders',Arms:'biceps'})[focus];
 const grpCompleted=names.map(g=>({group:g,done:recentWeek.some(h=>(h.exercises||[]).some(e=>muscle(e.name)===g&&(e.sets||[]).some(valid)))}));
 const lastWeekEnd=new Date();lastWeekEnd.setHours(0,0,0,0);lastWeekEnd.setDate(lastWeekEnd.getDate()-(lastWeekEnd.getDay()+6)%7);
 const lastWeekStart=new Date(lastWeekEnd);lastWeekStart.setDate(lastWeekStart.getDate()-7);
 const prior=state.history.filter(h=>{const d=new Date(h.date);return d>=lastWeekStart&&d<lastWeekEnd}).reduce((n,h)=>n+setsOf(h),0);
 const change=prior>0?Math.round((completed-prior)/prior*100):null;
 const lastLabel=change===null?'NO PRIOR WEEK':((change>0?'+':'')+change+'%');
 const action=state.draft?'resumeHomeWorkout()':"startHomeWorkout('"+focus+"')";
 const actionLabel=state.draft?'RESUME TRAINING':"START TRAINING";
 return '<div class="k108-home">'
  +'<section class="k108-hero"><div class="k108-hero-copy"><span class="k108-smoke" aria-hidden="true"></span>'
  +'<div class="k108-title"><span class="k108-welcome">WELCOME</span><strong>BACK</strong></div>'
  +'<p>TRAIN <i>●</i> PROGRESS <i>●</i> RECOVER <i>●</i> REPEAT</p></div>'
  +'<div class="k108-hero-stats" role="group" aria-label="Training overview">'
  +'<div><span class="k108-icon">▦</span><strong>'+state.history.length+'</strong><small>TOTAL SESSIONS</small></div>'
  +'<div><span class="k108-icon">▥</span><strong>'+count+'/'+goal+'</strong><small>THIS WEEK</small></div>'
  +'<div><span class="k108-icon">◆</span><strong>'+completed+'</strong><small>WORKING SETS</small></div>'
  +'</div></section>'
  +'<div class="k108-duo">'
  +'<section class="k108-panel"><header class="k108-panel-head"><span>▦</span><h2>WEEKLY WORKOUTS</h2><button onclick="go(\'training-week\')" aria-label="Open training week">›</button></header>'
  +'<div class="k108-week"><div class="k108-ring" style="--p:'+progress+'%"><strong>'+count+'/'+goal+'</strong><small>SESSIONS</small></div>'
  +'<div class="k108-list">'+grpCompleted.map(g=>'<div><span class="'+(g.done?'done':'')+'">'+(g.done?'✓':'○')+'</span>'+g.group+'</div>').join('')+'</div></div></section>'
  +'<section class="k108-panel"><header class="k108-panel-head"><span>⊙</span><h2>TODAY’S FOCUS</h2><button onclick="go(\'generator\')" aria-label="Choose workout focus">›</button></header>'
  +'<button class="k108-focus" data-group="'+focus+'" type="button" onclick="txChooseMuscle(\''+focus+'\')" aria-label="Build '+focus+' workout">'
  +'<img src="'+(focus==='Chest'?'assets/chrome-chest.webp':'assets/muscle-'+art+'.webp')+'" loading="lazy" alt="'+focus+' muscle anatomy">'
  +'<strong>'+focus.toUpperCase()+'</strong><small>HYPERTROPHY / STRENGTH</small></button></section></div>'
  +'<button type="button" class="k108-launch" data-mode="'+(state.draft?'resume':'start')+'" onclick="'+action+'"><span aria-hidden="true">❯❯</span><span><strong>'+actionLabel+'</strong><small>'+(state.draft?'CONTINUE YOUR WORKOUT':'LAUNCH TODAY’S WORKOUT')+'</small></span><b aria-hidden="true">▶</b></button>'
  +'<section class="k108-progress"><div class="k108-progress-head"><span>↗</span><h2>TRAINING PROGRESS</h2><button onclick="go(\'progress\')" aria-label="View training progress">›</button></div>'
  +'<div class="k108-trend">'+trend()+'</div>'
  +'<div class="k108-change"><strong>'+lastLabel+'</strong><small>WORKING SETS<br>VS LAST WEEK</small></div></section>'
  +'<p class="k108-footer-label">KILLA FITNESS // TITANIUM ELITE</p>'
  +'</div>';
};
if(typeof render==='function')render();
})();