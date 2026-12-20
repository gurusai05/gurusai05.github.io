"use strict";
(() => {
  const menu=document.querySelector(".menu"), nav=document.getElementById("navigation");
  menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
  nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");}));
  const cards=[...document.querySelectorAll(".project")], filters=[...document.querySelectorAll("[data-filter]")], count=document.getElementById("project-count");
  function filter(kind){let visible=0;cards.forEach(card=>{const show=kind==="All"||card.dataset.categories.split("|").includes(kind);card.hidden=!show;if(show)visible++;});filters.forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.filter===kind)));count.textContent=visible+" project"+(visible===1?"":"s");}
  filters.forEach(btn=>btn.addEventListener("click",()=>filter(btn.dataset.filter)));filter("All");

  // Match the original scikit-learn analyzer: lowercase, word tokens 2+ chars,
  // English stopword removal, unigrams and bigrams, raw TF-IDF then L2 normalize.
  const model=window.RUNBOOK_MODEL;
  const stop=new Set(model.stopwords);
  function retrieve(query){
    const words=(query.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu)||[]).filter(w=>!stop.has(w));
    const terms=words.concat(words.slice(0,-1).map((w,i)=>w+" "+words[i+1]));
    const vector=new Array(model.idf.length).fill(0);
    for(const term of terms){const idx=model.vocabulary[term];if(Number.isInteger(idx))vector[idx]++;}
    let squared=0;for(let i=0;i<vector.length;i++){vector[i]*=model.idf[i];squared+=vector[i]*vector[i];}
    if(squared===0)return [];
    const norm=Math.sqrt(squared);for(let i=0;i<vector.length;i++)vector[i]/=norm;
    return model.vectors.map((v,i)=>{let score=0;for(let j=0;j<v.length;j++)score+=v[j]*vector[j];return {id:model.documents[i][0],passage:model.documents[i][1],score};})
      .filter(x=>x.score>=model.minScore).sort((a,b)=>b.score-a.score).slice(0,model.maxHits);
  }
  function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
  const query=document.getElementById("query"), result=document.getElementById("retrieval-result");
  function run(){
    const q=query.value.trim();if(!q){query.focus();return;}
    const hits=retrieve(q);result.replaceChildren();
    if(!hits.length){
      const top=element("div","result-top");top.append(element("span","result-label no-evidence","NO EVIDENCE"),element("span","score","—"));result.append(top);
      const notice=element("div","source","ABSTAIN");notice.append(element("span","","No runbook passage met the retrieval threshold. The original live flow would stop before a model request."));result.append(notice);
    }else{
      hits.forEach((hit,i)=>{
        const top=element("div","result-top");top.append(element("span","result-label",i===0?"EVIDENCE FOUND":"ADDITIONAL SOURCE"),element("span","score",hit.score.toFixed(4)));
        const bar=element("div","scorebar");bar.setAttribute("aria-hidden","true");const fill=element("span");fill.style.width=(Math.min(1,hit.score)*100)+"%";bar.append(fill);
        const source=element("div","source",hit.id);source.append(element("span","",hit.passage));result.append(top,bar,source);
      });
    }
    const foot=element("div","result-foot");foot.append(element("span","","Threshold ≥ 0.12"),element("span","",hits.length+" source"+(hits.length===1?"":"s")+" · generation disabled"));result.append(foot);
  }
  document.getElementById("retrieval-form").addEventListener("submit",e=>{e.preventDefault();run();});
  document.querySelectorAll("[data-query]").forEach(btn=>btn.addEventListener("click",()=>{query.value=btn.dataset.query;run();}));
  // Expose only the testable pure retrieval routine, no credentials or network calls.
  window.portfolioRetrieve=retrieve;
  run();

  const canvas=document.getElementById("ambient"),ctx=canvas.getContext("2d");
  if(!ctx||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  let w=0,h=0,nodes=[],frame=0,visible=true,animationId=0;
  function size(){const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);nodes=Array.from({length:Math.min(36,Math.max(14,Math.floor(w/35)))},()=>({x:Math.random()*w,y:Math.random()*h,dx:(Math.random()-.5)*.16,dy:(Math.random()-.5)*.16}));}
  function draw(){animationId=0;if(!visible||document.hidden)return;ctx.clearRect(0,0,w,h);for(let i=0;i<nodes.length;i++){const a=nodes[i];a.x=(a.x+a.dx+w)%w;a.y=(a.y+a.dy+h)%h;for(let j=i+1;j<nodes.length;j++){const b=nodes[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<130){ctx.strokeStyle="rgba(139,230,220,"+(.12*(1-d/130))+")";ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}ctx.fillStyle=i%4===0?"rgba(184,177,255,.45)":"rgba(145,255,220,.30)";ctx.beginPath();ctx.arc(a.x,a.y,1.5,0,Math.PI*2);ctx.fill();}animationId=requestAnimationFrame(draw);}
  function restart(){if(visible&&!document.hidden&&!animationId)animationId=requestAnimationFrame(draw);}
  size();restart();window.addEventListener("resize",size,{passive:true});document.addEventListener("visibilitychange",restart);
  if("IntersectionObserver"in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;restart();}).observe(canvas);
})();
