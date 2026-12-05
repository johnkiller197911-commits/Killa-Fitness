/* KILLA FITNESS V10.8.1 — approved cinematic dashboard with original content restored. */
(function(){
'use strict';
if(typeof home!=='function'||typeof state==='undefined')return;
const originalCinematicHome=home;
const sets=h=>(h.exercises||[]).reduce((n,e)=>n+(e.sets||[]).filter(valid).length,0);
const safe=x=>esc(x==null?'':x);
function panel(title,symbol,content,click){
 return '<section class="k1081-panel"><div class="k1081-panelhead"><span aria-hidden="true">'+symbol+'</span><h2>'+title+'</h2>'
   +(click?'<button type="button" onclick="'+click+'" aria-label="View '+title+'">›</button>':'')+'</div>'
   +'<div class="k1081-panelbody">'+content+'</div></section>';
}
function additions(){
 const w=week(),goal=Math.max(1,Number(state.settings.goal)||5),n=w.length;
 const totalSets=w.reduce((a,h)=>a+sets(h),0);
 const activity={Chest:0,Back:0,Shoulders:0,Arms:0};
 w.forEach(h=>(h.exercises||[]).forEach(e=>{const group=muscle(e.name);if(Object.prototype.hasOwnProperty.call(activity,group))activity[group]+=(e.sets||[]).filter(valid).length}));
 const mx=Math.max(1,...Object.values(activity));
 const bars=['Chest','Back','Arms','Shoulders'].map(g=>'<a class="k1081-activity-row" href="#set-volume?group='+g+'"><strong>'+g.toUpperCase()+'</strong><div class="k1081-track"><i style="width:'+Math.round(activity[g]/mx*100)+'%"></i></div><small>'+activity[g]+' SETS</small></a>').join('');
 const message=n>=goal?'WEEKLY TARGET ACHIEVED. Recover well and maintain good technique.':n>0?'KEEP BUILDING CONSISTENCY. '+n+' OF '+goal+' WORKOUTS COMPLETED THIS WEEK.':'YOUR NEXT WORKOUT IS READY. CHOOSE A MUSCLE GROUP AND START TRAINING.';
 const coach='<p class="k1081-coach-text">'+safe(message)+'</p><div class="k1081-pills"><span>'+n+' WORKOUTS</span><span>'+totalSets+' WORKING SETS</span><span>'+Math.max(0,goal-n)+' REMAINING</span></div><button class="k1081-link" type="button" onclick="go(\'generator\')">OPEN KILLA COACH ›</button>';
 const recent=state.history.at(-1);
 const last=recent?'<div class="k1081-last"><div><small>LAST COMPLETED WORKOUT</small><strong><a href="'+safe(replayURL(recent,'home'))+'">'+safe(recent.name||'Workout')+'</a></strong><span>'+safe(new Date(recent.date).toLocaleDateString('en-AU'))+'</span></div><div><b>'+sets(recent)+'</b><small>WORKING SETS</small></div></div><button class="k1081-link" type="button" onclick="go(\'calendar\')">VIEW SESSION HISTORY ›</button>'
 :'<p>NO COMPLETED WORKOUTS RECORDED YET.</p><button class="k1081-link" type="button" onclick="go(\'train\')">OPEN TRAINING ›</button>';
 return '<div class="k1081-intro"><small>THE COMPLETE KILLA DASHBOARD</small><h2>PERFORMANCE COMMAND CENTRE</h2></div>'
 +'<div class="k1081-extras">'
 +panel('MUSCLE ACTIVITY','♡',bars+'<p class="k1081-note">Sets completed by muscle group this week</p>',"go('set-volume')")
 +panel('SET VOLUME','▥','<div class="k1081-total"><strong>'+totalSets.toLocaleString('en-AU')+'</strong><span>WORKING SETS THIS WEEK</span></div><p class="k1081-note">Completed sets across this week’s sessions.</p>',"go('set-volume')")
 +panel('COACH FEEDBACK','✧',coach,null)
 +panel('LAST COMPLETED SESSION','▦',last,recent?"location.hash=replayURL(state.history.at(-1),'home')":"go('calendar')")
 +'</div>';
}
home=function(){
 const html=originalCinematicHome();
 const marker='<p class="k108-footer-label">';
 return html.includes(marker)?html.replace(marker,additions()+marker):html+additions();
};
if(typeof render==='function')render();
})();