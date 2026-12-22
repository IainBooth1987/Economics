/* BIZ-OMICS · SEARCH ENGINE. Used by the home page, the site menu and /search.html.
   The list of resources is in /search-index.js. */
(function(){
  var STOP={the:1,a:1,an:1,of:1,and:1,'for':1,to:1,'in':1,on:1,what:1,is:1,are:1,how:1,'do':1,does:1,i:1,me:1,with:1,my:1,about:1};
  // what people type -> extra words to look for
  var SYN={bop:'balance payments',ped:'elasticity',yed:'elasticity',xed:'elasticity',pes:'elasticity',hr:'people',mcq:'multiple choice',mcqs:'multiple choice',quizzes:'quiz',video:'videos',videos:'videos',youtube:'videos',
    definition:'key terms',definitions:'key terms',vocab:'key terms',graph:'diagram',graphs:'diagram',essay:'technique',essays:'technique',past:'technique',papers:'technique',money:'monetary',tax:'fiscal',taxes:'fiscal',
    qe:'quantitative easing',stakeholder:'stakeholders',recession:'cycle',tariff:'protectionism',tariffs:'protectionism',jobs:'unemployment',unions:'trade union',cashflow:'cash flow',xmas:'christmas'};
  function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2018\u2019']/g,'').replace(/break[\s-]?even/g,'breakeven').replace(/cash[\s-]?flow/g,'cash flow').replace(/ad\/as/g,'adas ad as').replace(/[^a-z0-9.£]+/g,' ').trim();}
  function stem(w){return w.length>4?w.replace(/(ies)$/,'y').replace(/([^s])s$/,'$1'):w;}
  var L=null,VOC=null;
  function load(){
    if(L||!window.BIZ_INDEX)return L;
    L=window.BIZ_INDEX.map(function(e){
      return {e:e,t:' '+norm(e.t),d:' '+norm(e.d),k:' '+norm(e.k+' '+e.b.join(' ')+' '+e.l.join(' ')+' '+e.y+' '+(e.s==='eco'?'economics':e.s==='bus'?'business':''))};
    });
    VOC={};L.forEach(function(r){(r.t+r.k).split(' ').forEach(function(w){if(w.length>4)VOC[w]=(VOC[w]||0)+1;});});
    return L;
  }
  function one(r,w){ // score one word against one resource
    var s=' '+w,i=r.t.indexOf(s);
    if(i===0)return 12; if(i>0)return 9;
    if(r.k.indexOf(s)>-1)return 4; if(r.d.indexOf(s)>-1)return 3; return 0;
  }
  function near(a,b){ // one typo apart?
    if(Math.abs(a.length-b.length)>1)return false;var i=0,j=0,x=0;
    while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}
      if(++x>1)return false;
      if(a[i]===b[j+1]&&a[i+1]===b[j]){i+=2;j+=2;}else if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++;}}
    return x+(a.length-i)+(b.length-j)<=1;
  }
  function run(words,any,q){
    var out=[];
    L.forEach(function(r){
      var s=0,hit=0;
      words.forEach(function(w){
        var b=one(r,stem(w));
        if(!b&&SYN[w]){var p=SYN[w].split(' '),m=p.map(function(x){return one(r,x);});if(m.every(Boolean))b=Math.max.apply(0,m)*0.7;}
        else if(SYN[w]&&b<9){var p2=SYN[w].split(' ');if(p2.every(function(x){return r.t.indexOf(' '+x)>-1;}))b+=4;}
        if(b){hit++;s+=b;}
      });
      if(!hit||(!any&&hit<words.length))return;
      if(r.t.indexOf(' '+q)>-1)s+=10; if(r.t===' '+q)s+=10;
      if(r.e.y==='Hub')s+=1; if(!r.e.p)s+=1.5; if(/^\/?economics\/ib-/.test(r.e.u.slice(1)))s-=1;
      out.push([s*hit,r.e]);
    });
    return out.sort(function(a,b){return b[0]-a[0]||a[1].t.length-b[1].t.length;}).map(function(x){return x[1];});
  }
  /* returns {items, fixed}  fixed = corrected spelling, if one was used */
  window.bizSearch=function(text){
    if(!load())return {items:[]};
    var q=norm(text),all=q.split(' ').filter(Boolean),w=all.filter(function(x){return !STOP[x];});if(!w.length)w=all;
    if(!w.length)return {items:L.map(function(r){return r.e;})};
    var r=run(w,false,q);if(r.length)return {items:r};
    var ch=false,f=w.map(function(x){
      if(x.length<5||L.some(function(r){return one(r,stem(x));}))return x;
      var best=null;Object.keys(VOC).forEach(function(v){if(near(x,v)&&(!best||VOC[v]>VOC[best]))best=v;});
      if(best){ch=true;return best;}return x;});
    if(ch){r=run(f,false,f.join(' '));if(r.length)return {items:r,fixed:f.join(' ')};}
    return {items:w.length>1?run(f,true,q):[],loose:true};
  };
  /* loads the list the first time a search box is used */
  var wait=null;
  window.bizSearchReady=function(cb){
    if(window.BIZ_INDEX){cb();return;}
    if(wait){wait.push(cb);return;}
    wait=[cb];var s=document.createElement('script');s.src='/search-index.js';
    s.onload=function(){wait.forEach(function(f){f();});wait=null;};s.onerror=function(){wait=null;};document.head.appendChild(s);
  };
  window.bizSubject={eco:'Economics',bus:'Business',ks3:'KS3',all:''};
  window.bizMeta=function(e){return [bizSubject[e.s],e.l.join(' and '),e.b.filter(function(b){return b!=='IB'||e.l[0]!=='IB';}).join(', ')].filter(Boolean).join(' · ');};
})();
