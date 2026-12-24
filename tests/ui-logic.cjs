const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const assets=path.join(__dirname,'../app/src/main/assets');
const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
const source=fs.readFileSync(path.join(assets,'exam-source.txt'),'utf8');
const scripts=[fs.readFileSync(path.join(assets,'question-bank.js'),'utf8'),...Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1])];
class Elem{constructor(){this.value="";this.textContent="";this.innerHTML="";this.attrs={};this.listeners={};this.style={};this.hidden=false;this.disabled=false;this.dataset={};}setAttribute(k,v){this.attrs[k]=String(v)}removeAttribute(k){delete this.attrs[k]}addEventListener(k,v){this.listeners[k]=v}}
const els=new Map(),tabs=["docs","questions"].map(x=>{const e=new Elem();e.dataset.tab=x;return e}),store=new Map();
const document={getElementById(id){if(!els.has(id))els.set(id,new Elem());return els.get(id)},querySelectorAll(){return tabs},documentElement:{},body:{style:{}},addEventListener(){}};
const context=vm.createContext({window:{scrollTo(){}},document,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}});
for(const s of scripts)vm.runInContext(s,context);
const go=s=>vm.runInContext(s,context),body=()=>els.get("main").innerHTML;
const data=context.window.STUDY_CONTENT;
assert.equal(data.questions.length,31);
assert.equal(data.sections.length,4);
assert.deepEqual(Array.from(data.sections,s=>data.questions.filter(q=>q.sectionId===s.id).length),[9,11,9,2]);
const headings=[...source.matchAll(/^## \*\*(\d+)\. (.*?)\*\*[ \t]*$/gm)];
for(let i=0;i<31;i++){
 const q=data.questions[i];
 assert.equal(q.number,i+1);assert.equal(q.question.ru,headings[i][2]);
 const end=i===30?source.length:headings[i+1].index;
 const chunk=source.slice(headings[i].index+headings[i][0].length,end).split(/^# \*\*/m)[0].trim();
 assert(chunk.startsWith("**"+q.question.vi+"**"));
 const exact=chunk.slice(("**"+q.question.vi+"**").length).trim();
 assert.equal(q.answer.source,exact,"Verbatim answer mismatch "+q.number);
 assert(q.answer.ru.length>10&&q.answer.vi.length>10);
}
assert(body().includes("31 câu hỏi"));assert.equal((body().match(/data-action="section"/g)||[]).length,4);
go('section="s1";render()');assert.equal((body().match(/data-action="question"/g)||[]).length,9);
assert(body().includes(data.questions[0].question.ru));
assert(!body().includes(data.questions[0].question.vi));
go('langSet("ru")');assert(body().includes(data.questions[0].question.ru));
go('question="q02";render()');assert(body().includes('figures/pm-overview.png'));assert(body().includes(data.questions[1].question.ru));
go('langSet("vi");answerOpen=true;answerMode="both";render()');assert(body().includes('<table>'));assert(body().includes(data.questions[1].question.vi));
go('question="q04";answerMode="ru";render()');assert(body().includes('lang="ru"'));assert(body().includes(data.questions[3].question.ru));
go('answerMode="vi";render()');assert(body().includes('lang="vi"'));
go('query="cau 31";render()');assert(body().includes('data-id="q31"'));
go('query="макарова";render()');assert(body().includes("data-action=\"question\""));
go('query="no-such-exam-word-928";render()');assert(body().includes("Không tìm thấy kết quả"));
go('clearQuery();question="q10";section="s2";render()');assert(body().includes('figures/ak-overview.png'));
go('openFigure("ak-overview");setZoom(150)');assert.equal(els.get("imageLarge").style.width,"150%");assert.equal(go("back()"),true);
const click=els.get("main").listeners.click;
click({target:{closest:()=>({dataset:{action:"review"}})}});assert.equal(go("done.size"),1);
assert(store.get("lts-reviewed").includes("q10"));
go('selectTab("docs")');assert(body().includes("Đáp án ôn thi học kỳ 9"));
go('doc="exam";render()');assert(body().includes(data.questions[30].question.ru));
go('openUpdate()');assert(els.get("updateMessage").textContent.includes("Chưa cấu hình"));
go('window.onUpdateResult("new","v1.3.0")');assert(els.get("updateMessage").textContent.includes("v1.3.0"));
for(const f of data.figures){assert(fs.existsSync(path.join(assets,f.src)));}
console.log("PASS: 31 exact question headings and 31 exact bilingual source answers; 4 sections (9/11/9/2), Russian question display, figures and zoom, search, answer and table rendering, review persistence, document view, update states.");
