"""Parse the provided bilingual exam source, preserving every question title and answer."""
import re, json, pathlib
root=pathlib.Path(__file__).resolve().parents[1]
assets=root/'app/src/main/assets'
source=(assets/'exam-source.txt').read_text(encoding='utf-8')
qs=list(re.finditer(r'^## \*\*(\d+)\. (.*?)\*\*[ \t]*$',source,re.M))
assert len(qs)==31 and [int(m[1]) for m in qs]==list(range(1,32))
sections=[
 {'id':'s1','title':{'ru':'ПИСТОЛЕТ МАКАРОВА (ПМ)','vi':'Súng ngắn Makarov (PM)'},'numbers':[1,9]},
 {'id':'s2','title':{'ru':'АВТОМАТЫ КАЛАШНИКОВА АК-74 И АКМ','vi':'Súng Kalashnikov AK-74 và AKM'},'numbers':[10,20]},
 {'id':'s3','title':{'ru':'ДЕЙСТВИЯ ПО КОМАНДАМ ПРИ СТРЕЛЬБЕ И УПРАЖНЕНИЯ','vi':'Khẩu lệnh và bài tập'},'numbers':[21,29]},
 {'id':'s4','title':{'ru':'МЕРЫ БЕЗОПАСНОСТИ','vi':'Các biện pháp bảo đảm an toàn'},'numbers':[30,31]},
]
def split_answer(text):
    marks=list(re.finditer(r'^(?:#{2,3}\s+)?\*\*(На русском языке|Tiếng Việt):?\*\*\s*$',text,re.M))
    if len(marks)==2 and marks[0][1]=='На русском языке' and marks[1][1]=='Tiếng Việt':
        # The full source remains authoritative. Localized extracts are optional.
        # Keep preceding bilingual context and source note, where present, in both extracts.
        prefix=text[:marks[0].start()].strip()
        ru=text[marks[0].end():marks[1].start()].strip()
        vi=text[marks[1].end():].strip()
        refs='\n\n'.join(re.findall(r'^\*Nguồn:.*?\*\s*$',text,re.M))
        if refs and refs not in ru: ru+='\n\n'+refs
        return {'ru':(prefix+'\n\n'+ru).strip() if prefix else ru,
                'vi':(prefix+'\n\n'+vi).strip() if prefix else vi,
                'separate':True}
    return {'ru':text,'vi':text,'separate':False}
# Curated association between each question and the original source figure numbers.
# Only static identification illustrations are included; sequence questions 8 and 20
# retain their original answers without new images.
figures=json.loads((assets/'figure-catalog.json').read_text(encoding='utf-8'))
figure_map={
  1:['pm-overview'],
  2:['pm-overview','pm-02','pm-03','pm-04','pm-05','pm-06','pm-07','pm-08'],
  3:['pm-02'], 4:['pm-03'], 5:['pm-05'], 6:['pm-04'],
  7:['pm-06','pm-07','pm-08','pm-09','pm-10'], 9:['pm-11'],
  10:['ak-overview','ak-03','ak-04','ak-05'], 11:['ak-06','ak-07'],
  12:['ak-08'], 13:['ak-09'], 14:['ak-10'], 15:['ak-11'],
  16:['ak-12'], 17:['ak-13','ak-15','ak-16'], 18:['ak-14'], 19:['ak-17'],
}
figure_ids={f['id'] for f in figures}
assert all(fid in figure_ids for ids in figure_map.values() for fid in ids)
questions=[]
for i,m in enumerate(qs):
    n=int(m[1]); end=qs[i+1].start() if i+1<len(qs) else len(source)
    raw=re.split(r'^# \*\*',source[m.end():end],maxsplit=1,flags=re.M)[0].strip()
    first=re.match(r'^\*\*(.*?)\*\*\s*(?:\n|$)',raw)
    assert first, (n,raw[:100])
    translation=first[1]
    answer=raw[first.end():].strip()
    assert answer and translation
    sect=next(s for s in sections if s['numbers'][0]<=n<=s['numbers'][1])
    refs=[x.strip() for x in re.findall(r'^\*Nguồn:.*?\*\s*$',answer,re.M)]
    figureIds=figure_map.get(n,[])
    questions.append({'id':f'q{n:02d}','number':n,'sectionId':sect['id'],
      'question':{'ru':m[2],'vi':translation},
      'answer':{'source':answer,**split_answer(answer)},
      'figureIds':figureIds,'references':refs})
assert [sum(q['sectionId']==s['id'] for q in questions) for s in sections]==[9,11,9,2]
# Add source's original glossary as a separate document, not a 32nd exam question.
glossary=re.search(r'^# \*\*Словарь основных терминов\*\*\s*(.*)$',source,re.M|re.S)
assert glossary
doc=[
 {'id':'exam','title':{'ru':'Ответы на экзаменационные вопросы, 9 семестр','vi':'Đáp án ôn thi học kỳ 9'},'kind':'TEXT','source':source,'description':{'ru':'Исходный двуязычный текст · 31 вопрос','vi':'Văn bản song ngữ gốc · 31 câu hỏi'}},
 {'id':'pm','title':{'ru':'Пистолет Макарова','vi':'Súng ngắn Makarov (PM)'},'kind':'REF','sectionId':'s1','figureIds':[f['id'] for f in figures if f['id'].startswith('pm-')],'description':{'ru':'Источник вопросов 1–9 · PDF, стр. 6–15','vi':'Nguồn câu 1–9 · PDF, trang 6–15'}},
 {'id':'ak','title':{'ru':'Автомат Калашникова','vi':'Súng Kalashnikov AK-74 và AKM'},'kind':'REF','sectionId':'s2','figureIds':[f['id'] for f in figures if f['id'].startswith('ak-')],'description':{'ru':'Источник вопросов 10–20 · PDF, стр. 7–18','vi':'Nguồn câu 10–20 · PDF, trang 7–18'}},
 {'id':'rules','title':{'ru':'Приемы и правила стрельбы из пистолета','vi':'Khẩu lệnh và bài tập'},'kind':'REF','sectionId':'s3','description':{'ru':'Источник вопросов 21–29 · PDF, стр. 5–18','vi':'Nguồn câu 21–29 · PDF, trang 5–18'}},
 {'id':'safety','title':{'ru':'Предмет, задачи огневой подготовки. Меры безопасности','vi':'Các biện pháp bảo đảm an toàn'},'kind':'REF','sectionId':'s4','description':{'ru':'Источник вопросов 30–31 · PDF, стр. 15–22, 27–28','vi':'Nguồn câu 30–31 · PDF, trang 15–22, 27–28'}},
 {'id':'ballistics','title':{'ru':'Основы баллистики','vi':'Kiến thức cơ bản về đạn đạo'},'kind':'REF','description':{'ru':'Название исходного PDF · справочный источник','vi':'Tên tài liệu PDF nguồn · tài liệu tham chiếu'}},
 {'id':'glossary','title':{'ru':'Словарь основных терминов','vi':'Bảng từ vựng chuyên ngành Nga–Việt'},'kind':'TEXT','source':glossary[1].strip(),'description':{'ru':'Термины из предоставленного материала','vi':'Từ vựng trong tài liệu đã cung cấp'}}
]
data={'version':'1.3.0','sections':sections,'questions':questions,'documents':doc,'figures':figures}
(assets/'question-bank.js').write_text('window.STUDY_CONTENT = '+json.dumps(data,ensure_ascii=False,indent=2).replace('</script','<\\/script')+';\n',encoding='utf-8')
print('Imported',len(questions),'questions; section counts:',[sum(q['sectionId']==s['id'] for q in questions) for s in sections])
print('All Russian headings and answer blocks preserved.')
