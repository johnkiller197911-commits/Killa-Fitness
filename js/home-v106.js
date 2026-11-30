(function () {
  'use strict';
  const groups = ['Chest', 'Arms', 'Back', 'Shoulders'];
  const artwork = {Chest:'chest', Arms:'biceps', Back:'back', Shoulders:'shoulders', Core:'core', Legs:'legs'};
  let suggested, plan;

  window.startHomeSession = function () {
    if (state.draft) return start();
    if (!plan?.length) return txChooseMuscle(suggested);
    smartGroup = suggested;
    smartPreview = plan;
    smartStart();
  };

  home = function () {
    const workouts = week();
    const goal = Math.max(1, Number(state.settings.goal) || 5);
    const totals = Object.fromEntries(groups.map(group => [group, 0]));
    for (const workout of workouts) {
      for (const exercise of workout.exercises || []) {
        const group = muscle(exercise.name);
        if (group in totals) totals[group] += (exercise.sets || []).filter(valid).length;
      }
    }
    const recent = state.history.at(-1)?.exercises || [];
    const previous = recent.map(e => muscle(e.name)).find(group => groups.includes(group));
    suggested = groups[(groups.indexOf(previous) + 1) % groups.length];
    const draft = state.draft;
    if (!draft) {
      const original = smartGroup;
      try { smartGroup = suggested; plan = smartBuild(); }
      finally { smartGroup = original; }
    }
    const exercises = draft?.ex || plan || [];
    const current = draft ? Math.min(Math.max(index || 0, 0), Math.max(0, exercises.length - 1)) : 0;
    const exercise = exercises[current];
    const focus = draft ? (exercise && muscle(exercise.name)) || 'Workout' : suggested;
    const art = artwork[focus];
    const details = draft ? 'Exercise ' + (current+1) + ' of ' + exercises.length : smartMinutes + ' min · World Gym';
    const max = Math.max(1, ...Object.values(totals));
    const rows = ['Chest','Back','Arms','Shoulders'].map(group =>
      '<div class="kf-row"><span>'+group+'</span><i><b style="width:'+100*totals[group]/max+'%"></b></i><small>'+totals[group]+' sets</small></div>'
    ).join('');
    return `<div class="kf-home">
      <section class="kf-hero" style="--art:url('${art ? 'assets/muscle-'+art+'.webp' : 'hero-athlete.jpg'}')">
        <div class="kf-copy"><small>${draft ? 'Workout in progress' : 'Today’s focus'}</small>
        <h1>${esc(focus)}</h1><p>${details}</p>
        <small>${draft ? 'Current exercise' : 'First up'}</small><strong>${esc(exercise?.name || 'Choose your equipment')}</strong></div>
        <div class="kf-actions"><button onclick="startHomeSession()">${draft ? 'Resume' : 'Start'} ${esc(focus.toLowerCase())} ›</button>
        <button onclick="txChooseMuscle('${suggested}')">Build workout</button></div>
      </section>
      <div class="kf-stats"><button onclick="go('progress')" class="kf-week"><strong>Weekly workouts</strong>
        <span class="kf-ring" style="--done:${Math.min(100,100*workouts.length/goal)}%"><b>${workouts.length}/${goal}</b></span></button>
        <button onclick="go('progress')" class="kf-muscles"><strong>Muscle activity</strong>${rows}</button></div>
      <button class="kf-coach" onclick="go('generator')">Killa Coach <span>›</span></button>
    </div>`;
  };
  render();
})();