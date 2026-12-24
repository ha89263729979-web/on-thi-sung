/**
 * Usage: node scripts/import-question-bank.cjs verified-bank.json
 * Inputs are a reviewed transcription, not automatically generated questions.
 * Preserves all question/answer strings verbatim (including punctuation & newlines).
 */
"use strict";
const fs=require("node:fs");
const path=require("node:path");
const input=process.argv[2];
if(!input){console.error("Usage: node scripts/import-question-bank.cjs verified-bank.json");process.exit(1)}
const data=JSON.parse(fs.readFileSync(input,"utf8"));
const assert=(status,message)=>{if(!status)throw new Error(message)};
const nonempty=v=>typeof v==="string"&&v.trim().length>0;
const localePair=v=>v&&nonempty(v.ru)&&nonempty(v.vi);
assert(Array.isArray(data.sections)&&data.sections.length===4,"Exactly 4 sections are required");
const sections=data.sections.map((s,i)=>{
  assert(localePair(s.title),"Missing RU/VI section title at section "+(i+1));
  assert(s.id==="s"+(i+1),"Section ids must be s1...s4 in source order");
  return {id:s.id,title:{ru:s.title.ru,vi:s.title.vi}};
});
assert(Array.isArray(data.questions)&&data.questions.length===31,"Exactly 31 question/answer pairs are required");
const knownFigures=new Set(["fig-ak-overview","fig-pm-overview"]);
const counts=Object.fromEntries(sections.map(s=>[s.id,0]));
let lastSection=0;
const questions=data.questions.map((q,i)=>{
  const n=i+1, id="q"+String(n).padStart(2,"0");
  assert(q.number===n&&q.id===id,"Question number/id must remain in source order: "+id);
  assert(Object.hasOwn(counts,q.sectionId),"Invalid section for "+id);
  const sectionNumber=Number(q.sectionId.slice(1));
  assert(sectionNumber>=lastSection,"Questions must follow the order of the four sections: "+id);
  lastSection=sectionNumber;counts[q.sectionId]++;
  assert(localePair(q.question),"Missing original or translated question for "+id);
  assert(localePair(q.answer),"Missing Russian or Vietnamese answer for "+id);
  const figureIds=q.figureIds??[];
  assert(Array.isArray(figureIds)&&new Set(figureIds).size===figureIds.length&&figureIds.every(x=>knownFigures.has(x)),"Invalid figure IDs for "+id);
  return {id,number:n,sectionId:q.sectionId,question:{ru:q.question.ru,vi:q.question.vi},answer:{ru:q.answer.ru,vi:q.answer.vi},figureIds};
});
assert(Object.values(counts).every(n=>n>0),"All sections must contain questions");
const out={status:"complete",sections,questions};
const target=path.resolve(__dirname,"../app/src/main/assets/question-bank.js");
const tmp=target+".tmp";
fs.writeFileSync(tmp,"// Verified original question bank. Do not edit question strings.\nwindow.QUESTION_BANK = "+JSON.stringify(out,null,2)+";\n","utf8");
fs.renameSync(tmp,target);
console.log("Imported 31 question/answer pairs. Section counts:",counts);
