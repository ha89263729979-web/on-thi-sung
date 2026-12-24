/*
 * Danh mục tài liệu và hình tổng quan từ các PDF dự án đã cung cấp.
 * Bộ câu hỏi được giữ tách riêng trong question-bank.js.
 * Không tự viết lại câu hỏi nguyên bản hoặc câu trả lời chưa được cung cấp.
 */
window.STUDY_CONTENT = {
  documents: [
    { id: "doc-01", file: "Предмет_задачи_ОП_Меры безопасности.pdf", title: { vi: "Đối tượng, nhiệm vụ và biện pháp an toàn", ru: "Предмет, задачи ОП. Меры безопасности" } },
    { id: "doc-02", file: "Основы баллистика.pdf", title: { vi: "Kiến thức cơ bản về đạn đạo", ru: "Основы баллистики" } },
    { id: "doc-03", file: "Автомат Калашникова.pdf", title: { vi: "Tài liệu chuyên đề Kalashnikov", ru: "Автомат Калашникова" }, figureIds: ["fig-ak-overview"] },
    { id: "doc-04", file: "Пистолет_Макарова.pdf", title: { vi: "Tài liệu chuyên đề Makarov", ru: "Пистолет Макарова" }, figureIds: ["fig-pm-overview"] },
    { id: "doc-05", file: "Приемы_и_правила_стрельбы 21-22.pdf", title: { vi: "Tài liệu quy tắc và phương pháp", ru: "Приёмы и правила стрельбы 21–22" } }
  ],
  figures: [
    { id: "fig-ak-overview", src: "figures/ak-overview.png", width: 1090, height: 408,
      title: { vi: "Hình 1 — Hình dạng bên ngoài", ru: "Рис. 1 — Внешний вид" },
      description: { vi: "Hình minh họa tổng quan trong tài liệu Kalashnikov.", ru: "Общий вид из учебного материала." },
      source: { file: "Автомат Калашникова.pdf", page: 5, image: 1 } },
    { id: "fig-pm-overview", src: "figures/pm-overview.png", width: 710, height: 525,
      title: { vi: "Hình 1 — Hình dạng bên ngoài", ru: "Рис. 1 — Внешний вид" },
      description: { vi: "Hình minh họa tổng quan trong tài liệu Makarov.", ru: "Общий вид из учебного материала." },
      source: { file: "Пистолет_Макарова.pdf", page: 7, image: 1 } }
  ],
  sections: window.QUESTION_BANK.sections,
  questions: window.QUESTION_BANK.questions,
  bankStatus: window.QUESTION_BANK.status
};
