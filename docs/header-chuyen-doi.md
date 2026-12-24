# Bảng chuyển đổi header (đã áp dụng trên develop 2026-12-24)

Dữ liệu chính thức nằm ở backend `lib/restructure-pages/plan.ts`; cách đưa lên production: backend `docs/PRODUCTION_ROLLOUT.md`. Số bài đếm trên DB develop.

**Nguyên tắc giữ URL cũ:** hệ thống nhận trang theo đoạn cuối của URL. Trang dùng lại chỉ đổi tên hiển thị, KHÔNG đổi `page_configs.path`, nên `/hoat-dong/su-kien`, `/su-kien`... vẫn mở được dù menu cha đổi.

- **Giữ**: trang có sẵn, cùng tên. **Đổi tên**: trang có sẵn, chỉ đổi tên trên menu. **Mới**: phải tạo trang.
- Cột "Nguồn cũ": dữ liệu/URL WordPress hoặc trang hiện tại có thể dùng để đổ bài.

| Menu mới | Mục mới | Cách xử lý | Đường dẫn trang | Mục hiện tại | Nguồn cũ / ghi chú |
|---|---|---|---|---|---|
| Trang chủ | (không có mục con) | Giữ | `/` | Trang chủ | |
| Giới thiệu | Về VCCI-HCM | Giữ | `/ve-vcci-hcm` | Về VCCI-HCM | |
| Giới thiệu | Chức năng, nhiệm vụ | Đổi tên | `/chuc-nang-va-nhiem-vu` | Chức năng và Nhiệm vụ | |
| Giới thiệu | Sơ đồ tổ chức | Giữ | `/so-do-to-chuc` | Sơ đồ Tổ chức | |
| Giới thiệu | Các phòng, trung tâm, đơn vị trực thuộc | Mới | `/cac-phong-trung-tam` | | Trùng slug trang WordPress cũ, URL cũ sống lại |
| Giới thiệu | Đối tác trong nước, quốc tế | Mới | `/doi-tac` | | WP: `/gioi-thieu/lien-ket/doi-tac-trong-nuoc`, `doi-tac-nuoc-ngoai` |
| Giới thiệu | Hệ sinh thái VCCI-HCM | Mới | `/he-sinh-thai-vcci-hcm` | | |
| Giới thiệu | Liên hệ | Mới | `/lien-he` | | Trùng slug WP. Khác `/thong-tin-lien-he` (liên hệ của mảng CTTM) |
| Tin tức | Điểm tin hoạt động VCCI-HCM | Đổi tên | `/tin-vcci` | Tin VCCI (554 bài) | |
| Tin tức | Đối ngoại, tiếp đoàn | Mới | `/doi-ngoai-tiep-doan` | | Lọc từ Tin VCCI và Xúc tiến thương mại (25 bài) |
| Tin tức | Sự kiện đã diễn ra | Mới | `/su-kien-da-ket-thuc` | | Tự lọc từ `/su-kien` theo ngày; trùng slug WP |
| Tin tức | Tin chương trình, dự án | Mới | `/du-an` | | Trùng slug WP |
| Tin tức | Hoạt động đối tác | Mới | `/hoat-dong-doi-tac` | | |
| Tin tức | Báo chí | Mới | `/bao-chi` | | Gần với WP `goc-nhin-truyen-thong` (23 bài) |
| Hoạt động sắp tới | Lịch sự kiện theo tháng | Đổi tên + thêm lịch | `/su-kien` | Sự kiện (845 bài) | |
| Hoạt động sắp tới | Hội thảo, đối thoại chính sách | Mới | `/hoi-thao-doi-thoai-chinh-sach` | | Nhóm hội thảo của sự kiện WP (khoảng 450) |
| Hoạt động sắp tới | Giao thương, đoàn xúc tiến | Mới | `/giao-thuong-doan-xuc-tien` | | Nhóm giao lưu thương mại, khảo sát, hội chợ của WP (khoảng 390) |
| Hoạt động sắp tới | Sự kiện đối tác* | Mới | `/su-kien-doi-tac` | | Chưa rõ ý nghĩa dấu * |
| Lịch đào tạo | Khóa đào tạo | Đổi tên + thêm lịch | `/dao-tao` | Đào tạo (658 bài) | |
| Lịch đào tạo | Khóa học theo chủ đề | Mới | `/khoa-hoc-theo-chu-de` | | |
| Lịch đào tạo | Đào tạo theo yêu cầu doanh nghiệp | Mới | `/dao-tao-theo-yeu-cau` | | |
| Lịch đào tạo | Tuyển chọn chuyên gia đào tạo | Mới + lịch | `/tuyen-chon-chuyen-gia` | | Các bài "Tuyển chuyên gia..." đang ở Chủ đề, Thư viện, Ấn phẩm |
| Lịch đào tạo | Câu hỏi thường gặp | Mới | `/cau-hoi-thuong-gap` | | |
| Chính sách & Môi trường kinh doanh | Văn bản mới | Đổi tên | `/thong-tin-chinh-sach-va-phap-luat` | Thông tin Chính sách và Pháp luật (14 bài) | |
| Chính sách & Môi trường kinh doanh | Lấy ý kiến dự thảo | Mới | `/lay-y-kien-du-thao` | | |
| Chính sách & Môi trường kinh doanh | Quy định, tiêu chuẩn quốc tế | Mới | `/quy-dinh-tieu-chuan-quoc-te` | | |
| Chính sách & Môi trường kinh doanh | Khảo sát doanh nghiệp phía Nam | Mới | `/khao-sat-doanh-nghiep` | | |
| Phát triển và nâng cao năng lực | Chuyển đổi xanh, ESG, phát triển bền vững | Mới | `/phat-trien-ben-vung` | | WP cùng slug (26 bài), nay nằm trong Chủ đề |
| Phát triển và nâng cao năng lực | Chuyển đổi số | Mới | `/chuyen-doi-so` | | |
| Phát triển và nâng cao năng lực | Kỹ năng nghề, tiêu chuẩn nghề, hướng nghiệp | Mới | `/phat-trien-ky-nang` | | WP cùng slug (16 bài), nay nằm trong Chủ đề |
| Phát triển và nâng cao năng lực | Năng suất, an toàn lao động | Mới | `/nang-suat-an-toan-lao-dong` | | Gần với WP `quan-he-lao-dong` (13 bài) |
| Phát triển và nâng cao năng lực | Bình đẳng giới, phụ nữ lãnh đạo | Mới | `/binh-dang-gioi` | | |
| Phát triển và nâng cao năng lực | Kinh tế chăm sóc | Mới | `/kinh-te-cham-soc` | | |
| Phát triển và nâng cao năng lực | Chuỗi giá trị, hội nhập quốc tế | Mới | `/chuoi-gia-tri-hoi-nhap` | | |
| Hội viên | Quyền lợi hội viên | Đổi tên | `/loi-ich-hoi-vien-vcci` | Lợi ích của Hội viên VCCI | |
| Hội viên | Đăng ký hội viên | Giữ | `/dang-ky-hoi-vien` | Đăng ký hội viên | |
| Hội viên | Danh bạ hội viên | Giữ | `/danh-ba-hoi-vien` | Có trang, chưa có trên menu | |
| Hội viên | Hội viên mới | Mới | `/hoi-vien-moi` | | |
| Hội viên | Hội viên tiêu biểu | Mới | `/hoi-vien-tieu-bieu` | | Lấy từ bảng `members`, hiện chỉ có 10 dòng mẫu |
| Hội viên | Cơ hội kinh doanh, kết nối | Đổi tên | `/co-hoi-kinh-doanh` | Cơ hội kinh doanh (309 bài) | Có thể gộp Kết nối hội viên (19 bài) |
| Hội viên | Hỗ trợ truyền thông (tin hội viên) | Đổi tên | `/tin-hoi-vien` | Tin Hội viên (30 bài) | |
| Thư viện | Ấn phẩm | Giữ, chia 3 mục | `/an-pham` | Ấn phẩm (60 bài) | Ấn phẩm, báo cáo, policy brief |
| Thư viện | Bản tin tháng | Mới | `/ban-tin-thang` | | Đã có sẵn API đăng ký nhận bản tin |
| Thư viện | Video | Mới | `/video` | | Trùng slug WP; đã có 2 video |
| Thư viện | Tài liệu tải về | Đổi tên | `/thu-vien-tai-lieu` | Thư viện tài liệu (21 bài) | |

Cộng: 44 mục con, 14 dùng lại trang có sẵn, 30 trang mới.

Thêm 2 trang ngoài menu: `/bao-cao`, `/policy-brief` (tab trong Ấn phẩm).

## Trang cũ không có trong header mới

| Trang cũ | Đã xử lý |
|---|---|
| Kết nối hội viên | Bỏ trang, bài chuyển sang Cơ hội kinh doanh, kết nối |
| Tin Kinh tế, Tin Doanh nghiệp, Chuyên đề, Thông tin truyền thông, Đại diện giới chủ, Sự kiện – Tập huấn NSDLĐ, Tin liên quan, Chủ đề, Xúc tiến thương mại, Môi trường kinh doanh, Hỗ trợ kinh doanh, Trang chủ (/trang-chu) | Bỏ trang, bài gom về Điểm tin hoạt động VCCI-HCM |
| 7 trang Pháp chế và CTTM, Dịch vụ cung cấp, Hồ sơ thị trường, Chức năng Đại diện NSDLĐ | Giữ trang và URL, chỉ không còn trên menu |

URL của trang bị bỏ vẫn mở được, hiện trang thay thế và giữ nguyên địa chỉ (bảng `page_aliases`).
