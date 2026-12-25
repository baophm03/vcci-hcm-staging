# Public Homepage Image Ratios

## Quy tắc thống nhất

Ảnh bài viết thống nhất tỉ lệ **3:2** trên toàn site. Ngoại lệ: ảnh nhỏ 1:1 trên trang chủ và bìa ấn phẩm 3:4 ở thư viện tài liệu. Không đổi tỉ lệ theo từng breakpoint.

| Vai trò | Tỉ lệ | Tailwind | Kích thước gợi ý |
|---|---:|---|---:|
| Quảng cáo đứng bên khu vực Tin tức | 3:2 | `aspect-[3/2]` | `2048 x 1365` |
| Ảnh bài viết lớn trên trang chủ (tin nổi bật, sự kiện, đào tạo, phát triển và nâng cao năng lực) | 3:2 | `aspect-[3/2]` | `720 x 480` |
| Ảnh bài viết nhỏ trên trang chủ (danh sách Tin tức, Hỗ trợ truyền thông) | 1:1 | `aspect-square` | `160 x 160` |
| Ảnh ở trang danh sách tin tức, thẻ sự kiện, tìm kiếm và trong nội dung bài viết | 3:2 | `aspect-[3/2]` | `1200 x 800` |
| Logo Hội viên mới | 1:1 | `aspect-square` | `400 x 400` |
| Logo Đối tác | 1:1 | `aspect-square` | `240 x 240` |
| Logo ở trang Hội viên mới và Hội viên tiêu biểu | 1:1 | `aspect-square` | `440 x 440` |
| Banner trang chủ (bản thử) | 32:9 | `aspect-[32/9]` | `2560 x 720` |

## Phạm vi áp dụng

Tỉ lệ 3:2 áp dụng cho mọi ảnh bài viết ở các trang danh sách, tìm kiếm, nội dung bài, khung xem trước ảnh đại diện trong admin, và ảnh lớn ở trang chủ:

- Tin nổi bật trong khu vực Tin tức.
- Sự kiện sắp diễn ra.
- Lịch đào tạo.
- Phát triển và nâng cao năng lực.
- Skeleton placeholder tương ứng với các card bài viết.

Tỉ lệ 1:1 áp dụng cho ảnh nhỏ trong danh sách Tin tức, Hỗ trợ truyền thông và skeleton tương ứng.

Các tỉ lệ trên phải được giữ ở desktop, tablet và mobile. Không dùng các tỉ lệ 16:9, 1.4:1, 1.75:1, 16:10 hoặc 7:4 cho ảnh bài viết trên trang chủ.

Quảng cáo đứng nằm bên khu vực Tin tức cũng dùng tỉ lệ 3:2. Không thay đổi thành 16:10 hoặc 7:4 ở breakpoint khác nhau.

## Triển khai

- Dùng `aspect-[3/2]` hoặc `aspect-square` trên wrapper chứa `next/image`.
- Dùng `h-full w-full object-cover` để `Image` lấp đầy khung theo tỉ lệ thống nhất.
- Kích thước truyền vào `Image` phải tương ứng với tỉ lệ hiển thị để tránh layout shift.
- Card bài viết nhỏ của **Tin tức** và **Hỗ trợ truyền thông** dùng chung `SmallPostCard` (`(home)/components/small-post-card`): ảnh 1:1, padding `10px` (`p-2.5`) để khoảng hở trái / trên / dưới bằng nhau; từ `lg` ảnh cao theo card (tối thiểu `80px`, card tối thiểu `104px`), dưới `lg` cỡ `w-24`; tiêu đề `14px`, mô tả và metadata `12px`.
- Section **Hỗ trợ truyền thông** hiển thị tối đa `3` bài viết.
- Khi CMS cung cấp ảnh ngang, nên giữ nguyên khung tỉ lệ và crop bằng `object-cover`.
- Khi thiết kế yêu cầu thay đổi tỉ lệ của một vai trò cụ thể, cập nhật tài liệu này và `.agent/rules.md` trước khi sửa giao diện.

