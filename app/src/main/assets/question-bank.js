/*
 * Khung chờ dữ liệu chính thức.
 * Khi có bộ 31 câu đã chốt, chạy scripts/import-question-bank.cjs
 * để thay nguyên văn tên 4 mục, câu hỏi và đáp án từ JSON.
 * Số lượng 8/8/8/7 dưới đây chưa phải phân bổ chính thức.
 */
window.QUESTION_BANK = {
  status: "pending",
  sections: [
    { id: "s1", title: { vi: "Mục 1", ru: "Раздел 1" } },
    { id: "s2", title: { vi: "Mục 2", ru: "Раздел 2" } },
    { id: "s3", title: { vi: "Mục 3", ru: "Раздел 3" } },
    { id: "s4", title: { vi: "Mục 4", ru: "Раздел 4" } }
  ],
  questions: []
};
let ordinal=0;
for (const [sectionIndex, count] of [8,8,8,7].entries()) {
  for (let i=0;i<count;i++) {
    ordinal++;
    window.QUESTION_BANK.questions.push({
      id: "q"+String(ordinal).padStart(2,"0"),
      number: ordinal, sectionId: "s"+(sectionIndex+1),
      question:{ru:"",vi:""},
      answer:{ru:"",vi:""},
      figureIds:[]
    });
  }
}
