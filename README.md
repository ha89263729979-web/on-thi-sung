# Luyện thi Súng — v1.3.0

## Nội dung thật đã tích hợp

31 câu hỏi và đáp án từ văn bản song ngữ người dùng cung cấp, theo thứ tự nguyên bản.
Tài liệu gốc chia 5 phần; gộp phần III và IV để giữ yêu cầu 4 mục:

1. PM: 1–9 (9 câu)
2. Kalashnikov: 10–20 (11 câu)
3. Khẩu lệnh và bài tập: 21–29 (9 câu)
4. An toàn: 30–31 (2 câu)

Giao diện VI/RU không thay đổi tiêu đề câu hỏi Nga nguyên bản. Bản dịch câu hỏi xuất hiện ở màn hình chi tiết khi chọn VI. Mở đáp án để xem song ngữ; có lựa chọn Nga hoặc Việt. Những câu không tách được vì nguồn là bảng/đoạn song ngữ được giữ nguyên.
Phần tài liệu có toàn bộ văn bản ôn tập, bảng từ vựng và danh mục nguồn PDF có trang tham chiếu.
**Mới ở v1.3.0:** 28 hình gốc được trích từ hai tài liệu PDF người dùng cung cấp (`Пистолет_Макарова.pdf`, `Автомат Калашникова.pdf`), gồm 11 hình PM và 17 hình Kalashnikov. 18 câu hỏi có hình minh họa liên quan, trong đó các câu về cấu tạo có hình đúng theo số hình tham chiếu. Câu 8 và 20 giữ nguyên nội dung nguồn, không thêm chuỗi hình thao tác. Phần Tài liệu của PM và AK có danh mục hình đầy đủ; hình hiển thị ngoại tuyến, có số hình, trang PDF và tiêu đề Nga–Việt, chạm để phóng to. Toàn bộ tệp PDF không được đóng gói trong bản cập nhật này.
Đáp án được lưu nguyên văn theo nguồn người dùng cung cấp, không tự xác minh tính cập nhật của nội dung pháp lý hay kỹ thuật.

## Cập nhật kho GitHub đang có

Nếu kho GitHub đang đúng bản v1.2.0 (versionCode 3), có thể dùng gói cập nhật v1.3.0: giải nén vào gốc kho, giữ nguyên cấu trúc thư mục, ghi đè các tệp cùng tên. Nếu chưa chắc kho đang ở v1.2.0, dùng gói mã nguồn đầy đủ theo hướng dẫn sau. Không cần xóa kho hoặc tạo kho khác.

1. Giải nén ZIP.
2. Đưa toàn bộ nội dung trong thư mục **LuyenThiSung** lên gốc repository hiện tại (không lồng thêm cấp thư mục). Ghi đè các tệp cùng tên, kể cả `.github/workflows/build-apk.yml`.
3. Commit lên nhánh main.
4. Mở Actions → Build Android APK → lượt chạy mới. Nếu cần chạy thủ công, chọn Run workflow.
5. Sau khi chạy thành công, tải artifact **LuyenThiSung-debug**, giải nén lấy **app-debug.apk**.

Workflow đã đổi sang android-actions/setup-android@v4 và packages: platform-tools để tránh lỗi gói SDK tools.
APK debug để thử nghiệm. Nếu không cài đè được do khóa ký khác nhau, cần dùng cùng khóa ký phiên bản trước; gỡ app cũ có thể xóa tiến độ đã lưu. Không gỡ nếu cần giữ dữ liệu chưa sao lưu.
Kiểm tra cập nhật qua GitHub Releases chỉ hoạt động khi repo công khai có release với thẻ dạng v1.3.0, v1.4.0; mở trang tải APK thay vì tự động cài đặt. Gói này chỉ cập nhật mã nguồn, chưa tạo release trên GitHub.

## Kiểm thử và dữ liệu

- `app/src/main/assets/exam-source.txt`: nguyên văn tệp người dùng.
- `app/src/main/assets/question-bank.js`: dữ liệu 31 câu, 4 mục, tài liệu và hình.
- `app/src/main/assets/index.html`: giao diện tương tác.
- `app/src/main/assets/figures/`: 28 hình trích từ PDF gốc.
- `app/src/main/assets/figure-catalog.json`: số hình, trang nguồn và phụ đề song ngữ.
- `python3 scripts/extract-figures.py /path/to/source-pdfs`: tạo lại hình từ các PDF nguồn (cần PyMuPDF). Không cần chạy bước này khi build APK.
- `python3 scripts/build-question-bank.py`: tái tạo dữ liệu từ nguồn.
- `node tests/ui-logic.cjs`: kiểm tra dữ liệu, tiêu đề nguyên bản, câu trả lời, tìm kiếm, hình, ngôn ngữ, tiến độ.
- `node scripts/create-preview.cjs`: tạo preview HTML độc lập có nhúng hình.
- `gradle :app:assembleDebug`: build cục bộ với JDK 17, SDK 35, Gradle 8.9.
