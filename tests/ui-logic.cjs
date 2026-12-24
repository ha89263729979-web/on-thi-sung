const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const assets=path.join(__dirname,'../app/src/main/assets');
const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
const inlined=[fs.readFileSync(path.join(assets,'question-bank.js'),'utf8'),fs.readFileSync(path.join(assets,'content.js'),'utf8'), ...[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1])];
const store=new Map();
const elements=new Map();
class Elem {
 constructor(){this.textContent='';this.innerHTML='';this.value='';this.attrs={};this.listeners={};this.style={};this.hidden=false;this.disabled=false;this.dataset={};}
 setAttribute(k,v){this.attrs[k]=String(v)}
 removeAttribute(k){delete this.attrs[k]}
 addEventListener(name,fn){this.listeners[name]=fn}
 focus(){}
}
const tabs=['documents','questions'].map(x=>{const el=new Elem();el.dataset.tab=x;return el});
const document={getElementById(id){if(!elements.has(id))elements.set(id,new Elem());return elements.get(id)},querySelectorAll(){return tabs},documentElement:{},body:{style:{}},addEventListener(){}};
const context=vm.createContext({window:{scrollTo(){}},document,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}});
for (const script of inlined)vm.runInContext(script,context);
const go=code=>vm.runInContext(code,context);
const body=()=>document.getElementById('main').innerHTML;
const contains=(txt)=>assert(body().includes(txt),txt);
assert.equal(go('D.questions.length'),31);assert.equal(go('D.sections.length'),4);
assert.equal(go('D.sections.map(s=>sectionQuestions(s.id).length).reduce((a,b)=>a+b,0)'),31);
assert.equal(go('D.figures.length'),2);
for(const filename of ['ak-overview.png','pm-overview.png']) assert(fs.existsSync(path.join(assets,'figures',filename)));
if(go('D.bankStatus')!=='pending') assert.equal(go('D.questions.filter(qHasData).length'),31);
// Clear a temporary test copy of a question so the same test works after importing an official bank.
go('D.questions[0].question={ru:"",vi:""};D.questions[0].answer={ru:"",vi:""};D.questions[0].figureIds=[];');
contains('Câu hỏi ôn tập');assert.equal((body().match(/data-action="section"/g)||[]).length,4);
go('sectionId="s1";render()');assert.equal((body().match(/data-action="question"/g)||[]).length,go('sectionQuestions("s1").length'));
go('questionId="q01";render()');contains('Câu 01');contains('Chưa có câu hỏi nguyên bản');contains('disabled');
go('answerOpen=true;render()');contains('Chưa có nội dung câu trả lời.');
go('setLang("ru")');contains('Вопрос 01');assert.equal(store.get('lts-language'),'"ru"');
go('selectTab("documents")');assert.equal((body().match(/data-action="document"/g)||[]).length,5);
go('documentId="doc-01";render()');contains('PDF ещё не подключён');
go('documentId="doc-03";render()');contains('figures/ak-overview.png');contains('Автомат Калашникова.pdf · стр. 5');
go('openFigure("fig-ak-overview")');assert.equal(document.getElementById('figureLarge').src,'figures/ak-overview.png');
go('setFigureScale(150)');assert.equal(document.getElementById('figurePercent').textContent,'150%');assert.equal(go('back()'),true);
assert.equal(go('figureOpen'),null);
go('documentId="doc-04";render()');contains('figures/pm-overview.png');contains('Пистолет_Макарова.pdf · стр. 7');
go('setLang("vi");query="dan dao";render()');contains('Kiến thức cơ bản về đạn đạo');assert.equal((body().match(/data-action="document"/g)||[]).length,1);
go('query="макаров";render()');contains('Tài liệu chuyên đề Makarov');assert.equal((body().match(/data-action="document"/g)||[]).length,1);
go('query="cau 31";render()');contains('Câu 31');assert.equal((body().match(/data-action="question"/g)||[]).length,1);
go('query="no-such-result";render()');contains('Không tìm thấy kết quả');
go('openModal()');assert(document.getElementById('modalMessage').textContent.includes('Chưa kết nối kho GitHub'));
go('window.onUpdateResult("new","v1.1.0")');assert(document.getElementById('modalMessage').textContent.includes('v1.1.0'));assert.equal(document.getElementById('modalPrimary').textContent,'Mở bản phát hành');
go('window.onUpdateResult("latest","v1.0.0")');assert(document.getElementById('modalMessage').textContent.includes('mới nhất'));
go('closeModal();selectTab("questions");sectionId="s1";questionId="q01";D.questions[0].question={ru:"Тестовый вопрос.",vi:"Câu dịch kiểm thử."};D.questions[0].answer={ru:"Тестовый ответ.",vi:"Bản dịch kiểm thử."};D.questions[0].figureIds=["fig-ak-overview"];render()');
contains('Тестовый вопрос.');contains('Câu dịch kiểm thử.');contains('figures/ak-overview.png');
go('answerOpen=true;render()');contains('Тестовый ответ.');contains('Bản dịch kiểm thử.');
go('questionId=null;render()');contains('Тестовый вопрос.');assert(!body().includes('Câu dịch kiểm thử.'));
go('query="cau dich kiem thu";render()');contains('Тестовый вопрос.');assert(!body().includes('Câu dịch kiểm thử.'));
go('query="";questionId="q01";render();setLang("ru")');contains('Тестовый вопрос.');assert(!body().includes('Câu dịch kiểm thử.'));
go('setLang("vi")');
const click=document.getElementById('main').listeners.click;
click({target:{closest:()=>({dataset:{action:'done'}})}});
assert.equal(go('totalDone()'),1);assert.equal(store.get('lts-reviewed'),'["q01"]');
click({target:{closest:()=>({dataset:{action:'done'}})}});
assert.equal(go('totalDone()'),0);
go('back()');assert.equal(go('questionId'),null);go('back()');assert.equal(go('sectionId'),null);
console.log('PASS: HTML scripts executed; 31 slots, 4 sections, 5 PDF titles, details, 2 languages, accent-insensitive/cross-language search, original Russian question preserved in both locales, bilingual answer, source figure links and image zoom, update modal statuses, review logic and persistence.');
