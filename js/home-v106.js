
/* KILLA FITNESS V10.6: the approved premium home. No changes to training logic or local data. */
(function(){
'use strict';
if(typeof home!=='function'||typeof state==='undefined')return;
function card(title,mark,content,action){
 const head='<div class="v106-cardhead"><span class="v106-mark">'+mark+'</span><h2>'+title+'</h2>'+(action?'<button type="button" class="v106-arrow" onclick="'+action+'" aria-label="View '+title+'">›</button>':'')+'</div>';
 return '<section class="v106-card">'+head+'<div class="v106-cardbody">'+content+'</div></section>';
}
function weekdaySeries(){
 const a=[0,0,0,0,0,0,0],now=new Date(),mon=new Date(now);mon.setHours(0,0,0,0);mon.setDate(now.getDate()-(now.getDay()+6)%7);
 week().forEach(h=>{const dt=new Date(h.date);if(!isNaN(dt)){const d=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()),idx=Math.round((d-mon)/86400000);if(idx>=0&&idx<7)a[idx]+=volume(h)}});
 return a;
}
function graph(vals){
 const max=Math.max(1,...vals),pts=vals.map((v,i)=>[8+i*54,97-(v/max)*82]),line=pts.map(x=>x.join(',')).join(' ');
 return '<svg viewBox="0 0 340 104" preserveAspectRatio="none" role="img" aria-label="Daily logged training volume this week"><defs><linearGradient id="v106g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#aaff33" stop-opacity=".55"/><stop offset="1" stop-color="#aaff33" stop-opacity="0"/></linearGradient></defs><path d="M8 25H332M8 55H332M8 85H332" stroke="#60754d" stroke-opacity=".3" stroke-dasharray="4 5"/><polygon points="8,99 '+line+' 332,99" fill="url(#v106g)"/><polyline points="'+line+'" stroke="#bbff32" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
}
function workingSets(h){return (h.exercises||[]).reduce((n,e)=>n+(e.sets||[]).filter(valid).length,0)}
function muscleStats(w){
 const obj={Chest:0,Back:0,Arms:0,Shoulders:0};
 w.forEach(h=>(h.exercises||[]).forEach(e=>{const m=muscle(e.name);if(Object.prototype.hasOwnProperty.call(obj,m))obj[m]+=(e.sets||[]).filter(valid).length}));
 return obj;
}
home=function(){
 const workouts=week(),goal=Math.max(1,Number(state.settings.goal)||5),count=workouts.length,percent=Math.min(100,Math.round(count/goal*100));
 const volumeKg=Math.round(workouts.reduce((sum,session)=>sum+volume(session),0));
 const sets=workouts.reduce((sum,session)=>sum+workingSets(session),0),recent=state.history.at(-1),activities=muscleStats(workouts);
 const groups=['Chest','Arms','Back','Shoulders'];
 const recentGroup=recent?.exercises?.map(e=>muscle(e.name)).find(g=>groups.includes(g));
 const next=recentGroup?groups[(groups.indexOf(recentGroup)+1)%groups.length]:'Chest';
 const art=({Chest:'chest',Arms:'biceps',Back:'back',Shoulders:'shoulders'})[next];
 const activeExercise=state.draft?.ex?.[index||0];
 const activeGroup=activeExercise?muscle(activeExercise.name):next;
 const focusGroup=groups.includes(activeGroup)?activeGroup:next;
 const focusArt=({Chest:'chest',Arms:'biceps',Back:'back',Shoulders:'shoulders'})[focusGroup];
 const activityMax=Math.max(1,...Object.values(activities));
 const rows=['Chest','Back','Arms','Shoulders'].map(group=>'<div class="v106-activityrow"><strong>'+group+'</strong><div class="v106-bar"><i style="width:'+Math.round(activities[group]/activityMax*100)+'%"></i></div><small>'+activities[group]+' sets</small></div>').join('');
 const coaching=count>=goal?'Weekly goal achieved. Prioritise recovery and good technique.':count?count+' of '+goal+' planned sessions completed. Keep building consistency.':'Your next session is ready when you are. Choose a muscle group to begin.';
 const focusAction=state.draft?'resumeHomeWorkout()':'startHomeWorkout(\''+next+'\')';
 const focusButton=state.draft?'RESUME WORKOUT ❯':'START '+next.toUpperCase()+' ❯';
 const focus='<div class="v106-focus"><img src="assets/muscle-'+focusArt+'.webp" alt="'+focusGroup+' muscle illustration"><div><strong>'+focusGroup.toUpperCase()+'</strong><small>'+(state.draft?'WORKOUT IN PROGRESS':'YOUR NEXT MUSCLE GROUP')+'</small></div></div><button class="v106-go" onclick="'+focusAction+'">'+focusButton+'</button><button class="v106-subbutton" onclick="txChooseMuscle(\''+next+'\')">BUILD WORKOUT</button>';
 const weekly='<div class="v106-week"><div class="v106-ring" style="--p:'+percent+'%"><strong>'+count+'/'+goal+'</strong><small>SESSIONS</small></div><div><strong>'+count+' COMPLETED</strong><p>'+Math.max(0,goal-count)+' REMAINING</p><small>'+percent+'% of your weekly goal</small></div></div><div class="v106-bar v106-progress"><i style="width:'+percent+'%"></i></div>';
 const strength='<div class="v106-graph">'+graph(weekdaySeries())+'</div><div class="v106-graphlabel"><strong>'+volumeKg.toLocaleString()+' kg</strong><small>WEEKLY TRAINING VOLUME</small></div>';
 const coach='<p class="v106-coachtext">'+esc(coaching)+'</p><div class="v106-coachfacts"><span>'+count+' WORKOUTS THIS WEEK</span><span>'+sets+' LOGGED SETS</span></div><button class="v106-subbutton" onclick="go(\'generator\')">OPEN KILLA COACH ›</button>';
 const recentCard=recent?'<section class="v106-last"><div><small>LAST COMPLETED SESSION</small><strong>'+esc(recent.name||'Workout')+'</strong><span>'+new Date(recent.date).toLocaleDateString('en-AU')+'</span></div><div><strong>'+Math.round(volume(recent)).toLocaleString()+' kg</strong><small>TRAINING VOLUME</small></div><button onclick="go(\'progress\')" aria-label="Open history">›</button></section>':'<section class="v106-last"><strong>YOUR NEXT WORKOUT STARTS HERE</strong><button onclick="go(\'train\')">TRAIN ›</button></section>';
 return '<div class="v106-home">'
 +'<section class="v106-hero"><small>YOUR PERSONAL TRAINING SYSTEM</small><h1>WELCOME BACK</h1><p>TRAIN <em>•</em> PROGRESS <em>•</em> RECOVER <em>•</em> REPEAT</p></section>'
 +'<div class="v106-herostats"><div><strong>'+state.history.length+'</strong><small>TOTAL SESSIONS</small></div><div><strong>'+count+'/'+goal+'</strong><small>THIS WEEK</small></div><div><strong>'+sets+'</strong><small>WORKING SETS</small></div></div>'
 +'<div class="v106-grid">'
 +card('WEEKLY WORKOUTS','◉',weekly,"go(\'progress\')")
 +card("TODAY'S FOCUS",'▦',focus,null)
 +card('MUSCLE ACTIVITY','♡',rows+'<small class="v106-muted">Working sets recorded this week</small>',"go(\'progress\')")
 +card('STRENGTH PROGRESS','↗',strength,"go(\'progress\')")
 +card('COACH FEEDBACK','✧',coach,null)
 +'</div>'+recentCard+'</div>';
};
window.startHomeWorkout=function(group){if(typeof smartBuild!=='function'||typeof smartStart!=='function')return txChooseMuscle(group);smartGroup=group;smartPreview=smartBuild();smartStart()};
window.resumeHomeWorkout=function(){if(state.draft)start()};

if(typeof render==='function')render();
})();