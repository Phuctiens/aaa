# SmartTKB Cloud + API Trung Gian SharePoint HUST (Vercel)

Gói này gồm đầy đủ giao diện `index.html` và hàm serverless `api/fetch-excel.js` để đọc trực tiếp link SharePoint/OneDrive HUST (`husteduvn-my.sharepoint.com/...`) mà không bị trình duyệt chặn.

## Cách triển khai miễn phí 24/24 trên Vercel (2 phút)
1. Giải nén file `smarttkb_vercel_proxy.zip` và đẩy thư mục lên một repo GitHub (hoặc kéo thả vào Vercel CLI `npx vercel --prod`).
2. Vào [vercel.com](https://vercel.com) → **Add New Project** → chọn repo vừa tạo → bấm **Deploy** (không cần cấu hình build hay cài thêm thư viện).
3. Mở tên miền Vercel của bạn (ví dụ `https://smarttkb-hust.vercel.app`), dán thẳng link SharePoint HUST vào ô **Dán link Excel** ở Bước 1 và bấm **Tải từ link** — web sẽ tự gọi `/api/fetch-excel` để tải và đọc bảng lớp ngay lập tức.

> Nếu bạn muốn mở riêng file HTML ở nơi khác, chỉ cần mở mục **⚙️ Cấu hình API trung gian** ở Bước 1 và dán `https://smarttkb-hust.vercel.app/api/fetch-excel`.
