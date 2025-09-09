
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('service-worker.js').catch(()=>{}));}
const $ = s=>document.querySelector(s);
const todayDateLabel=$('#today-date'), todayMealsList=$('#today-meals'), todayWorkoutsList=$('#today-workouts'), calStat=$('#stat-cal'), proStat=$('#stat-pro'), woStat=$('#stat-wo'), calProgress=$('#cal-progress'), calWarning=$('#cal-warning'), quickFoods=$('#quick-foods'), quickWOs=$('#quick-workouts'), todayWorkoutBox=$('#today-workout');

const FOODS=[
{name:'Rice 1 cup', kcal:200, protein:4},
{name:'Egg (1 pc)', kcal:70, protein:6},
{name:'Chicken breast 100g', kcal:165, protein:31},
{name:'Potato 100g', kcal:77, protein:2},
{name:'Pork 100g', kcal:250, protein:26},
{name:'Tuna can (180g)', kcal:220, protein:40},
{name:'Sisig (1 cup)', kcal:400, protein:20},
{name:'Bicol Express (1 cup)', kcal:350, protein:18},
{name:'Kikiam (1 pc)', kcal:35, protein:2},
{name:'Quail egg fried (1 pc)', kcal:14, protein:1.2},
{name:'Fishball (1 pc)', kcal:20, protein:1},
{name:'Kopiko Blanca Twin Pack', kcal:120, protein:0},
{name:'Milo Sachet', kcal:110, protein:2}
];

const SEQ=['Rest','Pull','Legs','Push','Rest','Pull','Legs']; // repeating 7-day seq
const WORKOUTS={
  'Rest':{name:'Rest / Active Recovery', details:'Light walk 15-30 mins or stretching.'},
  'Pull':{name:'Pull (Back & Biceps)', details:'One-arm DB Row 4x10/arm, DB Curl 3x12, Hammer Curl 3x12, Rear Delt Raises 3x12.'},
  'Legs':{name:'Legs & Core', details:'DB Squat 4x12, DB Deadlift 4x10, Lunges 3x10/leg, Leg Raises 3x15.'},
  'Push':{name:'Push (Chest & Shoulders)', details:'DB Bench Press 4x10, DB Shoulder Press 4x10, Side Raises 3x12-15, Push-ups 2 sets to failure.'}
};

const S = {
  get d(){return localStorage.getItem('hf-date')||new Date().toISOString().slice(0,10)},
  set d(v){localStorage.setItem('hf-date',v)},
  get data(){return JSON.parse(localStorage.getItem('hf-data')||'{}')},
  set data(v){localStorage.setItem('hf-data',JSON.stringify(v))},
  get settings(){return JSON.parse(localStorage.getItem('hf-settings')||'{"targetCal":1900,"targetPro":160,"seqIdx":0,"weightTarget":75}')},
  set settings(v){localStorage.setItem('hf-settings',JSON.stringify(v))}
};

function ensureDay(d){const data=S.data; data[d]=data[d]||{meals:[],workouts:[],progress:null}; S.data=data;}
function fmtDate(d){return new Date(d+'T00:00:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});}
function renderQuickFoods(){quickFoods.innerHTML='';FOODS.forEach(f=>{const b=document.createElement('button');b.className='btn btn-outline-secondary btn-sm';b.textContent=`${f.name} • ${f.kcal} kcal`;b.addEventListener('click',()=>addMeal(f.name,f.kcal,f.protein));quickFoods.appendChild(b);});}
function renderQuickWOs(){quickWOs.innerHTML='';Object.keys(WORKOUTS).forEach(k=>{const w=WORKOUTS[k];const b=document.createElement('button');b.className='btn btn-outline-secondary btn-sm';b.textContent=`${w.name} — ${w.details}`;b.addEventListener('click',()=>addWorkout(w.name,w.details));quickWOs.appendChild(b);});}

function addMeal(name,kcal,protein){const d=S.d;ensureDay(d);const data=S.data;const type=document.getElementById('meal-type').value;data[d].meals.push({type,name,kcal,protein,t:Date.now()});S.data=data;renderToday();}
function addCustom(){const type=document.getElementById('meal-type').value;const name=prompt('Food name:'); if(!name) return; const kcal=parseFloat(prompt('Calories:')||'0')||0; const protein=parseFloat(prompt('Protein (g):')||'0')||0; addMeal(name,kcal,protein);}
function addWorkout(name,details){const d=S.d;ensureDay(d);const data=S.data;data[d].workouts.push({name,details,t:Date.now()});S.data=data;renderToday();}
function delItem(kind,idx){const d=S.d;ensureDay(d);const data=S.data;data[d][kind].splice(idx,1);S.data=data;renderToday();}

// sequence helpers
function seqIdx(){return S.settings.seqIdx||0}
function setSeq(i){const st=S.settings;st.seqIdx=(i+SEQ.length)%SEQ.length;S.settings=st;}
function currentSeq(){return SEQ[seqIdx()];}
function markDone(){const cur=currentSeq(); addWorkout(WORKOUTS[cur].name+' (completed)',WORKOUTS[cur].details+' (completed)'); setSeq(seqIdx()+1); renderToday(); alert('Workout marked done — next workout set.');}

// render today's workout box
function renderTodayWorkout(){const cur=currentSeq();const w=WORKOUTS[cur]; todayWorkoutBox.innerHTML = `<div class="card mb-2"><div class="card-body"><strong>${w.name}</strong><p class="small">${w.details}</p><div class="d-grid gap-2"><button id="mark-done" class="btn btn-success">✔ Mark as Done</button></div></div></div>`; document.getElementById('mark-done').addEventListener('click',()=>{ if(confirm('Mark this workout as done?')) markDone(); });}

// render today
function renderToday(){const d=S.d; ensureDay(d); todayDateLabel.textContent = fmtDate(d); const day=S.data[d]; todayMealsList.innerHTML=''; let kc=0, pr=0; day.meals.forEach((m,i)=>{kc+=m.kcal; pr+=m.protein; const li=document.createElement('li'); li.className='list-group-item d-flex justify-content-between align-items-start'; li.innerHTML=`<div><strong>${m.type}:</strong> ${m.name}<br><small>${m.kcal} kcal • ${m.protein}g</small></div><button class="btn btn-sm btn-outline-danger">✕</button>`; li.querySelector('button').addEventListener('click',()=>delItem('meals',i)); todayMealsList.appendChild(li);}); todayWorkoutsList.innerHTML=''; day.workouts.forEach((w,i)=>{const li=document.createElement('li');li.className='list-group-item d-flex justify-content-between align-items-start';li.innerHTML=`<div><strong>${w.name}</strong><br><small>${w.details}</small></div><button class="btn btn-sm btn-outline-danger">✕</button>`; li.querySelector('button').addEventListener('click',()=>delItem('workouts',i)); todayWorkoutsList.appendChild(li);}); calStat.textContent=Math.round(kc); proStat.textContent=Math.round(pr); woStat.textContent=day.workouts.length; // cal progress
  const target=S.settings.targetCal||1900; const pct=Math.min(100,Math.round((kc/target)*100)); calProgress.style.width=pct+'%'; calProgress.textContent=pct+'%'; if(kc>target){calProgress.className='progress-bar bg-danger'; calWarning.textContent='❌ You exceeded your daily calories!'; calWarning.style.color='#c82333';}else if(kc>=0.9*target){calProgress.className='progress-bar bg-warning'; calWarning.textContent='⚠️ You are close to your calorie goal.'; calWarning.style.color='#856404';}else{calProgress.className='progress-bar bg-success'; calWarning.textContent='';} renderHistories(); renderProgress(); renderTodayWorkout(); renderQuickFoods(); renderQuickWOs();}

// histories
function renderHistories(){const hm=$('#meals-history'), hw=$('#workouts-history'); const data=S.data; const dates=Object.keys(data).sort().reverse().slice(0,60); let html='<div class="list-group">'; dates.forEach(d=>{const day=data[d]; const kcal=day.meals.reduce((a,b)=>a+b.kcal,0); const pr=day.meals.reduce((a,b)=>a+b.protein,0); html+=`<div class="list-group-item"><strong>${fmtDate(d)}</strong> — ${kcal} kcal • ${Math.round(pr)}g protein<br>`; day.meals.forEach(m=>{html+=`<small>${m.type}: ${m.name} (${m.kcal} kcal)</small><br>`;}); html+='</div>';}); html+='</div>'; hm.innerHTML=html; let htmlw='<div class="list-group">'; dates.forEach(d=>{const day=data[d]; if(day.workouts.length===0) return; htmlw+=`<div class="list-group-item"><strong>${fmtDate(d)}</strong><br>`; day.workouts.forEach(w=>{htmlw+=`<small>${w.name}: ${w.details}</small><br>`;}); htmlw+='</div>';}); htmlw+='</div>'; hw.innerHTML=htmlw;}

// progress & chart
let chart=null;
function saveProgress(){ const w=parseFloat($('#weight-input').value||'0'); const waist=parseFloat($('#waist-input').value||'0'); if(!w && !waist){alert('Enter weight or waist'); return;} const d=S.d; ensureDay(d); const data=S.data; data[d].progress={weight:w||null,waist:waist||null,t:Date.now()}; S.data=data; renderProgress(); alert('Saved'); }
function renderProgress(){ const ul=$('#progress-log'); ul.innerHTML=''; const entries=[]; Object.entries(S.data).forEach(([d,day])=>{ if(day.progress) entries.push({d, ...day.progress}); }); entries.sort((a,b)=>a.d<b.d?1:-1); entries.forEach(e=>{ const li=document.createElement('li'); li.className='list-group-item d-flex justify-content-between align-items-start'; const parts=[]; if(e.weight) parts.push('Weight: '+e.weight+' kg'); if(e.waist) parts.push('Waist: '+e.waist+' cm'); li.innerHTML=`<div><strong>${fmtDate(e.d)}</strong><br><small>${parts.join(' • ')}</small></div>`; ul.appendChild(li); }); // chart
  const items=[]; Object.entries(S.data).forEach(([d,day])=>{ if(day.progress && day.progress.weight) items.push({d,w:day.progress.weight}); }); items.sort((a,b)=> a.d<b.d?-1:1); const labels=items.map(i=>fmtDate(i.d)); const data=items.map(i=>i.w); const ctx=document.getElementById('weightChart').getContext('2d'); if(chart) chart.destroy(); chart=new Chart(ctx,{type:'line',data:{labels,datasets:[{label:'Weight (kg)',data,tension:0.2,fill:false,borderColor:'#0a74da'}]},options:{responsive:true,maintainAspectRatio:false,scales:{y:{beginAtZero:false}}}}); // weight progress bar
  const target=S.settings.weightTarget||75; $('#weight-target').value=target; if(data.length>0){ const latest=data[data.length-1]; const pct=Math.min(100,Math.round(((latest/target)*100))); $('#weight-progress').style.width=pct+'%'; $('#weight-progress').textContent=pct+'%'; } else { $('#weight-progress').style.width='0%'; $('#weight-progress').textContent='0%'; } }

// settings / import / export
function saveSettings(){ const c=parseInt($('#target-cal').value||'0')||1900; const p=parseInt($('#target-pro').value||'0')||160; const wt=parseFloat($('#weight-target').value||'0')||S.settings.weightTarget||75; const st=S.settings; st.targetCal=c; st.targetPro=p; st.weightTarget=wt; S.settings=st; alert('Saved'); renderToday(); }
function exportData(){ const payload={date:S.d,data:S.data,settings:S.settings,exportedAt:new Date().toISOString()}; const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='herofit-data.json'; a.click(); }
function importData(){ $('#import-file').click(); }
$('#import-file').addEventListener('change', (e)=>{ const f=e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ try{ const obj=JSON.parse(r.result); if(obj.date) S.d=obj.date; if(obj.data) S.data=obj.data; if(obj.settings) S.settings=obj.settings; renderToday(); alert('Import OK'); }catch(err){ alert('Invalid file'); } }; r.readAsText(f);});
function resetApp(){ if(confirm('Reset all data?')){ localStorage.removeItem('hf-data'); localStorage.removeItem('hf-settings'); renderToday(); }} 

// date nav
$('#btn-prev').addEventListener('click',()=>{ shiftDay(-1); });
$('#btn-next').addEventListener('click',()=>{ shiftDay(1); });
$('#btn-today').addEventListener('click',()=>{ goToToday(); });

function shiftDay(delta){ const d=new Date(S.d+'T00:00:00'); d.setDate(d.getDate()+delta); S.d=d.toISOString().slice(0,10); renderToday(); }
function goToToday(){ S.d=new Date().toISOString().slice(0,10); renderToday(); }

// buttons
document.getElementById('add-custom').addEventListener('click', addCustom);
document.getElementById('add-workout').addEventListener('click', ()=>{ const d=prompt('Workout name'); const de=prompt('Details'); if(d) addWorkout(d,de||''); });
document.getElementById('save-progress').addEventListener('click', saveProgress);
document.getElementById('save-settings').addEventListener('click', saveSettings);
document.getElementById('export-data').addEventListener('click', exportData);
document.getElementById('import-data').addEventListener('click', importData);
document.getElementById('reset-app').addEventListener('click', resetApp);
document.getElementById('save-weight-target').addEventListener('click', ()=>{ const v=parseFloat($('#weight-target').value||'0'); const st=S.settings; st.weightTarget=v; S.settings=st; renderProgress(); alert('Weight target set'); });

// initial render
document.addEventListener('DOMContentLoaded',()=>{ ensureDay(S.d); const st=S.settings; if(!st.targetCal) { st.targetCal=1900; S.settings=st; } todayDateLabel.textContent=fmtDate(S.d); renderQuickFoods(); renderQuickWOs(); renderToday(); renderProgress(); });
