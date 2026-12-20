"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const context=vm.createContext({window:{},Math,Set,Number});
vm.runInContext(fs.readFileSync(path.join(root,"assets","retrieval-model.js"),"utf8"),context);
const js=fs.readFileSync(path.join(root,"assets","app.js"),"utf8");
const start=js.indexOf("  const model=window.RUNBOOK_MODEL;");
const end=js.indexOf("  function element(",start);
assert(start>0&&end>start);
vm.runInContext(js.slice(start,end)+"\nwindow.retrieve=retrieve;",context);
let n=0;
for(const [q,expected] of Object.entries(context.window.RUNBOOK_MODEL.examples)){
 const got=context.window.retrieve(q).map(x=>[x.id,Number(x.score.toFixed(4))]);
 assert.equal(JSON.stringify(got),JSON.stringify(expected),q);n++;
}
assert.equal(context.window.retrieve("What should I eat for lunch?").length,0);
assert.equal(context.window.retrieve("                    ").length,0);
assert.equal(context.window.retrieve("How should I handle HTTP 429 errors?")[0].id,"API02");
console.log("PASS: "+n+" reference queries match Python scikit-learn exactly, plus empty/abstention/source checks.");
