// Read completed workouts directly from the saved log, including earlier versions.
const insightGroups = ['Chest', 'Back', 'Shoulders', 'Arms'];
const insightParams = () => new URLSearchParams(location.hash.split('?')[1] || '');
const loggedSets = exercise => (exercise.sets || []).filter(valid);
function countWorkingSets(session, group) {
  return (session.exercises || []).reduce((n, e) =>
    n + (!group || muscle(e.name) === group ? loggedSets(e).length : 0), 0);
}
function insightDate(value, options = {weekday:'short', day:'numeric', month:'short'}) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString('en-AU', options);
}
function sessionKey(h) {
  return h.id == null ? 'index-' + state.history.indexOf(h) : 'id-' + h.id;
}
function replayURL(h, from = 'calendar') {
  return '#replay?' + new URLSearchParams({session:sessionKey(h),from});
}
function insightRow(h, from, group) {
  const n = countWorkingSets(h,group);
  return '<a class="insight-row" href="'+esc(replayURL(h,from))+'"><span><small>'+esc(insightDate(h.date))+'</small><strong>'+esc(h.name || 'Workout')+'</strong></span><b>'+n+' sets ›</b></a>';
}
function insightHead(kind, title, detail, back='home') {
  return '<div class="insight-hero '+kind+'"><a href="#'+esc(back)+'">‹ Back</a><h1>'+esc(title)+'</h1><p>'+esc(detail)+'</p></div>';
}
function recordedLoad(s) {
  const units={barbell:'per side',plate:'per side',dual:'per stack',dumbbell:'each',bodyweight:'added'};
  if(s.load && s.load.input != null) {
    if(s.load.type==='bodyweight' && Number(s.load.input)===0) return 'Bodyweight';
    return s.load.input+' kg'+(units[s.load.type]?' '+units[s.load.type]:'');
  }
  return s.kg+' kg';
}
function comparableLoad(a,b) {
  return (a.load?.type || 'total') === (b.load?.type || 'total') &&
    Number(a.kg)===Number(b.kg) && Number(a.load?.input ?? a.kg)===Number(b.load?.input ?? b.kg);
}
function exerciseLog(e, prior, expanded) {
  const sets=loggedSets(e);
  const rows=sets.map((s,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(recordedLoad(s))+'</td><td>'+esc(s.reps)+'</td><td>'+esc([s.technique && s.technique!=='Straight Sets'?s.technique:'',s.personalBest,s.effort].filter(Boolean).join(' · '))+'</td></tr>').join('');
  const comparison=prior && sets.map(s=>{
    const matches=loggedSets(prior).filter(old=>comparableLoad(old,s));
    if(!matches.length)return null;
    return {load:recordedLoad(s),gain:Number(s.reps)-Math.max(...matches.map(old=>Number(old.reps)))};
  }).filter(Boolean).sort((a,b)=>b.gain-a.gain)[0];
  const highlight=comparison?.gain>0?'<p class="insight-gain">+'+comparison.gain+' reps at '+esc(comparison.load)+' vs your previous '+esc(e.name)+' session</p>':'';
  return '<details class="insight-log"'+(expanded?' open':'')+'><summary>'+esc(e.name || 'Exercise')+' <small>'+sets.length+' sets</small></summary><table><thead><tr><th>Set</th><th>Load</th><th>Reps</th><th>Notes</th></tr></thead><tbody>'+rows+'</tbody></table>'+highlight+'</details>';
}
function sessionReplay(h, from='calendar', justFinished=false) {
  if(!h)return '<div class="insights">'+insightHead('replay','Workout unavailable','Choose another completed workout.','calendar')+'<a href="#calendar">View session history</a></div>';
  const previous=state.history.slice(0,state.history.indexOf(h)).reverse();
  const total=countWorkingSets(h);
  const stamp=insightDate(h.date,{weekday:'short',day:'numeric',month:'short',year:'numeric'});
  const duration=h.duration==null?'': ' · '+h.duration+' min';
  const mainGroup=h.exercises?.length ? muscle(h.exercises[0].name) : null;
  const lastGroup=mainGroup && previous.find(old=>countWorkingSets(old,mainGroup)>0);
  const diff=lastGroup ? countWorkingSets(h,mainGroup)-countWorkingSets(lastGroup,mainGroup) : null;
  const feedback=diff===null?'': '<p class="insight-gain">'+esc(mainGroup)+' set volume: '+(diff>0?'+':'')+diff+' sets vs previous '+esc(mainGroup.toLowerCase())+' session</p>';
  const prs=(h.exercises || []).flatMap(e=>loggedSets(e).filter(s=>s.personalBest).map(s=>'<li>'+esc(e.name)+' · '+esc(s.personalBest)+' · '+esc(recordedLoad(s))+' × '+esc(s.reps)+'</li>'));
  const awards=prs.length?'<details class="insight-log"><summary>Personal bests <small>'+prs.length+'</small></summary><ul>'+prs.join('')+'</ul></details>':'';
  const records=(h.exercises || []).map((e,i)=>{
    const prior=previous.find(session=>(session.exercises || []).some(x=>x.name===e.name));
    return exerciseLog(e,prior?.exercises.find(x=>x.name===e.name),i===0);
  }).join('');
  return '<div class="insights">'+insightHead('replay',justFinished?'Workout complete':'Session replay',h.name || 'Completed workout',from)+
    '<div class="insight-band"><strong>'+total+' working sets</strong><span>'+esc(stamp+duration)+'</span></div>'+
    feedback+awards+(records || '<p>No set details were saved for this workout.</p>')+'<a class="insight-row" href="#calendar">View session history ›</a></div>';
}
function replayView() {
  const p=insightParams();
  const from=p.get('from') || 'calendar';
  const allowed=/^(home|calendar|progress|training-week|set-volume(?:\?group=(?:Chest|Back|Shoulders|Arms|Legs|Core|Other))?)$/;
  return sessionReplay(state.history.find(h=>sessionKey(h)===p.get('session')),allowed.test(from)?from:'calendar');
}
function completedHistory() {
  const rows=state.history.slice().reverse().map(h=>insightRow(h,'calendar')).join('');
  return '<div class="insights">'+insightHead('history','Session history','Open a completed workout to see every logged set.')+(rows || '<p>No completed sessions yet.</p>')+'</div>';
}
function trainingWindow() {
  const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-(start.getDay()+6)%7);
  const last=new Date(start);last.setDate(last.getDate()-7);
  const end=new Date(start);end.setDate(end.getDate()+7);
  const during=(a,b)=>state.history.filter(h=>new Date(h.date)>=a && new Date(h.date)<b);
  return {start,end,current:during(start,end),previous:during(last,start)};
}
function trainingWeekView() {
  const {start,end,current}=trainingWindow();
  const sunday=new Date(end);sunday.setDate(sunday.getDate()-1);
  const goal=Math.max(1,Number(state.settings.goal)||5);
  const next=insightGroups.reduce((best,g)=>current.reduce((n,h)=>n+countWorkingSets(h,g),0)<current.reduce((n,h)=>n+countWorkingSets(h,best),0)?g:best);
  const groupSets=current.reduce((n,h)=>n+countWorkingSets(h,next),0);
  const rows=current.map(h=>insightRow(h,'training-week')).join('');
  const suggestion=state.draft?btn('Resume current workout','resumeHomeWorkout()','primary'):
    '<p>'+groupSets+' '+esc(next.toLowerCase())+' sets logged this week</p>'+btn('Preview '+next.toLowerCase()+' workout',"txChooseMuscle('"+next+"')",'primary');
  return '<div class="insights">'+insightHead('week','Training week',insightDate(start)+' – '+insightDate(sunday))+
    '<div class="insight-band"><strong>'+current.length+' / '+goal+'</strong><span>Weekly session goal</span></div><progress max="'+goal+'" value="'+Math.min(goal,current.length)+'"></progress>'+
    (rows || '<p>No sessions completed this week.</p>')+'<section class="insight-next"><h2>'+(current.length>=goal?'Weekly goal reached':'Next session')+'</h2>'+suggestion+'</section></div>';
}
function setVolumeView() {
  const {current,previous}=trainingWindow();
  const total=list=>list.reduce((n,h)=>n+countWorkingSets(h),0);
  const amount=total(current),last=total(previous),change=amount-last;
  const groups=[...new Set([...insightGroups,...current.flatMap(h=>(h.exercises || []).map(e=>muscle(e.name)))])];
  const group=groups.find(g=>g===insightParams().get('group'));
  const from=group?'set-volume?group='+encodeURIComponent(group):'set-volume';
  const totals=groups.map(g=>({g,n:current.reduce((n,h)=>n+countWorkingSets(h,g),0)}));
  const buttons=totals.map(({g,n})=>'<a class="insight-muscle" aria-current="'+(g===group)+'" href="#set-volume?group='+encodeURIComponent(g)+'"><span>'+esc(g)+'</span><b>'+n+'</b></a>').join('');
  const sessions=(group?current.filter(h=>countWorkingSets(h,group)>0):current).slice().reverse();
  const anatomy={Chest:'chest',Arms:'biceps',Back:'back',Shoulders:'shoulders',Legs:'legs',Core:'core'};
  const figure=anatomy[group]?'<img class="insight-anatomy" alt="'+esc(group)+' muscle highlight" src="assets/muscle-'+anatomy[group]+'.webp">':'';
  return '<div class="insights">'+insightHead('volume','Set volume',amount+' working sets this week')+
    '<div class="insight-band"><strong>'+amount+' sets</strong><span>'+ (previous.length?(change>0?'+':'')+change+' vs last week · '+last+' previously':'No previous week logged')+'</span></div>'+
    figure+'<div class="insight-groups">'+buttons+'</div><h2>'+(group?esc(group)+' sessions':'By session')+'</h2>'+
    (group?'<a href="#set-volume">Show all muscle groups</a>':'')+
    (sessions.map(h=>insightRow(h,from,group)).join('') || '<p>No matching sessions logged this week.</p>')+'</div>';
}
