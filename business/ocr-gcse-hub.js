/* Shared engine for the OCR GCSE hubs. Each page has its own HUB, TOPICS, CONTENT and FORMULAS. */
function ri(a,b){ return Math.floor(Math.random()*(b-a+1))+a; }
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function gbp(n){ var neg=n<0; n=Math.abs(n); var s=(Math.round(n*100)%100===0)?n.toLocaleString('en-GB',{maximumFractionDigits:0}):n.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2}); return (neg?'−£':'£')+s; }
function num(n){ return n.toLocaleString('en-GB',{maximumFractionDigits:2}); }
function cap(s){ return s.charAt(0).toUpperCase()+s.slice(1); }
var ACTIVITIES=[
 {id:'theory',icon:'📘',title:'Notes',desc:'Clear notes, formulas and examples, with “tell me why” questions as you read.'},
 {id:'mcq',icon:'✅',title:'Multiple choice',desc:'Get one wrong and that option disappears. Your second go shows in purple.'},
 {id:'scenario',icon:'🧭',title:'Scenarios',desc:'Short business problems. Choose the best answer for each one.'},
 {id:'sort',icon:'🗂️',title:'Sort it',desc:'Put each card in the right group. You get a second go at any that you miss.'},
 {id:'lab',icon:'🎚️',title:'Break-even lab',desc:'Move the price, the costs and the sales, and watch a loss turn into a profit.'},
 {id:'forecast',icon:'🗓️',title:'Cash flow forecast',desc:'Fill in a three-month forecast. The business and the figures change every time.'},
 {id:'calc',icon:'🧮',title:'Calculator',desc:'New numbers every time. A wrong answer gives you a hint, and then the full method.'},
 {id:'missing',icon:'🔎',title:'Missing figures',desc:'One figure is missing from the formula. Work backwards to find it.'},
 {id:'matrix',icon:'🧩',title:'Make a decision',desc:'Sort arguments, decide what matters most and build a conclusion.'},
 {id:'exam',icon:'📝',title:'Exam practice',desc:'A case with J204-style questions, checklists and model answers. Mark your answer, then improve it.'}
];
var APP = document.getElementById('app');
var ITEMS = [];          // everything the student has answered in the current activity
var CUR = { topic:null, act:null, total:0 };
var STORE_P = HUB.key+'-progress', STORE_S = HUB.key+'-student';

function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;} return a; }
function load(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)); return v||d; }catch(e){ return d; } }
function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function topicById(id){ for(var i=0;i<TOPICS.length;i++) if(TOPICS[i].id===id) return TOPICS[i]; return null; }
function actById(id){ for(var i=0;i<ACTIVITIES.length;i++) if(ACTIVITIES[i].id===id) return ACTIVITIES[i]; return null; }
function toast(msg){ var t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(t._h); t._h=setTimeout(function(){t.classList.remove('show');},2600); }
function el(html){ var d=document.createElement('div'); d.innerHTML=html.trim(); return d.firstChild; }

/* ───────────── routing ───────────── */
function route(){
  var h=location.hash.replace(/^#\/?/,'').split('/');
  if(h[0]==='diagnostic'){ renderDiagnostic(); window.scrollTo(0,0); return; }
  if(h[0]==='review'){ renderReview(h[1]==='all'); window.scrollTo(0,0); return; }
  if(h[0]==='formulas'){ renderFormulas(); window.scrollTo(0,0); return; }
  if(h[0]==='t' && h[1] && CONTENT[h[1]]){ if(h[2] && actById(h[2]) && hasAct(h[1],h[2])) renderActivity(h[1],h[2]); else renderTopic(h[1]); }
  else renderHome();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
function hasAct(t,a){ var c=CONTENT[t]; return !!(c && c[a]); }

/* ───────────── progress ───────────── */
function setProgress(){
  if(!CUR.topic||!CUR.act) return;
  var p=load(STORE_P,{}); p[CUR.topic]=p[CUR.topic]||{};
  var s=stats(); p[CUR.topic][CUR.act]={ first:s.first, done:s.done, total:CUR.total, ts:Date.now() };
  save(STORE_P,p); updatePill();
}
function stats(){
  var s={done:0,first:0,second:0,shown:0};
  ITEMS.forEach(function(it){ if(!it.scored||!it.outcome) return; s.done++; s[it.outcome]++; });
  return s;
}
function rag(f,t){ if(!t) return ''; var r=f/t; return r>=0.7?'g':(r>=0.4?'a':'r'); }
function updatePill(){
  var p=document.getElementById('score-pill'); if(!p) return; var s=stats();
  p.innerHTML='First time: <b>'+s.first+'</b> / '+s.done+' answered'+(CUR.total?' · '+CUR.total+' in set':'');
  if(CUR.total && s.done===CUR.total && !document.getElementById('done-box')){
    var box=el('<div class="done-box" id="done-box"><h3 style="margin-top:0">Set complete 🎉</h3><p style="margin:0">You got <b>'+s.first+'</b> of '+s.done+' right first time. '
      +(s.second?'<span class="p-text">'+s.second+' on a second attempt.</span> ':'')+(s.shown?'<span class="p-text">'+s.shown+' needed the method or answer shown.</span> ':'')
      +'Press <b>Copy my work</b> to paste everything into OneNote or Word for Teams.</p></div>');
    var host=document.getElementById('done-host'); if(host) host.appendChild(box);
  }
}

/* ───────────── shared layout bits ───────────── */
function crumbs(parts){
  return '<nav class="crumbs">'+parts.map(function(p,i){ return (i?'<span class="sep">›</span>':'')+(p[1]?'<a href="'+p[1]+'">'+esc(p[0])+'</a>':'<span>'+esc(p[0])+'</span>'); }).join('')+'</nav>';
}
function studentBar(withTools){
  var s=load(STORE_S,{});
  return '<div class="student-bar"><label for="st-name">Name</label><input id="st-name" value="'+esc(s.name||'')+'" placeholder="Your name" oninput="saveStudent()">'
    +'<label for="st-class">Class</label><input id="st-class" value="'+esc(s.cls||'')+'" placeholder="e.g. 10B" style="width:110px" oninput="saveStudent()">'
    +'<span class="grow"></span>'+(withTools?'<span class="score-pill" id="score-pill"></span>':'')+'</div>';
}
function saveStudent(){ save(STORE_S,{ name:document.getElementById('st-name').value, cls:document.getElementById('st-class').value }); }

/* ───────────── HOME ───────────── */
function renderHome(){
  REVIEWING=false;
  CUR={topic:null,act:null,total:0}; ITEMS=[];
  document.title=HUB.full+' | BIZ-OMICS';
  var prog=load(STORE_P,{});
  APP.innerHTML=
   '<div class="print-header"><strong>BIZ-OMICS</strong><span>'+HUB.full+'</span></div>'
  +'<section class="hero"><div><span class="eyebrow">'+HUB.unit+'</span>'
  +'<h1>'+HUB.title+'</h1>'
  +'<p class="lead">Pick a topic, then pick how you want to practise: notes, multiple choice, calculations, decisions or exam questions. Most of it marks itself, and longer answers come with a checklist and a model answer. You can copy your work straight into OneNote or Word to hand in on Teams.</p></div>'
  +'<div class="hero-key"><h4>How marking works</h4>'
  +'<div class="key-row"><span class="key-dot" style="background:var(--green)"></span><span>Right first time.</span></div>'
  +'<div class="key-row"><span class="key-dot" style="background:var(--purple)"></span><span class="p-text">Purple = second attempt, hint used, or method/answer shown.</span></div>'
  +'<div class="key-row"><span class="key-dot" style="background:var(--blue)"></span><span><b>Copy my work</b> keeps the purple when pasted into OneNote or Word.</span></div></div></section>'
  +toolTiles()
  +'<div class="searchbar"><input id="hub-search" type="search" placeholder="Search topics, e.g. '+HUB.eg+'" oninput="filterTopics()" aria-label="Search topics"></div>'
  +'<div class="search-hint" id="search-hint"></div>'
  +'<div class="tiles" id="topic-tiles">'+TOPICS.map(function(t){
      var tp=prog[t.id]||{}, acts=Object.keys(tp).length, avail=ACTIVITIES.filter(function(a){return hasAct(t.id,a.id);}).length;
      var live=t.status==='live';
      return '<button class="tile'+(live?'':' soon')+'" data-id="'+t.id+'" '+(live?'onclick="location.hash=\'#/t/'+t.id+'\'"':'disabled aria-disabled="true"')+'>'
        +'<span class="ribbon'+(live?' live':'')+'">'+(live?'Open':'Coming soon')+'</span>'
        +'<span class="icon">'+t.icon+'</span><span class="num">Topic '+t.num+'</span><h3>'+esc(t.title)+'</h3><p>'+esc(t.desc)+'</p>'
        +(live?'<div class="prog"><i style="width:'+(avail?Math.round(acts/avail*100):0)+'%"></i></div><span class="prog-label">'+acts+' of '+avail+' activities started</span>':'')
        +'</button>';
    }).join('')+'</div>';
}
function filterTopics(){
  var q=document.getElementById('hub-search').value.trim().toLowerCase(), n=0;
  TOPICS.forEach(function(t){
    var hit=!q || (t.title+' '+t.desc+' '+t.keys).toLowerCase().indexOf(q)>-1;
    document.querySelector('.tile[data-id="'+t.id+'"]').style.display=hit?'':'none'; if(hit)n++;
  });
  document.getElementById('search-hint').textContent=q?(n?n+' topic'+(n>1?'s':'')+' match “'+q+'”':'No topics match “'+q+'”. Try another key term.'):'';
}

/* ───────────── TOPIC ───────────── */
function renderTopic(tid){
  CUR={topic:tid,act:null,total:0}; ITEMS=[];
  var t=topicById(tid), c=CONTENT[tid], prog=(load(STORE_P,{})[tid])||{};
  document.title=t.title+' | '+HUB.full;
  APP.innerHTML=crumbs([[HUB.short,'#/'],[t.title]])
  +'<div class="print-header"><strong>BIZ-OMICS</strong><span>'+esc(t.title)+'</span></div>'
  +'<span class="eyebrow">'+esc(c.spec)+'</span><h1>'+t.icon+' '+esc(t.title)+'</h1>'
  +'<p class="lead">Choose an activity. Start with Theory if this is new, or jump straight into practice.</p>'
  +studentBar(false)
  +'<div class="tiles">'+ACTIVITIES.filter(function(a){return hasAct(tid,a.id);}).map(function(a){
      var p=prog[a.id], chip='';
      if(p && a.id!=='theory' && p.done) chip='<span><span class="chip '+rag(p.first,p.done)+'">First time '+p.first+'/'+p.done+'</span>'+(p.total&&p.done<p.total?'<span class="chip a">'+p.done+'/'+p.total+' done</span>':'')+'</span>';
      else if(p && a.id==='theory') chip='<span><span class="chip g">Read</span></span>';
      return '<button class="tile" onclick="location.hash=\'#/t/'+tid+'/'+a.id+'\'"><span class="icon">'+a.icon+'</span><h3>'+esc(a.title)+'</h3><p>'+esc(a.desc)+'</p>'+chip+'</button>';
    }).join('')+'</div>';
}

/* ───────────── ACTIVITY shell ───────────── */
function renderActivity(tid,aid){
  REVIEWING=false;
  var t=topicById(tid), a=actById(aid), c=CONTENT[tid];
  CUR={topic:tid,act:aid,total:0}; ITEMS=[];
  var title=(aid==='chart')?a.title:a.title;
  document.title=a.title+' · '+t.title+' | '+HUB.full;
  var tools = aid==='theory'
    ? '<button class="btn btn-ghost btn-sm" onclick="window.print()">🖨 Print notes</button>'
    : '<button class="btn btn-sm" onclick="copyWork()">📋 Copy my work</button><button class="btn btn-ghost btn-sm" onclick="downloadWord()">⬇ Download for Word</button>'
      +((aid==='calc'||aid==='missing'||aid==='mcq'||aid==='variance'||aid==='forecast'||aid==='amend'||aid==='dashboard')?'<button class="btn btn-ghost btn-sm" onclick="renderActivity(CUR.topic,CUR.act)">↻ New set</button>':'');
  APP.innerHTML=crumbs([[HUB.short,'#/'],[t.title,'#/t/'+tid],[a.title]])
  +'<div class="print-header"><strong>BIZ-OMICS</strong><span>'+esc(t.title)+' — '+esc(a.title)+'</span></div>'
  +'<div class="act-head"><div><span class="eyebrow">'+esc(c.spec)+'</span><h1>'+a.icon+' '+esc(title)+'</h1></div><div class="act-tools">'+tools+'</div></div>'
  +(aid==='theory'?'':studentBar(true))
  +'<div id="act-body"></div><div id="done-host"></div>'
  +(aid==='theory'?'':'<div class="act-tools" style="margin-top:1.2rem"><button class="btn btn-sm" onclick="copyWork()">📋 Copy my work</button><button class="btn btn-ghost btn-sm" onclick="downloadWord()">⬇ Download for Word</button><a class="btn btn-ghost btn-sm" href="#/t/'+tid+'">← Back to activities</a></div>');
  var body=document.getElementById('act-body');
  ({theory:actTheory,mcq:actMCQ,scenario:actScenario,forecast:actForecast,calc:actCalc,missing:actCalc,lab:actLab,sort:actSort,matrix:actMatrix,exam:actExam})[aid](body,c,aid);
  updatePill();
  window.scrollTo(0,0);
}

/* ───────────── THEORY ───────────── */
function actTheory(body,c){
  body.innerHTML='<div class="theory">'+c.theory+'</div>'
   +'<div class="card" style="margin-top:2rem"><h3>Ready to practise?</h3><p style="margin-bottom:.8rem">Test yourself on what you have just read.</p>'
   +'<a class="btn btn-sm" href="#/t/'+CUR.topic+'/mcq">Multiple choice →</a> '+(hasAct(CUR.topic,'calc')?'<a class="btn btn-ghost btn-sm" href="#/t/'+CUR.topic+'/calc">Calculator →</a>':'')+'</div>';
  var p=load(STORE_P,{}); p[CUR.topic]=p[CUR.topic]||{}; p[CUR.topic].theory={read:true,ts:Date.now()}; save(STORE_P,p);
  body.querySelectorAll('.tbl.stack').forEach(function(t){ var h=t.querySelectorAll('th'); t.querySelectorAll('tr').forEach(function(r){ r.querySelectorAll('td').forEach(function(d,i){ if(i>1) d.dataset.l=h[i].textContent; }); }); });
  body.querySelectorAll('.toc a').forEach(function(a){ a.addEventListener('click',function(e){ e.preventDefault(); var t=document.querySelector(a.getAttribute('href')); if(t) t.scrollIntoView({behavior:'smooth'}); }); });
}

/* ───────────── CHOICE component (MCQ, predictions, V·B·E·U) ─────────────
   spec: {q, o:[...], a:index, why}. Wrong once → that option disappears (purple second go).
   Wrong twice → answer shown in purple. */
function makeChoice(host, label, spec, group, onDone){
  var item={ kind:'choice', group:group||'', label:label, q:spec.q, rows:[], outcome:null, scored:true, why:spec.why||'' }; ITEMS.push(item);
  var order=shuffle(spec.o.map(function(t,i){return i;}));
  var card=el('<div class="qcard"><div class="qnum">'+esc(label)+'</div><div class="qtext">'+esc(spec.q)+'</div><div class="opts"></div><div class="fbh"></div></div>');
  var opts=card.querySelector('.opts'), fbh=card.querySelector('.fbh'), tries=0;
  order.forEach(function(oi,k){
    var b=el('<button class="opt"><span class="l">'+'ABCD'[k]+'</span><span>'+esc(spec.o[oi])+'</span></button>');
    b.onclick=function(){
      if(item.outcome) return;
      if(oi===spec.a){
        b.classList.add(tries?'right2':'right'); item.outcome=tries?'second':'first';
        item.rows.push({t:(tries?'Second attempt: ':'Answer: ')+spec.o[oi]+' ✓', c:tries?'p':'ok'});
        if(tries) card.querySelector('.qnum').insertAdjacentHTML('beforeend','<span class="tag-p">Second attempt</span>'); else { card.classList.add('done-first'); card.querySelector('.qnum').insertAdjacentHTML('beforeend','<span class="tag-g">First time</span>'); }
        fbh.innerHTML='<div class="fb '+(tries?'p':'ok')+'"><b>'+(tries?'Correct on your second attempt.':'Correct!')+'</b> '+esc(spec.why||'')+'</div>';
        finish();
      } else {
        tries++;
        item.rows.push({t:(tries===1?'First answer: ':'Second attempt: ')+spec.o[oi]+' ✗', c:tries===1?'bad':'p'});
        if(tries===1){
          b.classList.add('gone'); card.classList.add('second');
          fbh.innerHTML='<div class="fb p"><b>Not quite.</b> That option has been removed — have a second go.</div>';
        } else {
          b.classList.add('gone'); item.outcome='shown';
          opts.querySelectorAll('.opt').forEach(function(x){ x.disabled=true; });
          var right=opts.children[order.indexOf(spec.a)]; right.classList.add('shown');
          card.querySelector('.qnum').insertAdjacentHTML('beforeend','<span class="tag-p">Answer shown</span>');
          item.rows.push({t:'Correct answer shown: '+spec.o[spec.a], c:'p'});
          fbh.innerHTML='<div class="fb p"><b>The correct answer is “'+esc(spec.o[spec.a])+'”.</b> '+esc(spec.why||'')+'</div>';
          finish();
        }
      }
    };
    opts.appendChild(b);
  });
  function finish(){ if(spec.ref) srsRecord(spec.ref,item.outcome); opts.querySelectorAll('.opt').forEach(function(x){ x.disabled=true; }); if(item.why && item.outcome!=='first') item.rows.push({t:'Why: '+item.why, c:'p'}); else if(item.why) item.rows.push({t:'Why: '+item.why, c:''}); setProgress(); if(onDone) onDone(item); }
  host.appendChild(card);
  return item;
}

/* ───────────── MCQ ───────────── */
function actMCQ(body,c){
  body.innerHTML='<p class="note" style="margin-bottom:1rem">Both exam papers start with 15 multiple-choice questions, so these are real exam practice.</p>';
  var qs=shuffle(c.mcq.map(function(q,i){ return Object.assign({},q,{ref:{t:CUR.topic,k:'mcq',i:i}}); })); CUR.total=qs.length;
  qs.forEach(function(q,i){ makeChoice(body,'Question '+(i+1),q,''); });
}

/* ───────────── SCENARIOS ───────────── */
function actScenario(body,c){
  var sc=c.scenario; CUR.total=sc.groups.reduce(function(s,g){return s+g.items.length;},0);
  body.innerHTML='<p class="note" style="margin-bottom:1rem">'+esc(sc.intro)+'</p>';
  var n=0;
  sc.groups.forEach(function(g){
    body.insertAdjacentHTML('beforeend','<h2>'+esc(g.title)+'</h2>');
    var gi=sc.groups.indexOf(g); g.items.forEach(function(q,ii){ n++; makeChoice(body,'Scenario '+n,Object.assign({},q,{ref:{t:CUR.topic,k:'scen',g:gi,i:ii}}),g.title); });
  });
}

function actForecast(body,c){
  var f=c.forecast(), M=f.months;
  var tin=[0,1,2].map(function(k){return f.ins.reduce(function(s,r){return s+r.v[k];},0);});
  var tout=[0,1,2].map(function(k){return f.outs.reduce(function(s,r){return s+r.v[k];},0);});
  var net=[0,1,2].map(function(k){return tin[k]-tout[k];});
  var open=[f.open1], close=[];
  for(var k=0;k<3;k++){ close[k]=open[k]+net[k]; if(k<2) open[k+1]=close[k]; }
  var calcRows=[
    {key:'tin',name:'Total cash in',v:tin,hint:'Add up all the cash that comes in that month.'},
    {key:'tout',name:'Total cash out',v:tout,hint:'Add up all the cash that goes out that month, including anything that only happens once.'},
    {key:'net',name:'Net cash flow',v:net,hint:'Net cash flow = total cash in − total cash out. It can be negative.'},
    {key:'open',name:'Opening balance',v:open,hint:'Opening balance = the previous month’s closing balance.'},
    {key:'close',name:'Closing balance',v:close,hint:'Closing balance = opening balance + net cash flow.'}];
  var cells=[];
  calcRows.forEach(function(r){ for(var k=0;k<3;k++){ if(r.key==='open'&&k===0) continue;
    var it={kind:'calc',group:f.title,label:M[k]+' — '+r.name,q:M[k]+' '+r.name.toLowerCase(),rows:[],outcome:null,scored:true};
    ITEMS.push(it); cells.push({r:r,k:k,ans:r.v[k],tries:0,lock:false,it:it}); } });
  CUR.total=cells.length;
  var inp=function(id){ return '<input data-c="'+id+'" inputmode="decimal" style="width:100%;min-width:90px;background:var(--bg);border:1px solid var(--border);color:var(--text);border-radius:8px;padding:.35rem .45rem;font-family:var(--ff-mono);font-size:.86rem">'; };
  var th='<tr><th>£</th>'+M.map(function(m){return '<th>'+m+'</th>';}).join('')+'</tr>';
  var line=function(r){ return '<tr><td>'+esc(r.n)+'</td>'+r.v.map(function(v){return '<td class="mono">'+(v?num(v):'–')+'</td>';}).join('')+'</tr>'; };
  var crow=function(key){ var r=calcRows.filter(function(x){return x.key===key;})[0];
    return '<tr style="font-weight:600"><td>'+r.name+'</td>'+[0,1,2].map(function(k){
      if(key==='open'&&k===0) return '<td class="mono">'+num(f.open1)+'</td>';
      var idx=cells.findIndex(function(c){return c.r.key===key&&c.k===k;}); return '<td>'+inp(idx)+'<div class="fst" data-s="'+idx+'" style="font-size:.72rem;margin-top:.2rem"></div></td>'; }).join('')+'</tr>'; };
  body.innerHTML='<p class="note" style="margin-bottom:1rem">Fill in every empty box. Use a minus sign for a negative number. Each month’s closing balance becomes the next month’s opening balance. Press “New set” for a different business.</p>'
   +'<div class="case"><h4>'+esc(f.title)+'</h4><div style="overflow-x:auto"><table class="tbl">'+th
   +'<tr><td colspan="4"><b>Cash in</b></td></tr>'+f.ins.map(line).join('')+crow('tin')
   +'<tr><td colspan="4"><b>Cash out</b></td></tr>'+f.outs.map(line).join('')+crow('tout')
   +crow('net')+crow('open')+crow('close')+'</table></div>'
   +'<button class="btn btn-sm" id="f-chk" style="margin-top:.6rem">Check my forecast</button> <span class="note" id="f-msg"></span></div><div id="f-after"></div>';
  document.getElementById('f-chk').onclick=function(){
    var open_=cells.filter(function(c){return !c.lock;}); if(!open_.length) return;
    if(open_.some(function(c){return body.querySelector('input[data-c="'+cells.indexOf(c)+'"]').value.trim()==='';})){ toast('Fill in every box before you check.'); return; }
    open_.forEach(function(c){
      var i=cells.indexOf(c), el_=body.querySelector('input[data-c="'+i+'"]'), st=body.querySelector('.fst[data-s="'+i+'"]');
      var v=parseNum(el_.value), ok=!isNaN(v)&&Math.abs(v-c.ans)<=0.5, shown=isNaN(v)?el_.value:gbp(v);
      if(ok){ c.lock=true; c.it.outcome=c.tries?'second':'first'; c.it.rows.push({t:(c.tries?'Second attempt: ':'Answer: ')+shown+' ✓',c:c.tries?'p':'ok'});
        el_.style.borderColor=c.tries?'var(--purple)':'var(--green)'; st.innerHTML=c.tries?'<span class="p-text">2nd go ✓</span>':'<span style="color:var(--green2)">✓</span>'; }
      else { c.tries++;
        if(c.tries===1){ c.it.rows.push({t:'First answer: '+shown+' ✗',c:'bad'}); c.it.rows.push({t:'Hint: '+c.r.hint,c:'p'});
          el_.style.borderColor='var(--purple)'; el_.style.color='var(--purple)'; st.innerHTML='<span class="p-text">'+esc(c.r.hint)+'</span>'; }
        else { c.lock=true; c.it.outcome='shown'; c.it.rows.push({t:'Second attempt: '+shown+' ✗',c:'p'}); c.it.rows.push({t:'Answer shown: '+gbp(c.ans),c:'p'});
          el_.value=num(c.ans); st.innerHTML='<span class="p-text">Answer shown</span>'; }
      }
      if(c.lock) el_.disabled=true;
    });
    var left=cells.filter(function(c){return !c.lock;}).length;
    document.getElementById('f-msg').innerHTML=left?'<span class="p-text">'+left+' box'+(left>1?'es':'')+' to fix — second attempt in purple.</span>':'Forecast complete.';
    setProgress();
    if(!left){ this.style.display='none';
      var lowK=close.indexOf(Math.min.apply(null,close)), host=document.getElementById('f-after');
      host.innerHTML='<h2>Interpret your forecast</h2>';
      makeChoice(host,'Interpret 1',{q:'In which month is the closing balance lowest?',o:[M[lowK]].concat(M.filter(function(m,i){return i!==lowK;})).concat(['They are all the same']),a:0,
        why:'The lowest closing balance is '+gbp(close[lowK])+' in '+M[lowK]+'.'},'Interpreting the forecast');
      var neg=close.some(function(x){return x<0;});
      makeChoice(host,'Interpret 2',{q:neg?'The forecast shows the business going overdrawn. What is the most sensible first step?':'The forecast shows the balance stays positive. What should the owner still do?',
        o:neg?['Arrange an overdraft early, or delay the largest payment','Take out a 10-year loan to cover the shortfall','Cut prices to boost sales that month','Pay suppliers earlier to build goodwill']
             :['Keep comparing actual cash flow with the forecast each month','Assume that the forecast is right','Use the surplus to pay all suppliers early','Offer customers longer credit to win more sales'],a:0,
        why:neg?'Forecasting gives early warning, so the business can arrange finance or change the timing of spending before it runs short.':'Forecasts rely on predictions; comparing actual with forecast shows early if things are going wrong.'},'Interpreting the forecast');
      CUR.total+=2; updatePill();
    }
  };
}

function parseNum(s){
  s=String(s).trim().replace(/:1$/,'').replace(/[£,%\s]/g,'').replace(/(units?|years?|days?|hours?|people|p)$/i,'').replace(/^[−–]/,'-');
  if(s==='' ) return NaN; return Number(s);
}
function fmtAns(v,unit){ if(unit==='£') return gbp(v); if(unit==='%') return num(v)+'%'; if(unit==='ratio') return v.toFixed(2)+':1'; if(unit==='years'||unit==='days') return num(v)+' '+unit; if(unit==='index') return num(v); if(unit==='p') return num(v)+'p'; return num(v)+' '+(unit||'units'); }
function makeCalc(host,label,spec,group,onDone){
  var item={ kind:'calc', group:group||'', label:label, q:spec.q, rows:[], outcome:null, scored:true };
  ITEMS.push(item);
  var tol = spec.unit==='%' ? 0.051 : (spec.dp===0 ? 0.5 : 0.005);
  var pre = spec.unit==='£' ? '<span class="unit">£</span>' : '';
  var post = spec.unit==='%' ? '<span class="unit">%</span>' : ((spec.unit==='units'||spec.unit==='people'||spec.unit==='hours') ? '<span class="unit">'+spec.unit+'</span>' : (spec.unit==='ratio' ? '<span class="unit">: 1</span>' : ((spec.unit==='years'||spec.unit==='days'||spec.unit==='p') ? '<span class="unit">'+spec.unit+'</span>' : '')));
  var card=el('<div class="qcard"><div class="qnum">'+esc(label)+'</div><div class="qtext">'+esc(spec.q)+'</div>'
    +'<div class="calc-row">'+pre+'<input inputmode="decimal" autocomplete="off" aria-label="Your answer">'+post+'<button class="btn btn-sm">Check</button></div><div class="fbh"></div></div>');
  var inp=card.querySelector('input'), btn=card.querySelector('button'), fbh=card.querySelector('.fbh'), tries=0;
  function check(){
    if(item.outcome) return;
    var v=parseNum(inp.value);
    if(isNaN(v)){ toast('Type a number first.'); inp.focus(); return; }
    var ok=Math.abs(v-spec.ans)<=tol+1e-9;
    var shown=spec.unit==='ratio'?num(v)+':1':fmtAns(v,spec.unit);
    if(ok){
      item.outcome=tries?'second':'first'; item.rows.push({t:(tries?'Second attempt: ':'Answer: ')+shown+' ✓', c:tries?'p':'ok'});
      inp.classList.add(tries?'p':'ok');
      card.querySelector('.qnum').insertAdjacentHTML('beforeend', tries?'<span class="tag-p">Second attempt</span>':'<span class="tag-g">First time</span>');
      if(!tries) card.classList.add('done-first');
      fbh.insertAdjacentHTML('beforeend','<div class="fb '+(tries?'p':'ok')+'"><b>Correct'+(tries?' on your second attempt':'')+'!</b><div class="method">'+spec.method+'</div></div>');
      done();
    } else {
      tries++;
      if(tries===1){
        item.rows.push({t:'First answer: '+shown+' ✗', c:'bad'});
        item.rows.push({t:'Hint: '+spec.hint, c:'p'});
        card.classList.add('second'); inp.classList.add('p'); inp.value=''; inp.placeholder='Second attempt';
        fbh.innerHTML='<div class="fb p"><b>Not quite — here’s a hint.</b> '+esc(spec.hint)+'</div>';
        inp.focus();
      } else {
        item.outcome='shown'; item.rows.push({t:'Second attempt: '+shown+' ✗', c:'p'});
        item.rows.push({t:'Method shown: '+spec.method.replace(/<br>/g,' → ').replace(/<[^>]+>/g,''), c:'p'});
        card.querySelector('.qnum').insertAdjacentHTML('beforeend','<span class="tag-p">Method shown</span>');
        fbh.insertAdjacentHTML('beforeend','<div class="fb p"><b>Here’s the method. The answer is '+esc(fmtAns(spec.ans,spec.unit))+'.</b><div class="method">'+spec.method+'</div></div>');
        done();
      }
    }
  }
  function done(){ inp.disabled=true; btn.disabled=true; btn.style.display='none'; if(spec.ref) srsRecord(spec.ref,item.outcome); setProgress(); if(onDone) onDone(item); }
  btn.onclick=check; inp.onkeydown=function(e){ if(e.key==='Enter') check(); };
  host.appendChild(card); return item;
}
function actCalc(body,c,aid){
  var gens=shuffle(c[aid].map(function(g,i){ return {g:g,i:i}; })); CUR.total=gens.length;
  body.innerHTML='<p class="note" style="margin-bottom:1rem">'+(aid==='missing'
    ? 'One of the figures in the formula is missing. Work backwards to find it. '
    : 'The numbers change every time you press “New set”. ')
    +'Type numbers only — you can include £ or commas. Use a minus sign for a negative figure.'+(CUR.topic==='breakeven'?' Round a break-even quantity up to a whole number.':'')+'</p>';
  gens.forEach(function(o,i){ var s=o.g(); s.ref={t:CUR.topic,k:aid,i:o.i}; makeCalc(body,'Question '+(i+1)+' · '+s.label,s,''); });
}

/* ───────────── BREAK-EVEN LAB: two bars, revenue against total costs ───────────── */
var LB=null;
function actLab(body,c){
  var L=c.lab; LB={L:L,v:Object.assign({},L.base)}; CUR.total=L.predict.length;
  var sl=function(k,lab,pre){ var m=L.max[k]; return '<div class="sl"><label for="sl-'+k+'">'+lab+' <span id="sv-'+k+'"></span></label><input type="range" id="sl-'+k+'" min="'+m[0]+'" max="'+m[1]+'" step="'+m[2]+'" value="'+LB.v[k]+'" oninput="LB.v.'+k+'=+this.value;drawLab()"></div>'; };
  body.innerHTML='<p class="note" style="margin-bottom:1rem">'+esc(L.name)+' sells '+esc(L.item)+'. Move the sliders and watch the two bars. When they are the same height, the business breaks even. Then answer the questions below.</p>'
  +'<div class="lab"><div class="chart-box"><svg id="lab-svg" viewBox="0 0 640 400" role="img" aria-label="Revenue and total costs"></svg></div><div class="sliders">'
  +sl('p','Selling price')+sl('vc','Variable cost per unit')+sl('fc','Fixed costs a month')+sl('act','Number sold a month')
  +'<button class="btn btn-ghost btn-sm" id="lab-reset">↺ Start again</button><div class="readouts" id="readouts"></div></div></div><h2>Predict, then check</h2><div id="predicts"></div>';
  document.getElementById('lab-reset').onclick=function(){ labTo(L.base); }; drawLab();
  var ph=document.getElementById('predicts');
  L.predict.forEach(function(p,i){ var w=document.createElement('div'); ph.appendChild(w);
    makeChoice(w,'Prediction '+(i+1),p,'',function(){ var b=el('<button class="btn btn-ghost btn-sm" style="margin:-.4rem 0 1rem">Show this on the bars</button>'); b.onclick=function(){ labTo(Object.assign({},L.base,p.set)); document.querySelector('.lab').scrollIntoView({behavior:'smooth'}); }; w.appendChild(b); }); });
}
function labTo(to){ LB.v=Object.assign({},to); drawLab(); }
function drawLab(){
  var v=LB.v,svg=document.getElementById('lab-svg'); if(!svg) return;
  ['p','vc','fc','act'].forEach(function(k){ document.getElementById('sl-'+k).value=v[k]; document.getElementById('sv-'+k).textContent=k==='act'?num(v[k]):gbp(v[k]); });
  var R=v.p*v.act,V=v.vc*v.act,TC=V+v.fc,left=v.p-v.vc,be=left>0?Math.ceil(v.fc/left-1e-9):null,pr=R-TC,mx=Math.max(R,TC,1000)*1.12,H=330,Y=function(x){return H-(H-24)*x/mx;};
  var bar=function(x,a,b,col,t){ var y=Y(b),h=Y(a)-y; return '<rect x="'+x+'" y="'+y+'" width="150" height="'+Math.max(0,h)+'" rx="6" style="fill:'+col+'"/>'+(h>24?'<text x="'+(x+75)+'" y="'+(y+h/2+5)+'" text-anchor="middle" style="fill:#fff;font:700 15px var(--ff-sans)">'+t+'</text>':''); };
  var tx=function(x,y,t,s){ return '<text x="'+x+'" y="'+y+'" text-anchor="middle" style="'+(s||'fill:var(--text);font:700 17px var(--ff-sans)')+'">'+t+'</text>'; };
  svg.innerHTML='<line x1="60" x2="580" y1="'+H+'" y2="'+H+'" style="stroke:var(--muted);stroke-width:2"/>'
   +bar(130,0,R,'#047857',gbp(R))+bar(360,0,v.fc,'#b45309','Fixed '+gbp(v.fc))+bar(360,v.fc,TC,'#b91c1c','Variable '+gbp(V))
   +tx(205,H+26,'Revenue')+tx(435,H+26,'Total costs '+gbp(TC))
   +tx(320,H+58,pr>0?'Profit of '+gbp(pr):pr<0?'Loss of '+gbp(-pr):'Break-even','font:700 20px var(--ff-sans);fill:'+(pr>0?'var(--green2)':pr<0?'var(--red)':'var(--amber)'));
  var ro=function(a,b){ return '<div class="ro"><small>'+a+'</small><b>'+b+'</b></div>'; };
  document.getElementById('readouts').innerHTML=ro('Break-even quantity',be===null?'None':num(be))+ro(pr<0?'Loss':'Profit',gbp(Math.abs(pr)));
}
/* ───────────── SORT IT ───────────── */
function actSort(body,c){
  var s=c.sort; CUR.total=s.cards.length;
  body.innerHTML='<p class="note" style="margin-bottom:1rem">'+esc(s.intro)+' Tap a card, then tap where it goes. You can also drag it on a computer.</p><div class="sorter"></div>';
  buildSorter(body.querySelector('.sorter'),{cards:s.cards,zones:s.zones.map(function(h,i){ return {id:'z'+i,cls:['z-a','z-e','z-x','z-a'][i],h:h,d:''}; })},s.zones.join(' / '));
}
var ZONES=[{id:'a',cls:'z-a',h:'For: supports the idea',d:'Points that use the case and explain the effect on the business.'},
           {id:'e',cls:'z-e',h:'Against: another side',d:'Points that use the case to argue the other way, or show a limit.'},
           {id:'x',cls:'z-x',h:'Would not earn marks',d:'Points that are too vague, wrong or not about the question.'}];
function actMatrix(body,c){
  var tasks=c.matrix; CUR.total=tasks.reduce(function(s,t){return s+t.cards.length+t.chain.links.length+t.vbeu.length+(t.weigh?1:0);},0);
  body.innerHTML='<div class="spotlight blue" style="margin-top:0"><b>What a good decision looks like.</b> A list of advantages and disadvantages is not enough. Decide which argument matters most to <em>this</em> business, say why, and reach a clear decision.</div>'
   +'<p class="note">There are four steps: <b>1</b> sort the arguments, <b>2</b> decide which one matters most, <b>3</b> put a chain of reasoning in order, <b>4</b> build a conclusion. Tap a card, then tap where it goes. You can also drag it on a computer.</p>'
   +'<div class="toc" id="mx-tabs">'+tasks.map(function(t,i){return '<a href="#" data-i="'+i+'">'+t.mark+'-mark '+t.cmd+': '+esc(t.title.replace(/^(Discuss|Evaluate)\s/,''))+'</a>';}).join('')+'</div><div id="mx-host"></div>';
  var built={};
  function show(i){
    var host=document.getElementById('mx-host');
    Array.prototype.forEach.call(host.children,function(ch){ ch.style.display='none'; });
    document.querySelectorAll('#mx-tabs a').forEach(function(a){ a.style.borderColor=(+a.dataset.i===i)?'var(--amber)':''; a.style.color=(+a.dataset.i===i)?'var(--text)':''; });
    if(!built[i]){ var w=document.createElement('div'); host.appendChild(w); buildTask(w,tasks[i]); built[i]=w; }
    built[i].style.display='';
  }
  document.querySelectorAll('#mx-tabs a').forEach(function(a){ a.onclick=function(e){ e.preventDefault(); show(+a.dataset.i); }; });
  show(0);
}
function buildTask(w,t){
  var grp=t.mark+'-mark '+t.cmd;
  w.innerHTML='<div class="case"><h4>'+esc(t.title)+'</h4><p style="margin-bottom:.6rem">'+esc(t.context)+'</p><p style="margin:0"><b>'+esc(t.question)+'</b></p></div>'
   +'<div class="step-title"><span class="badge">STEP 1</span><h3 style="margin:0">Sort the arguments</h3></div><div class="sorter"></div>'
   +(t.weigh?'<div class="step-title"><span class="badge">STEP 2</span><h3 style="margin:0">What matters most?</h3></div><p class="note">Which argument is the most important for this business?</p><div class="weigher"></div>':'')
   +'<div class="step-title"><span class="badge">STEP '+(t.weigh?3:2)+'</span><h3 style="margin:0">Put the chain in order</h3></div><div class="chainer"></div>'
   +'<div class="step-title"><span class="badge">STEP '+(t.weigh?4:3)+'</span><h3 style="margin:0">Choose your V·B·E·U conclusion</h3></div><p class="note">A conclusion has four parts: Verdict, Because, Even though and Unless. Pick the best sentence for each one.</p><div class="vbeu"></div>'
   +'<div class="vbeu-out"></div>';
  buildSorter(w.querySelector('.sorter'),t,grp);
  if(t.weigh) makeChoice(w.querySelector('.weigher'),'Most important argument',t.weigh,grp+' · Weighing the arguments');
  buildChain(w.querySelector('.chainer'),t,grp);
  var vh=w.querySelector('.vbeu'), chosen=[];
  t.vbeu.forEach(function(v,i){ makeChoice(vh,v.k,{q:'Which is the strongest '+v.k.split(' — ')[1]+' sentence?',o:v.o,a:v.a,why:''},grp+' · V·B·E·U conclusion',function(){
    chosen[i]=v.o[v.a]; if(chosen.filter(Boolean).length===t.vbeu.length){
      var txt=chosen.join(' ').replace(/…\s*…/g,' ').replace(/…/g,'');
      w.querySelector('.vbeu-out').innerHTML='<div class="model"><b>Your conclusion, put together:</b><br>'+esc(txt)+'</div>';
      ITEMS.push({kind:'text',group:grp+' · V·B·E·U conclusion',label:'Full conclusion',q:txt,rows:[],outcome:null,scored:false});
    }
  }); });
}
function buildSorter(host,t,grp){
  var cards=shuffle(t.cards).map(function(c,i){ return {id:i,t:c.t,z:c.z,place:null,tries:0,lock:false,st:null,item:null}; });
  var sel=null;
  host.innerHTML='<div class="pool"></div><div class="zones">'+(t.zones||ZONES).map(function(z){return '<div class="zone '+z.cls+'" data-z="'+z.id+'"><h4>'+z.h+'</h4><div class="zd">'+z.d+'</div></div>';}).join('')+'</div>'
   +'<div style="margin-top:.8rem"><button class="btn btn-sm chk">Check my sort</button> <span class="note msg"></span></div>';
  var pool=host.querySelector('.pool');
  function cardEl(c){
    var cls='dcard'+(c.lock?' lock '+(c.st==='first'?'ok':c.st==='second'?'ok2':'shown'):(c.tries?' p':''))+(sel===c.id?' sel':'');
    var tag=c.lock?(c.st==='first'?'<span class="tag-g">✓</span>':c.st==='second'?'<span class="tag-p">2nd go ✓</span>':'<span class="tag-p">Shown</span>'):(c.tries?'<span class="tag-p">Try again</span>':'');
    var d=el('<div class="'+cls+'" draggable="'+(!c.lock)+'">'+esc(c.t)+tag+'</div>');
    d.onclick=function(e){ e.stopPropagation(); if(sel!==null && sel!==c.id && c.place!==null){ place(c.place); return; } if(c.lock) return; sel=(sel===c.id)?null:c.id; draw(); };
    d.ondragstart=function(e){ if(c.lock){e.preventDefault();return;} sel=c.id; try{e.dataTransfer.setData('text/plain',String(c.id));}catch(x){} };
    return d;
  }
  function place(z){ if(sel===null) return; cards[sel].place=z; sel=null; draw(); }
  host.querySelectorAll('.zone').forEach(function(zn){
    zn.onclick=function(){ place(zn.dataset.z); };
    zn.ondragover=function(e){ e.preventDefault(); zn.classList.add('over'); };
    zn.ondragleave=function(){ zn.classList.remove('over'); };
    zn.ondrop=function(e){ e.preventDefault(); zn.classList.remove('over'); place(zn.dataset.z); };
  });
  pool.onclick=function(){ place(null); };
  pool.ondragover=function(e){ e.preventDefault(); }; pool.ondrop=function(e){ e.preventDefault(); place(null); };
  function draw(){
    pool.innerHTML=''; host.querySelectorAll('.zone .dcard').forEach(function(x){x.remove();});
    cards.forEach(function(c){ var d=cardEl(c); if(c.place===null) pool.appendChild(d); else host.querySelector('.zone[data-z="'+c.place+'"]').appendChild(d); });
    host.querySelectorAll('.zone').forEach(function(z){ z.classList.toggle('armed',sel!==null); });
  }
  host.querySelector('.chk').onclick=function(){
    var open=cards.filter(function(c){return !c.lock;});
    if(!open.length) return;
    if(open.some(function(c){return c.place===null;})){ toast('Place every card before you check.'); return; }
    var wrong=0;
    open.forEach(function(c){
      var zl=function(z){ var Z=t.zones||ZONES; for(var i=0;i<Z.length;i++) if(Z[i].id===z) return Z[i].h.split(':')[0]; };
      if(c.place===c.z){ c.lock=true; c.st=c.tries?'second':'first'; record(c,c.tries?{t:'Second attempt: '+zl(c.place)+' ✓',c:'p'}:{t:'Placed in: '+zl(c.place)+' ✓',c:'ok'}); }
      else { c.tries++; wrong++;
        if(c.tries===1){ c.firstWrong=zl(c.place); c.place=null; }
        else { var was=zl(c.place); c.place=c.z; c.lock=true; c.st='shown'; record(c,{t:'Second attempt: '+was+' ✗ → belongs in: '+zl(c.z),c:'p'}); }
      }
    });
    var left=cards.filter(function(c){return !c.lock;}).length;
    host.querySelector('.msg').innerHTML= left ? '<span class="p-text">'+left+' card'+(left>1?'s':'')+' went back to the top in purple — have a second go.</span>' : 'Sort complete.';
    if(!left) host.querySelector('.chk').style.display='none';
    sel=null; draw(); setProgress();
  };
  function record(c,row){
    var rows=[]; if(c.firstWrong) rows.push({t:'First answer: '+c.firstWrong+' ✗',c:'bad'}); rows.push(row);
    ITEMS.push({kind:'sort',group:grp+(t.zones?'':' · Sort the arguments'),label:'',q:c.t,rows:rows,outcome:c.st,scored:true});
  }
  draw();
}
function buildChain(host,t,grp){
  var links=t.chain.links.map(function(s,i){return {i:i,t:s,tries:0,lock:false,st:null,slot:null};});
  var pool=shuffle(links);
  host.innerHTML='<p class="note">'+esc(t.chain.title)+' Tap the steps in order; tap a placed step to send it back.</p><div class="pool cpool"></div><div class="chain-slots">'
    +links.map(function(l,i){return '<div class="slot"><div class="n">'+(i+1)+'</div><div class="s" data-s="'+i+'"></div></div>';}).join('')+'</div>'
    +'<button class="btn btn-sm chk">Check my chain</button> <span class="note msg"></span>';
  var cp=host.querySelector('.cpool');
  function draw(){
    cp.innerHTML=''; host.querySelectorAll('.s').forEach(function(s){s.innerHTML='';});
    pool.forEach(function(l){
      var cls='dcard'+(l.lock?' lock '+(l.st==='first'?'ok':l.st==='second'?'ok2':'shown'):(l.tries?' p':''));
      var tag=l.lock?(l.st==='first'?'<span class="tag-g">✓</span>':l.st==='second'?'<span class="tag-p">2nd go ✓</span>':'<span class="tag-p">Shown</span>'):(l.tries?'<span class="tag-p">Try again</span>':'');
      var d=el('<div class="'+cls+'">'+esc(l.t)+tag+'</div>');
      d.onclick=function(){ if(l.lock) return; if(l.slot===null){ var free=firstFree(); if(free===null) return; l.slot=free; } else l.slot=null; draw(); };
      if(l.slot===null) cp.appendChild(d); else host.querySelector('.s[data-s="'+l.slot+'"]').appendChild(d);
    });
  }
  function firstFree(){ for(var s=0;s<links.length;s++){ if(!links.some(function(l){return l.slot===s;})) return s; } return null; }
  host.querySelector('.chk').onclick=function(){
    var open=links.filter(function(l){return !l.lock;}); if(!open.length) return;
    if(open.some(function(l){return l.slot===null;})){ toast('Put every step in a box before you check.'); return; }
    var second=[];
    open.forEach(function(l){
      if(l.slot===l.i){ l.lock=true; l.st=l.tries?'second':'first'; rec(l,l.tries?{t:'Second attempt: step '+(l.i+1)+' ✓',c:'p'}:{t:'Placed at step '+(l.i+1)+' ✓',c:'ok'}); }
      else { l.tries++; if(l.tries===1){ l.firstWrong=l.slot+1; l.slot=null; } else { second.push(l); } }
    });
    second.forEach(function(l){ var was=l.slot+1; l.slot=null; l.wasSecond=was; });
    second.forEach(function(l){ l.slot=l.i; l.lock=true; l.st='shown'; rec(l,{t:'Second attempt: step '+l.wasSecond+' ✗ → correct position is step '+(l.i+1),c:'p'}); });
    var left=links.filter(function(l){return !l.lock;}).length;
    host.querySelector('.msg').innerHTML= left ? '<span class="p-text">'+left+' step'+(left>1?'s':'')+' went back in purple — try again.</span>' : 'Chain complete. Each step explains the one before it. Your own answers should do the same.';
    if(!left) host.querySelector('.chk').style.display='none';
    draw(); setProgress();
  };
  function rec(l,row){ var rows=[]; if(l.firstWrong) rows.push({t:'First answer: step '+l.firstWrong+' ✗',c:'bad'}); rows.push(row);
    ITEMS.push({kind:'chain',group:grp+' · Chain of analysis',label:'Step '+(l.i+1),q:l.t,rows:rows,outcome:l.st,scored:true,order:l.i}); }
  draw();
}

/* ───────────── EXAM PRACTICE ───────────── */
function actExam(body,c){
  var e=c.exam; CUR.total=e.calcs.length;
  body.innerHTML='<div class="case"><h4>'+esc(e.title)+'</h4><p>'+esc(e.context)+'</p><table class="data-tbl">'+e.data.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>';}).join('')+'</table></div>'
   +'<p class="note">These questions use the same command words and marks as the J204 papers.'+(HUB.terms?'':' Learn the formulas before the exam.')+'</p>'
   +'<div id="ex-writes"></div><div id="ex-assess"></div>';
  var wh=document.getElementById('ex-writes'); e.writes.forEach(function(w){ makeWrite(wh,w); });
  if(e.assess){
    var ah=document.getElementById('ex-assess');
    ah.innerHTML='<div class="step-title"><span class="badge">LONG</span><h3 style="margin:0">'+esc(e.assess.label)+'</h3></div><div class="case" style="border-left-color:var(--blue)"><b>'+esc(e.assess.q)+'</b></div>'
      +''+(e.calcs.length?'<h4 style="margin-top:1rem">Step 1: work out the figures</h4>':'')+'<div id="ex-calcs"></div>'+(e.calcs.length?'<h4 style="margin-top:1.2rem">Step 2: write your answer</h4>':'')+'<p class="note">Give an argument for, an argument against and a clear decision. Use the case'+(e.calcs.length?' and your figures':'')+'.</p><div id="ex-a-write"></div>';
    var ch=document.getElementById('ex-calcs'); e.calcs.forEach(function(q){ makeCalc(ch,q.label,q,'Working'); });
    makeWrite(document.getElementById('ex-a-write'),{label:e.assess.label,q:e.assess.q,checklist:e.assess.checklist,model:e.assess.model});
  }
}
function makeWrite(host,w){
  var item={kind:'write',group:'Extended answer',label:w.label,q:w.q,rows:[],outcome:null,scored:false};
  ITEMS.push(item);
  var card=el('<div class="qcard"><div class="qnum">'+esc(w.label)+'</div><div class="qtext">'+esc(w.q)+'</div>'
   +'<textarea class="ans a1" placeholder="Write your answer here."></textarea>'
   +'<div style="margin-top:.6rem"><button class="btn btn-sm mk">Mark my answer</button></div><div class="after" style="display:none">'
   +'<h4 style="margin-top:1.2rem">Tick what your answer does</h4><div class="checklist">'+w.checklist.map(function(c,i){return '<label><input type="checkbox" data-i="'+i+'"> <span>'+esc(c)+'</span></label>';}).join('')+'</div>'
   +'<p class="note self"></p>'
   +'<details class="reveal"><summary>Show a model answer</summary><div class="model" style="margin-top:.6rem">'+esc(w.model)+'</div></details>'
   +'<h4 style="margin-top:1.2rem" class="p-text">Redraft — improve your answer (this will show in purple)</h4>'
   +'<textarea class="ans p a2" placeholder="Copy your answer down and improve it using the checklist."></textarea></div></div>');
  var a1=card.querySelector('.a1'), a2=card.querySelector('.a2');
  function sync(){
    var ticks=Array.prototype.map.call(card.querySelectorAll('.checklist input'),function(x,i){return x.checked;});
    var n=ticks.filter(Boolean).length;
    card.querySelector('.self').textContent='Self-assessment: '+n+' of '+w.checklist.length+' criteria met.';
    item.rows=[{t:'First draft: '+(a1.value.trim()||'(blank)'),c:''},{t:'Self-assessment: '+n+'/'+w.checklist.length+' — '+w.checklist.map(function(c,i){return (ticks[i]?'✓ ':'✗ ')+c;}).join(' | '),c:''}];
    if(a2.value.trim()) item.rows.push({t:'Redraft: '+a2.value.trim(),c:'p'});
  }
  card.querySelector('.mk').onclick=function(){
    if(!a1.value.trim()){ toast('Write your answer first.'); return; }
    a1.readOnly=true; this.style.display='none'; card.querySelector('.after').style.display=''; sync();
  };
  card.querySelectorAll('.checklist input').forEach(function(x){ x.onchange=sync; }); a2.oninput=sync; a1.oninput=sync;
  host.appendChild(card);
}

/* ───────────── COPY / EXPORT ───────────── */
var PURPLE='#7e22ce';
function buildReport(){
  var t=topicById(CUR.topic)||{title:CUR.title||HUB.short}, a=actById(CUR.act)||{title:CUR.sub||''}, s=load(STORE_S,{}), st=stats();
  var d=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  var h='<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#111">';
  h+='<h2 style="font-size:16pt;margin:0 0 4pt;color:#1a2744">BIZ-OMICS '+HUB.full+': '+esc(t.title)+': '+esc(a.title)+'</h2>';
  h+='<p style="margin:0 0 8pt"><b>Name:</b> '+esc(s.name||'')+' &nbsp; <b>Class:</b> '+esc(s.cls||'')+' &nbsp; <b>Date:</b> '+d+'</p>';
  h+='<p style="margin:0 0 4pt"><b>Score:</b> '+st.first+' right first time out of '+st.done+' answered'+(CUR.total?' ('+CUR.total+' in the set)':'')+'. '
    +'<span style="color:'+PURPLE+'">Second attempt: '+st.second+'. Method/answer shown: '+st.shown+'.</span></p>';
  h+='<p style="margin:0 0 10pt;font-size:9.5pt;color:#555">Key: black = my answer · <span style="color:'+PURPLE+'">purple = second attempt, hint, or method/answer shown</span></p>';
  var lastG=null, n=0, list=ITEMS.slice();
  if(!list.some(function(i){return i.outcome||i.kind==='write'||i.kind==='text';})) return null;
  // keep chain steps in their correct order
  list.sort(function(x,y){ if(x.kind==='chain'&&y.kind==='chain'&&x.group===y.group) return x.order-y.order; return 0; });
  list.forEach(function(it){
    if(!it.outcome && it.kind!=='write' && it.kind!=='text') return;
    if(it.kind==='write' && !it.rows.length) return;
    if(it.group && it.group!==lastG){ h+='<h3 style="font-size:12.5pt;margin:12pt 0 4pt;color:#1a2744">'+esc(it.group)+'</h3>'; lastG=it.group; }
    n++;
    var col=(it.outcome==='second'||it.outcome==='shown')?PURPLE:'#111';
    var tag=it.outcome==='first'?' <span style="color:#047857">[✓ first time]</span>':it.outcome==='second'?' <span style="color:'+PURPLE+'">[second attempt]</span>':it.outcome==='shown'?' <span style="color:'+PURPLE+'">[answer/method shown]</span>':'';
    h+='<p style="margin:6pt 0 2pt;color:'+col+'"><b>'+(it.label?esc(it.label)+'. ':n+'. ')+'</b>'+esc(it.q)+tag+'</p>';
    it.rows.forEach(function(r){
      var c=r.c==='p'?PURPLE:(r.c==='bad'?'#b91c1c':'#111');
      h+='<p style="margin:0 0 2pt 14pt;color:'+c+';white-space:pre-wrap">'+esc(r.t)+'</p>';
    });
  });
  h+='</div>';
  return h;
}
function htmlToText(h){ var d=document.createElement('div'); d.innerHTML=h.replace(/<\/p>|<\/h2>|<\/h3>/g,'\n$&'); return d.textContent.replace(/\n{3,}/g,'\n\n').trim(); }
function copyWork(){
  var h=buildReport(); if(!h){ toast('Answer at least one question first.'); return; }
  var txt=htmlToText(h);
  function fallback(){
    var d=document.createElement('div'); d.contentEditable='true'; d.style.cssText='position:fixed;left:-9999px;top:0;background:#fff'; d.innerHTML=h; document.body.appendChild(d);
    var r=document.createRange(); r.selectNodeContents(d); var s=window.getSelection(); s.removeAllRanges(); s.addRange(r);
    var ok=false; try{ ok=document.execCommand('copy'); }catch(e){} s.removeAllRanges(); d.remove();
    toast(ok?'Copied — paste into OneNote or Word.':'Copy blocked by your browser — use “Download for Word” instead.');
  }
  try{
    if(navigator.clipboard && window.ClipboardItem){
      navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([h],{type:'text/html'}),'text/plain':new Blob([txt],{type:'text/plain'})})])
        .then(function(){ toast('Copied — paste into OneNote or Word. Purple is kept.'); }, fallback);
    } else fallback();
  }catch(e){ fallback(); }
}
function downloadWord(){
  var h=buildReport(); if(!h){ toast('Answer at least one question first.'); return; }
  var s=load(STORE_S,{}), t=topicById(CUR.topic)||{title:CUR.title||HUB.short}, a=actById(CUR.act)||{title:CUR.sub||''};
  var doc='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>'+HUB.full+'</title></head><body>'+h+'</body></html>';
  var blob=new Blob(['﻿',doc],{type:'application/msword'});
  var name=((s.name||'My work')+' - '+t.title+' - '+a.title).replace(/[^A-Za-z0-9 _.-]/g,'').replace(/\s+/g,' ').trim()+'.doc';
  var link=document.createElement('a'); link.href=URL.createObjectURL(blob); link.download=name; document.body.appendChild(link); link.click();
  setTimeout(function(){ URL.revokeObjectURL(link.href); link.remove(); },500);
  toast('Downloaded — open it in Word, then upload to Teams.');
}

/* ───────────── SPACED RETRIEVAL ───────────── */
var STORE_R=HUB.key+'-srs', REVIEWING=false, DAY=86400000, GAPS=[1,3,7,21];
function srsRecord(ref,outcome){
  if(!outcome) return; var db=load(STORE_R,{}), k=JSON.stringify(ref), e=db[k];
  if(REVIEWING){
    if(!e) return;
    if(outcome==='first'){ e.box++; if(e.box>=GAPS.length){ delete db[k]; } else e.due=Date.now()+GAPS[e.box]*DAY; }
    else { e.box=0; e.due=Date.now()+DAY; }
  } else if(outcome!=='first'){ db[k]={ref:ref,box:0,due:Date.now()+DAY,added:Date.now()}; }
  save(STORE_R,db);
}
function srsCounts(){ var db=load(STORE_R,{}), n=0, d=0, now=Date.now(); Object.keys(db).forEach(function(k){ n++; if(db[k].due<=now) d++; }); return {all:n,due:d}; }
function srsSpec(ref){
  var c=CONTENT[ref.t]; if(!c) return null;
  if(ref.k==='mcq') return c.mcq[ref.i]?{type:'choice',spec:Object.assign({},c.mcq[ref.i],{ref:ref})}:null;
  if(ref.k==='scen'){ var g=c.scenario&&c.scenario.groups[ref.g]; return g&&g.items[ref.i]?{type:'choice',spec:Object.assign({},g.items[ref.i],{ref:ref})}:null; }
  if((ref.k==='calc'||ref.k==='missing')&&c[ref.k]&&c[ref.k][ref.i]){ var s=c[ref.k][ref.i](); s.ref=ref; return {type:'calc',spec:s}; }
  return null;
}
function renderReview(all){
  REVIEWING=true; CUR={topic:null,act:null,total:0,title:'Spaced review',sub:all?'All missed questions':'Due today'}; ITEMS=[];
  document.title='Spaced review | '+HUB.full;
  var db=load(STORE_R,{}), now=Date.now(), keys=Object.keys(db).filter(function(k){ return all||db[k].due<=now; });
  keys.sort(function(x,y){ return db[x].due-db[y].due; }); keys=keys.slice(0,20);
  var cts=srsCounts();
  APP.innerHTML=crumbs([[HUB.short,'#/'],['Spaced review']])
   +'<span class="eyebrow">Spaced retrieval</span><h1>🔁 Spaced review</h1>'
   +'<p class="lead">Questions you got wrong come back after 1 day. Get one right first time and it comes back after 3, then 7, then 21 days — then it’s retired. Miss it again and it starts over.</p>'
   +studentBar(true)
   +'<div class="act-tools" style="margin-bottom:1rem"><a class="btn btn-ghost btn-sm" href="#/review'+(all?'':'/all')+'">'+(all?'Show only questions due today':'Practise all '+cts.all+' missed questions now')+'</a><button class="btn btn-sm" onclick="copyWork()">📋 Copy my work</button></div>'
   +'<div id="rv"></div><div id="done-host"></div>';
  var host=document.getElementById('rv');
  if(!keys.length){ host.innerHTML='<div class="done-box"><h3 style="margin-top:0">Nothing due 🎉</h3><p style="margin:0">'+(cts.all?cts.all+' question'+(cts.all>1?'s are':' is')+' scheduled for later. Come back tomorrow, or practise them all now.':'You have no missed questions yet. Anything you get wrong in the hub will appear here.')+'</p></div>'; updatePill(); return; }
  CUR.total=keys.length;
  keys.forEach(function(k,i){
    var r=db[k].ref, it=srsSpec(r), tp=topicById(r.t); if(!it) return;
    var lab='Review '+(i+1)+' · '+(tp?tp.title:'')+(db[k].box?' · round '+(db[k].box+1):'');
    if(it.type==='choice') makeChoice(host,lab,it.spec,tp?tp.title:''); else makeCalc(host,lab+' · '+it.spec.label,it.spec,tp?tp.title:'');
  });
  updatePill();
}

/* ───────────── DIAGNOSTIC ───────────── */
var STORE_D=HUB.key+'-diag';
function renderDiagnostic(){
  REVIEWING=false; CUR={topic:null,act:null,total:0,title:'Diagnostic check',sub:''}; ITEMS=[];
  document.title='Diagnostic check | '+HUB.full;
  var live=TOPICS.filter(function(t){return t.status==='live'&&CONTENT[t.id];});
  APP.innerHTML=crumbs([[HUB.short,'#/'],['Diagnostic check']])
   +'<span class="eyebrow">Find your gaps</span><h1>🩺 Diagnostic check</h1>'
   +'<p class="lead">Two questions from each topic. Answer without your notes. Your results show which topics to work on and which activity to start with. You still get a second chance on each question, but only first-time answers count towards your diagnosis.</p>'
   +studentBar(true)+'<div id="dg"></div>'
   +'<div style="margin:1.4rem 0"><button class="btn" id="dg-res">See my results →</button></div><div id="dg-out"></div>';
  var host=document.getElementById('dg'), n=0;
  live.forEach(function(t){
    var c=CONTENT[t.id];
    host.insertAdjacentHTML('beforeend','<h2 style="margin-top:1.6rem">'+t.icon+' '+esc(t.title)+'</h2>');
    var mi=Math.floor(Math.random()*c.mcq.length), q=Object.assign({},c.mcq[mi],{ref:{t:t.id,k:'mcq',i:mi}});
    n++; var it=makeChoice(host,'Q'+n+' · '+t.title,q,t.title); it.topicId=t.id;
    if(c.calc&&c.calc.length){ var ci=Math.floor(Math.random()*c.calc.length), s=c.calc[ci](); s.ref={t:t.id,k:'calc',i:ci};
      n++; var it2=makeCalc(host,'Q'+n+' · '+t.title+' · '+s.label,s,t.title); it2.topicId=t.id; }
    else { var gi=Math.floor(Math.random()*c.scenario.groups.length), gr=c.scenario.groups[gi], ii=Math.floor(Math.random()*gr.items.length); n++; var it3=makeChoice(host,'Q'+n+' · '+t.title,Object.assign({},gr.items[ii],{ref:{t:t.id,k:'scen',g:gi,i:ii}}),t.title); it3.topicId=t.id; }
  });
  CUR.total=n; updatePill();
  document.getElementById('dg-res').onclick=function(){
    var res={}, unanswered=0;
    ITEMS.forEach(function(it){ if(!it.topicId) return; res[it.topicId]=res[it.topicId]||{n:0,f:0}; if(!it.outcome){unanswered++;return;} res[it.topicId].n++; if(it.outcome==='first') res[it.topicId].f++; });
    if(unanswered){ toast('Answer all '+CUR.total+' questions first ('+unanswered+' left).'); return; }
    var rows=live.map(function(t){ var r=res[t.id]||{n:0,f:0}, p=r.n?r.f/r.n:0, lvl=p>=1?'g':(p>=0.5?'a':'r');
      var next=lvl==='r'?['theory','Start with Theory']:(lvl==='a'?(hasAct(t.id,'calc')?['calc','Practise with the Calculator']:['scenario','Try the scenarios']):['exam','Stretch yourself with Exam practice']);
      return {t:t,r:r,lvl:lvl,next:next}; });
    rows.sort(function(x,y){ return (x.r.f/x.r.n)-(y.r.f/y.r.n); });
    var pr=load(STORE_D,[]); pr.push({ts:Date.now(),res:res}); save(STORE_D,pr.slice(-10));
    document.getElementById('dg-out').innerHTML='<h2>Your results</h2><p class="note">Weakest topics first. Anything you got wrong has also been added to your spaced review.</p><table class="tbl"><tr><th>Topic</th><th>Right first time</th><th>Do this next</th></tr>'
      +rows.map(function(x){ return '<tr><td>'+x.t.icon+' '+esc(x.t.title)+'</td><td><span class="chip '+x.lvl+'">'+x.r.f+' / '+x.r.n+'</span></td><td><a href="#/t/'+x.t.id+'/'+x.next[0]+'">'+x.next[1]+' →</a></td></tr>'; }).join('')+'</table>';
    ITEMS.push({kind:'text',group:'Diagnosis',label:'Results',q:rows.map(function(x){return x.t.title+': '+x.r.f+'/'+x.r.n+' — '+x.next[1];}).join(' | '),rows:[],outcome:null,scored:false});
    document.getElementById('dg-out').scrollIntoView({behavior:'smooth'});
  };
}

/* ───────────── FORMULA RECALL ───────────── */
function renderFormulas(){
  REVIEWING=false; CUR={topic:null,act:null,total:0,title:(HUB.terms?'Key terms':'Formula recall'),sub:''}; ITEMS=[];
  document.title=(HUB.terms?'Key terms':'Formula recall')+' | '+HUB.full;
  APP.innerHTML=crumbs([[HUB.short,'#/'],[(HUB.terms?'Key terms':'Formula recall')]])
   +'<span class="eyebrow">Recall and select</span><h1>🧠 '+(HUB.terms?'Key terms':'Formula recall')+'</h1>'
   +'<p class="lead">'+(HUB.terms?'Every key term in this hub. Choose the meaning of each term, or choose the term that fits each meaning.':'Learn these before the exam. <b>Recall</b> asks for the formula. <b>Select</b> gives you a situation and asks which formula you need.')+'</p>'
   +studentBar(true)
   +'<div class="searchbar"><select id="fm-mode" style="background:var(--surface);border:1px solid var(--border);color:var(--text);border-radius:12px;padding:.7rem"><option value="recall">'+(HUB.terms?'Choose the meaning':'Recall the formula')+'</option><option value="select">'+(HUB.terms?'Choose the term':'Select the formula for a situation')+'</option><option value="both">Mixed</option></select>'
   +'<select id="fm-topic" style="background:var(--surface);border:1px solid var(--border);color:var(--text);border-radius:12px;padding:.7rem"><option value="">All topics</option>'+TOPICS.filter(function(t){return FORMULAS.some(function(f){return f.t===t.id;});}).map(function(t){return '<option value="'+t.id+'">'+esc(t.title)+'</option>';}).join('')+'</select>'
   +'<input id="fm-search" type="search" placeholder="'+(HUB.terms?'Search key terms':'Search formulas, e.g. margin')+'"><button class="btn btn-sm" id="fm-go">Start ↻</button></div>'
   +'<div class="act-tools" style="margin-bottom:1rem"><button class="btn btn-sm" onclick="copyWork()">📋 Copy my work</button></div><div id="fm"></div><div id="done-host"></div>';
  function build(){
    ITEMS=[]; var mode=document.getElementById('fm-mode').value, tp=document.getElementById('fm-topic').value, q=document.getElementById('fm-search').value.trim().toLowerCase();
    var list=FORMULAS.filter(function(f){ return (!tp||f.t===tp)&&(!q||(f.n+' '+f.f+' '+(f.use||'')).toLowerCase().indexOf(q)>-1); });
    var host=document.getElementById('fm'); host.innerHTML=''; document.getElementById('done-host').innerHTML='';
    CUR.sub=mode==='recall'?'Recall':(mode==='select'?'Select':'Mixed');
    if(!list.length){ host.innerHTML='<p class="note">Nothing matches. Clear the search or choose “All topics”.</p>'; CUR.total=0; updatePill(); return; }
    list=shuffle(list); CUR.total=list.length;
    list.forEach(function(f,i){
      var m=mode==='both'?(Math.random()<.5?'recall':'select'):mode;
      if(m==='recall') makeChoice(host,(HUB.terms?'Term ':'Formula ')+(i+1)+' · '+(topicById(f.t)||{}).title,{q:HUB.terms?'What does “'+f.n+'” mean?':'What is the formula for '+f.n.toLowerCase()+'?',o:[f.f].concat(f.w),a:0,why:f.n+(HUB.terms?': ':' = ')+f.f},'Recall');
      else if(HUB.terms){ var ot=shuffle(FORMULAS.filter(function(x){return x!==f;})).slice(0,3); makeChoice(host,'Meaning '+(i+1),{q:f.f+' Which term is this?',o:[f.n].concat(ot.map(function(x){return x.n;})),a:0,why:f.n+': '+f.f},'Select'); }
      else { var others=shuffle(FORMULAS.filter(function(x){return x!==f;})).slice(0,3);
        makeChoice(host,'Situation '+(i+1),{q:f.use+' Which formula do you need?',o:[f.n+': '+f.f].concat(others.map(function(x){return x.n+': '+x.f;})),a:0,why:'You need '+f.n.toLowerCase()+' — '+f.f+'.'},'Select'); }
    });
    updatePill();
  }
  document.getElementById('fm-go').onclick=build;
  document.getElementById('fm-mode').onchange=build; document.getElementById('fm-topic').onchange=build;
  document.getElementById('fm-search').oninput=function(){ clearTimeout(this._t); this._t=setTimeout(build,350); };
  build();
}

function toolTiles(){
  var c=srsCounts(), d=load(STORE_D,[]), last=d.length?d[d.length-1]:null;
  return '<h2 style="margin-top:2rem">Start here</h2><div class="tiles" style="margin-bottom:1.2rem">'
   +'<button class="tile" onclick="location.hash=\'#/diagnostic\'"><span class="icon">🩺</span><h3>Diagnostic check</h3><p>Two questions per topic. Find your weakest topics and get told which activity to do next.</p>'+(last?'<span class="prog-label">Last taken '+new Date(last.ts).toLocaleDateString('en-GB')+'</span>':'')+'</button>'
   +'<button class="tile" onclick="location.hash=\'#/review\'"><span class="icon">🔁</span><h3>Spaced review'+(c.due?' <span class="chip r">'+c.due+' due</span>':'')+'</h3><p>Questions you got wrong come back after 1, 3, 7 and 21 days until you’ve nailed them.</p><span class="prog-label">'+c.all+' question'+(c.all===1?'':'s')+' in your review queue</span></button>'
   +'<button class="tile" onclick="location.hash=\'#/formulas\'"><span class="icon">🧠</span><h3>'+(HUB.terms?'Key terms':'Formula recall')+'</h3><p>'+HUB.recall+'</p></button>'
   +'</div><h2>Topics</h2>';
}

/* ───────────── theme ───────────── */
function toggleTheme(){
  var html=document.documentElement, light=html.getAttribute('data-theme')!=='light';
  if(light)html.setAttribute('data-theme','light');else html.removeAttribute('data-theme');
  try{localStorage.setItem('biz-omics-theme',light?'light':'dark');}catch(e){}
  document.getElementById('theme-btn').textContent=light?'🌙':'☀';
}
if(document.documentElement.getAttribute('data-theme')==='light')document.getElementById('theme-btn').textContent='🌙';

route();
