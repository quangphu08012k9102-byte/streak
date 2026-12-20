# Study Streak Online (PWA)

Phiên bản nâng cấp từ Study Streak trước đó. Giữ thời khóa biểu bạn gửi, streak, Random sau học, quiz, chủ đề lớp 12, lịch tự thêm và phần thưởng riêng.

## Có gì trong gói này?

- PWA cài được trên Chrome/Edge khi xuất bản qua HTTPS.
- Offline-first: app shell được cache để mở lại khi mạng chập chờn; dữ liệu ứng dụng vẫn lưu cục bộ.
- Tự phát hiện phiên bản mới khi mở lại website; hiện nút cập nhật, không âm thầm ghi đè dữ liệu.
- Sao lưu/khôi phục JSON để chuyển dữ liệu từ file HTML cũ sang website mới.
- Tùy chọn Supabase Auth + PostgREST để đồng bộ một tài khoản qua nhiều thiết bị, với Row Level Security.
- Lần đồng bộ đầu trên thiết bị mới hợp nhất lịch sử điểm danh và các mục tự tạo để tránh ghi đè streak cũ bằng Day 1 mới.
- Có listener Web Push ở service worker, nhưng chưa có bộ lập lịch Push server. Nhắc giờ học hiện tại vẫn cần website mở; thông báo khi trình duyệt đóng cần cấu hình dịch vụ Push riêng.

## 1. Xuất bản website miễn phí bằng GitHub Pages

1. Tải và giải nén toàn bộ ZIP.
2. Kết nối GitHub của bạn, tạo một repository mới tên `study-streak`.
3. Đưa toàn bộ nội dung thư mục này lên repository ở nhánh `main` (giữ nguyên thư mục `.github`).
4. Trong repository, mở **Settings → Pages**; chọn **GitHub Actions** ở phần Build and deployment.
5. Chờ workflow **Deploy Study Streak to GitHub Pages** hoàn tất. GitHub sẽ cung cấp URL dạng `https://<username>.github.io/study-streak/`.
6. Mở URL trên Chrome. Dùng menu Chrome → **Install page as app / Cài đặt trang này dưới dạng ứng dụng** hoặc nút cài trong tab Cài đặt.

GitHub Pages hỗ trợ HTTPS. PWA/Service Worker cần HTTPS hoặc localhost để hoạt động đầy đủ. Nếu repository là public, mã nguồn website cũng công khai; không để dữ liệu riêng hoặc bí mật máy chủ trong repository.

## 2. Bật đồng bộ nhiều thiết bị với Supabase (tùy chọn)

1. Tạo một project Supabase của bạn.
2. Mở **SQL Editor**, chạy toàn bộ file `supabase/schema.sql`.
3. Trong Supabase Dashboard, lấy **Project URL** và **Publishable key** (hoặc legacy `anon` key) trong API settings.
4. Trong Supabase Auth → URL Configuration, đặt Site URL là URL website đã xuất bản; thêm URL website vào Redirect URLs để email xác nhận quay về đúng nơi.
5. Mở Study Streak → **Cài đặt** → nhập Project URL và publishable/anon key → **Lưu cấu hình** → **Kiểm tra kết nối**.
6. Tạo tài khoản bằng email/mật khẩu trong app. Nếu Supabase bật xác nhận email, hãy xác nhận email trước khi đăng nhập.
7. Đăng nhập. Ứng dụng sẽ so sánh `updatedAt`: bản mới hơn được ưu tiên; nếu dữ liệu cục bộ mới hơn thì đẩy lên đám mây.

### Bảo mật

- Chỉ dùng publishable/anon key trong trình duyệt.
- KHÔNG dùng `service_role`, secret key, database password hoặc private key trong website.
- Giữ nguyên RLS policies trong `schema.sql`; không tắt RLS.
- Dữ liệu được liên kết với `auth.uid()` nên người dùng chỉ được đọc/ghi hàng của tài khoản mình.
- Không gửi mật khẩu hoặc secret keys vào ChatGPT, GitHub issues hay repository.

## 3. Chuyển dữ liệu từ file HTML cũ

1. Mở file Study Streak cũ trên đúng trình duyệt đã sử dụng.
2. Trong file cũ, dùng trình duyệt DevTools → Application → Local Storage nếu cần tự sao lưu; giá trị nằm dưới key `study-streak-companion-v1`.
3. Cách dễ hơn: nếu bạn đã có file JSON xuất từ phiên bản cũ thì vào website mới → Cài đặt → Khôi phục JSON.
4. Sau khi nhập, kiểm tra streak, lịch tự tạo và phần thưởng. Sau đó bật đồng bộ đám mây.

Phiên bản cũ chưa có nút xuất JSON, vì vậy có thể xuất giá trị Local Storage bằng Console của Chrome với lệnh:

```js
const data = localStorage.getItem('study-streak-companion-v1');
const blob = new Blob([JSON.stringify({format:'study-streak-backup',version:1,state:JSON.parse(data)})], {type:'application/json'});
const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'study-streak-backup.json'; a.click();
```

Chỉ chạy lệnh trên trong file cũ của chính bạn. Không chia sẻ tệp sao lưu công khai vì có thể chứa ghi chú và dữ liệu học cá nhân.

## 4. Cập nhật ứng dụng

Mỗi lần phát hành phiên bản mới:

1. Thay file `index.html`/assets.
2. Tăng `CACHE_VERSION` trong `sw.js`, ví dụ `study-streak-v1.0.1`.
3. Tăng nhãn phiên bản trong HTML.
4. Push thay đổi lên nhánh `main`.

Trình duyệt sẽ tải service worker mới khi người dùng mở website hoặc quay lại tab; nếu có bản mới, app hiển thị nút **Cập nhật ngay**. Dữ liệu người dùng nằm trong local storage / Supabase, không nằm trong cache app shell.

## 5. Giới hạn hiện tại

- Đây là bộ mã nguồn hoàn chỉnh sẵn sàng xuất bản; chưa có URL công khai vì chưa được đưa lên tài khoản GitHub/hosting do bạn sở hữu.
- Đồng bộ cloud chỉ hoạt động sau khi bạn tự tạo Supabase project, chạy SQL, nhập URL/key và đăng nhập.
- Nhắc lịch khi trang đang mở hoạt động ngay; Push khi Chrome đóng cần thêm VAPID/FCM và một backend lập lịch an toàn. Service worker đã có listener nhận Push nhưng không tự tạo lịch gửi.
- Câu hỏi quiz là ngân hàng mẫu trong app, không phải đề thi chính thức hoặc ngân hàng phủ toàn bộ chương trình.


## Release 1.0.4

- Sửa lỗi khởi tạo JavaScript khiến toàn bộ giao diện bị dừng ở lịch chuyển tháng.
- Làm mới huy hiệu streak với vòng sáng, ánh phản chiếu và chuyển động nhẹ.
- Giữ nguyên dữ liệu điểm danh, thời khóa biểu và các tùy chọn đã lưu.
