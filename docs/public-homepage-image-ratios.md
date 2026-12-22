# Public Homepage Image Ratios

## Quy tắc thống nhất

Trang chủ công khai sử dụng tỉ lệ ảnh theo vai trò nội dung thay vì thay đổi tỉ lệ theo từng breakpoint.

| Vai trò | Tỉ lệ | Tailwind | Kích thước gợi ý |
|---|---:|---|---:|
| Quảng cáo đứng bên khu vực Tin tức | 3:2 | `aspect-[3/2]` | `2048 x 1365` |
| Ảnh bài viết/bài tin tức trên trang chủ | 16:9 | `aspect-[16/9]` | `720 x 405` |
| Logo Hội viên mới | 1:1 | `aspect-square` | `260 x 260` |
| Banner trang chủ (bản thử) | 32:9 | `aspect-[32/9]` | `2560 x 720` |

## Phạm vi áp dụng

Tỉ lệ 16:9 áp dụng cho ảnh thuộc bài viết ở trang chủ:

- Tin nổi bật trong khu vực Tin tức.
- Các bài tin trong danh sách Tin tức.
- Sự kiện sắp diễn ra.
- Lịch đào tạo.
- Hỗ trợ truyền thông.
- Skeleton placeholder tương ứng với các card bài viết.

Tỉ lệ 16:9 phải được giữ ở desktop, tablet và mobile. Không dùng các tỉ lệ 1.4:1, 1.75:1, 16:10 hoặc 7:4 cho ảnh bài viết trên trang chủ.

Tỉ lệ 3:2 áp dụng riêng cho quảng cáo đứng nằm bên khu vực Tin tức. Không thay đổi thành 16:10 hoặc 7:4 ở breakpoint khác nhau.

## Triển khai

- Dùng `aspect-[16/9]` hoặc `aspect-[3/2]` trên wrapper chứa `next/image`.
- Dùng `h-full w-full object-cover` để `Image` lấp đầy khung theo tỉ lệ thống nhất.
- Kích thước truyền vào `Image` phải tương ứng với tỉ lệ hiển thị để tránh layout shift.
- Card bài viết nhỏ nên có vùng ảnh 16:9 khoảng `128px` trên desktop và `112px` trên mobile; tiêu đề dùng kích thước khoảng `14px` để duy trì cân đối.
- Card **Hỗ trợ truyền thông** dùng vùng ảnh 16:9 khoảng `128px`, chiều cao card tối thiểu `104px`, tiêu đề khoảng `15px`, metadata `13px` và padding khoảng `10px`.
- Section **Hỗ trợ truyền thông** hiển thị tối đa `3` bài viết.
- Khi CMS cung cấp ảnh ngang, nên giữ nguyên khung tỉ lệ và crop bằng `object-cover`.
- Khi thiết kế yêu cầu thay đổi tỉ lệ của một vai trò cụ thể, cập nhật tài liệu này và `.agent/rules.md` trước khi sửa giao diện.

