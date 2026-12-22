# Frontend Agent Rules

## Public homepage image ratios

Mọi thay đổi giao diện trang chủ công khai phải tuân thủ quy tắc tỉ lệ ảnh sau:

1. Quảng cáo đứng bên khu vực **Tin tức** luôn dùng tỉ lệ **3:2**.
   - Tailwind: `aspect-[3/2]`
   - Không đổi tỉ lệ theo breakpoint.
   - Áp dụng cho cả ad CMS và fallback ad.

2. Mọi ảnh bài viết/bài tin thuộc trang chủ luôn dùng tỉ lệ **16:9**.
   - Tailwind: `aspect-[16/9]`
   - Bao gồm tin nổi bật, danh sách Tin tức, Sự kiện, Đào tạo và Hỗ trợ truyền thông.
   - Bao gồm cả skeleton placeholder của card bài viết.

3. Dùng `next/image` với wrapper có `aspect-*` thay vì `height-*` cố định cho ảnh bài viết khi có thể.
   - Ví dụ 16:9: `width={720} height={405}`
   - Ví dụ 3:2: `width={2048} height={1365}`
   - Dùng `h-full w-full object-cover`.

4. Với card bài viết nhỏ, tăng vùng ảnh 16:9 thay vì để ảnh quá bé và giảm tiêu đề.
   - Desktop: khoảng `128px` chiều rộng.
   - Mobile: khoảng `112px` chiều rộng.
   - Tiêu đề nhỏ nên dùng `text-[14px]` hoặc thấp hơn.
   - Card **Hỗ trợ truyền thông** dùng padding `10px`, gap `12px`, tiêu đề khoảng `15px`, metadata `13px`, ảnh `128px` và card cao tối thiểu `104px`.
   - Section **Hỗ trợ truyền thông** chỉ lấy tối đa `3` bài viết trên trang chủ.

5. Không tự ý đưa 16:10, 7:4, 1.4:1 hoặc 1.75:1 trở lại cho các vai trò đã quy định trên.

## New members

- Logo trong section **Hội viên mới** luôn dùng khung tỉ lệ **1:1**.
- Tailwind: `aspect-square`.
- `next/image`: `width={260} height={260}`, `object-contain`.

## Homepage bottom grid

- Hàng cuối trang chủ dùng tỷ lệ grid **7/12 cho Hội viên mới** và **5/12 cho Hỗ trợ truyền thông**.
- Tailwind: `lg:grid-cols-[7fr_5fr]`.

Tham khảo tài liệu: `docs/public-homepage-image-ratios.md`.
