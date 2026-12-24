# Luyện thi Súng — Android v1.1.0 (khung dữ liệu ôn tập)

Ứng dụng Android ngoại tuyến cho phần giao diện, sử dụng WebView và tài nguyên HTML/CSS/JavaScript đóng gói trong APK. Không cần framework web hay máy chủ để mở giao diện.

## Xem thử
Mở `app/src/main/assets/index.html` trong trình duyệt, giữ đầy đủ thư mục assets (question-bank.js, content.js, figures/). Bản HTML độc lập cũng được cung cấp riêng để xem thử mà không cần cài Android.

## Giao diện
- Hai tab: **Tài liệu** và **Câu hỏi ôn tập**.
- 5 tên tệp PDF tiếng Nga do dự án cung cấp. Chưa đóng gói nội dung PDF hoặc trình đọc PDF.
- Bốn mục tạm, 31 vị trí (8 + 8 + 8 + 7); chưa xác định tiêu đề chính thức và chưa nhập nội dung câu hỏi/câu trả lời gốc.
- Câu hỏi được hiển thị bằng nguyên văn tiếng Nga trong danh sách, kết quả tìm kiếm và chi tiết, dù giao diện chọn VI hay RU. Bản dịch tiếng Việt chỉ xuất hiện riêng ở trang chi tiết khi chọn VI.
- Đáp án có thể ẩn/hiện; chế độ VI hiện cả đáp án tiếng Nga và tiếng Việt; RU hiện đáp án tiếng Nga. Có chuyển câu trước/sau.
- Hai hình tổng quan từ các PDF nguồn được đóng gói ngoại tuyến; có chú thích tên tệp, trang gốc, chức năng mở và phóng to. Hình được gắn vào câu hỏi bằng mã figureIds khi có đề chính thức.
- Tiến độ chỉ cho đánh dấu sau khi có dữ liệu gốc. Ngôn ngữ và tiến độ được lưu tại máy.
- Tìm từ khóa không phân biệt hoa/thường, dấu tiếng Việt; hỗ trợ tiếng Nga và tìm trên hai tab. Phần nội dung sẽ tìm được khi đã nhập dữ liệu.
- Chuyển VI/RU sang ngôn ngữ giao diện tương ứng, không sửa câu hỏi nguyên bản. Dữ liệu học liệu lấy từ bộ câu hỏi đã duyệt.
- Nút ↻ kiểm tra phiên bản qua GitHub Releases trong APK khi đã thiết lập kho công khai.

## Tạo APK thử nghiệm bằng GitHub Actions
1. Tạo một repository GitHub (để việc kiểm tra cập nhật hoạt động, dùng repository công khai; kho riêng cần một trình cập nhật khác và không được nhúng token vào APK).
2. Giải nén mã nguồn, đưa **toàn bộ nội dung trong thư mục LuyenThiSung** lên gốc repository, kể cả thư mục ẩn `.github`.
3. Dùng nhánh `main`, mở **Actions → Build Android APK → Run workflow** hoặc đẩy commit lên nhánh main.
4. Khi workflow thành công, mở lượt chạy và tải artifact **LuyenThiSung-debug**. Giải nén để lấy `app-debug.apk` và chuyển sang điện thoại Android 7.0 trở lên.
5. Trên Android, mở APK và chỉ cấp quyền cài ứng dụng từ nguồn đang dùng nếu tin cậy tệp.
6. Đây là APK debug để thử giao diện; chưa phải bản phát hành chính thức. Để cập nhật đè qua các bản, cần ký APK bằng cùng một khóa riêng bảo mật và tăng versionCode/versionName.

Có thể build cục bộ với JDK 17, Android SDK 35, Gradle 8.9:
```bash
gradle :app:assembleDebug
```
Hoặc cấu hình repo:
```bash
gradle :app:assembleDebug -PGITHUB_REPOSITORY=OWNER/REPOSITORY
```

## Chuẩn bị cập nhật
Workflow tự chuyển biến tên repository GitHub vào BuildConfig. Khi phát hành phiên bản mới trên GitHub:
- Tăng versionName và versionCode trong `app/build.gradle`.
- Ký APK phát hành bằng khóa cố định, riêng tư do chủ dự án quản lý.
- Tạo GitHub Release công khai với thẻ dạng `v1.2.0`, đính kèm APK đã ký.
- Nút ↻ so sánh phiên bản cài đặt với bản phát hành ổn định mới nhất và mở trang tải khi có bản mới. Ứng dụng không tự động cài đặt APK.

## Nhập bộ 31 câu hỏi chính thức

Hiện chưa có tệp/văn bản chứa bộ 31 câu và 4 tên mục chính thức, nên `question-bank.js` có 31 vị trí chờ. Không được hiểu các vị trí này là đề chính thức. Khi nhận được dữ liệu đã kiểm tra:

1. Sao chép `question-bank.template.json` thành `verified-bank.json`.
2. Điền nguyên văn tên 4 mục, thứ tự 31 câu, mã mục tương ứng, câu hỏi và đáp án Nga–Việt.
3. Chỉ khi phù hợp với nội dung từng câu, điền `figureIds` chứa ID minh họa:
   - `fig-ak-overview`: hình tổng quan từ «Автомат Калашникова.pdf», trang 5, hình 1.
   - `fig-pm-overview`: hình tổng quan từ «Пистолет_Макарова.pdf», trang 7, hình 1.
   - Câu không cần hình: `[]`.
4. Chạy `node scripts/import-question-bank.cjs verified-bank.json`.

Script kiểm tra đủ 4 mục, đúng 31 câu, đúng thứ tự, không bỏ trống câu hỏi/đáp án ở cả hai ngôn ngữ, kiểm tra ID hình, và giữ nguyên nội dung chuỗi nguồn. Chỉ ghi file app nếu kiểm tra thành công. Không tự dịch hoặc tự tạo nội dung gốc.

Sau đó chạy `node tests/ui-logic.cjs` và `node scripts/create-preview.cjs` để kiểm tra logic và tạo bản HTML độc lập có nhúng hình ảnh.

## Vị trí sửa nội dung

- `app/src/main/assets/question-bank.js`: bộ câu hỏi riêng (được tạo bằng script nhập).
- `app/src/main/assets/content.js`: danh mục tài liệu, hình minh họa và dữ liệu nguồn.
- `app/src/main/assets/figures/`: hình ảnh gốc từ PDF.
- `app/src/main/assets/index.html`: thành phần giao diện, CSS, xử lý tìm kiếm, ngôn ngữ, điều hướng.
- `app/src/main/java/vn/luyenthisung/app/MainActivity.java`: lớp Android và kiểm tra GitHub Releases.

## Kiểm thử logic giao diện
Chạy `node tests/ui-logic.cjs` với Node.js để kiểm tra các luồng và dữ liệu bằng môi trường DOM giả lập (không phải trình duyệt thực). GitHub Actions chạy bài kiểm tra này trước khi build.

## Giới hạn bản hiện tại
Chưa có nội dung chính thức của 31 câu hỏi; tên 4 mục và phân bổ 8/8/8/7 là tạm thời. Chưa xác định được câu cụ thể để gắn hình; hai hình tổng quan đã có trong tab Tài liệu và sẵn sàng liên kết qua figureIds. Chưa tích hợp trình đọc PDF. Bản HTML có thể thử thao tác giao diện trên trình duyệt; kiểm tra cập nhật qua GitHub chỉ chạy trong APK đã cấu hình kho. Chưa ký APK phát hành. 
