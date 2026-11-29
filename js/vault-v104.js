/* KILLA FITNESS V10.4 | Titanium Exercise Vault.
  Preserves all exercise names, workout storage, progression and training modes.
  Existing 45 dedicated exercise visuals render where available; new entries show
  honest anatomy placeholders until dedicated images are created. */
(()=>{
'use strict';
const equipmentList=['All','Barbell','Dumbbells','Cable','Machine','Smith Machine','Plate Loaded','Bodyweight'];
const classicCount=45;
let vaultEquipment='All',vaultLimit=24;
const armType=n=>/curl|biceps|preacher|hammer|spider|zottman|drag curl|wrist curl/i.test(n)&&!/triceps/i.test(n)?'Biceps':'Triceps';
const groupName=x=>x[1]==='Arms'?armType(x[0]):x[1];
const catalogueCount=()=>catalog.length;
const breakdown=()=>['Chest','Back','Shoulders','Biceps','Triceps','Core','Legs'].map(g=>({name:g,count:catalog.filter(x=>groupName(x)===g).length}));
const categories=[['All','All'],['Chest','Chest'],['Back','Back'],['Shoulders','Shoulders'],['Biceps','Biceps'],['Triceps','Triceps'],['Core','Core'],['Legs','Legs']];
const oldImg=img;
const visualFor=name=>oldImg(name);
const matches=()=>{
 const q=String(vaultSearch||'').toLowerCase().trim();
 return catalog.map((x,i)=>({x,i})).filter(({x})=>
  (vaultGroup==='All'||groupName(x)===vaultGroup||(vaultGroup==='Arms'&&x[1]==='Arms'))&&
  (vaultEquipment==='All'||x[2]===vaultEquipment)&&
  (!q||x.join(' ').toLowerCase().includes(q)||groupName(x).toLowerCase().includes(q)));
};
window.killaVaultSetGroup=g=>{vaultGroup=g;vaultLimit=24;updateVault();};
window.killaVaultSetEquip=e=>{vaultEquipment=e;vaultLimit=24;updateVault();};
window.killaVaultMore=()=>{vaultLimit+=24;updateVault();};
window.killaVaultSearch=v=>{vaultSearch=v;vaultLimit=24;let cards=$('libraryCards');if(cards)cards.innerHTML=libraryCards(vaultSearch);};
vaultFilters=function(){
 return '<div class="v104-groups">'+categories.map(([g,l])=>
  '<button type="button" class="'+(vaultGroup===g?'selected':'')+'" onclick="killaVaultSetGroup(\''+g+'\')">'+esc(l)+' <span>'+catalog.filter(x=>g==='All'||groupName(x)===g).length+'</span></button>').join('')+'</div>'
 +'<div class="v104-equip"><label for="vaultEquipment">EQUIPMENT</label><select id="vaultEquipment" onchange="killaVaultSetEquip(this.value)">'+equipmentList.map(t=>
   '<option value="'+esc(t)+'" '+(vaultEquipment===t?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></div>';
};
library=function(){
 const stats=breakdown();
 return '<div class="vault-page v104-vault">'
  +'<section class="v104-hero"><div class="v104-hero-text"><span class="v104-tag">KILLA FITNESS // TITANIUM ELITE</span><h1><em>3D</em> EXERCISE<br>VAULT</h1><p>Full exercise library · interactive training reference</p><span class="v104-subnote">Real renders where available · anatomy previews for remaining entries</span></div><img src="assets/muscle-chest.webp" alt="Silver anatomical chest illustration" loading="lazy"></section>'
  +'<section class="v104-total"><div class="v104-total-main"><small>TOTAL EXERCISES</small><strong>'+catalogueCount()+'</strong><span>CATALOGUED MOVEMENTS</span></div><div class="v104-total-grid">'+stats.map(g=>'<div><b>'+g.count+'</b><span>'+esc(g.name)+'</span></div>').join('')+'</div></section>'
  +'<div class="v104-head"><div><span>EXPLORE THE VAULT</span><h2>FIND YOUR NEXT MOVEMENT</h2></div><small>WORKOUT-READY EXERCISES</small></div>'
  +'<label class="v104-search">SEARCH EXERCISES<input id="vaultSearchInput" type="search" placeholder="Search exercises, equipment, muscle…" value="'+esc(vaultSearch)+'" oninput="killaVaultSearch(this.value)"></label>'
  +'<div id="vaultFilters">'+vaultFilters()+'</div>'
  +'<div id="libraryCards" class="vault-grid v104-grid">'+libraryCards(vaultSearch)+'</div></div>';
};
libraryCards=function(){
 const all=matches(),shown=all.slice(0,vaultLimit);
 const cards=shown.map(({x,i})=>{
  const dedicated=i<classicCount,sub=groupName(x);
  return '<button type="button" class="vault-tile v104-tile" onclick="exerciseDetails('+i+')" aria-label="View '+esc(x[0])+' details">'
   +'<div class="v104-art">'+visualFor(x[0])+'<span class="v104-art-tag">'+(dedicated?'EXERCISE RENDER':'ANATOMY REFERENCE')+'</span></div>'
   +'<span class="vault-tile-title">'+esc(x[0])+'</span>'
   +'<small>'+esc(sub)+' · '+esc(x[2])+'</small>'
   +'<span class="vault-tile-link">VIEW DETAILS <b>↗</b></span></button>';
 }).join('');
 return '<div class="v104-match-count">'+all.length+' MATCHING EXERCISES'+(vaultLimit<all.length?' · SHOWING '+shown.length:'')+'</div>'
  +(all.length?cards:'<p class="v104-empty">No exercises match the selected filters.</p>')
  +(vaultLimit<all.length?'<div class="v104-more"><button type="button" onclick="killaVaultMore()">SHOW MORE EXERCISES ('+(all.length-vaultLimit)+' REMAINING)</button></div>':'');
};
const oldDetails=exerciseDetails;
exerciseDetails=function(i,tab='exercise',swap=false){oldDetails(i,tab,swap)};
const previousUpdate=updateVault;
updateVault=function(){
 const f=$('vaultFilters'),c=$('libraryCards');
 if(f)f.innerHTML=vaultFilters();
 if(c)c.innerHTML=libraryCards(vaultSearch);
};
if(typeof render==='function')render();
})();