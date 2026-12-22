# VCCI News Admin — Design System

Tài liệu chuẩn hóa thiết kế cho khu vực quản trị (`/admin`). Nội dung được xây dựng **dựa trên ngôn ngữ thiết kế hiện tại** (xanh navy `#063e8e`, nền sáng, card bo tròn mềm, border xanh nhạt) và chỉnh lại các thông số đang lệch nhau để toàn bộ admin dùng chung một bộ quy tắc.

- **Phạm vi:** `src/app/admin/**`, `src/components/admin/**`, `src/components/layout/admin/**`, các primitive trong `src/components/ui/**` được admin sử dụng.
- **Không áp dụng** cho trang public (`src/app/[locale]`); nếu sửa `components/ui` dùng chung phải kiểm tra lại giao diện public.
- **Công nghệ:** Tailwind CSS v4 (cấu hình token trong `src/app/globals.css`), shadcn/ui (new-york), lucide-react.

---

## 1. Audit hiện trạng

Số liệu đếm được trên 112 file admin tại thời điểm viết tài liệu.

### 1.1. Bo góc (radius) — 7 nhóm giá trị khác nhau + 41 giá trị tùy ý

| Class | px quy đổi | Số lần | Đang dùng cho |
|---|---|---|---|
| `rounded-xl` | 12px | 146 | Input, table frame, card nhỏ, nút, media item… |
| `rounded-2xl` | 16px | 74 | FormSection, stats, sidebar item, dialog (một phần) |
| `rounded` | 4px | 54 | Phần tử nhỏ, primitive |
| `rounded-full` | 9999px | 49 | Badge, avatar, nút tròn |
| `rounded-lg` | 8px | 31 | Row action, nút phụ |
| `rounded-3xl` | 24px | 28 | Dialog, empty state, card base-config |
| `rounded-md` | 6px | 12 | Primitive shadcn (Button, Input, Select…) |
| `rounded-[22/24/26/28/30/32px]` | tùy ý | 41 | Dashboard, sidebar, media, base-config, dialog media |

Ví dụ lệch cùng loại thành phần:
- **Card:** `AdminDataTable` dùng `rounded-xl` (12px) — `AdminStatsGrid` dùng `rounded-2xl` (16px) — dashboard dùng `rounded-[30px]` — media card dùng `rounded-[28px]` — `RoleCard` dùng `rounded-xl` (`src/components/admin/admin-table-layout.tsx:8`, `src/components/admin/admin-stats-grid.tsx:31`, `src/app/admin/dashboard/page.tsx`, `src/app/admin/roles/_components/RoleCard.tsx:17`).
- **Dialog:** cùng là form dialog nhưng có 4 biến thể bo góc: `rounded-2xl`, `rounded-3xl`, `rounded-[32px]` (`src/app/admin/media/_components/media-form-dialog.tsx:93`), và `rounded-3xl border-red-200` (`src/app/admin/roles/_components/DeleteRoleDialog.tsx:32`).
- **Input/Button:** primitive đang `rounded-md` (6px), nhưng hầu hết form admin override `rounded-xl` (12px), login override `rounded-xl`, row action dùng `rounded-lg` (8px).
- **Sidebar:** logo card `rounded-[28px]`, nhóm menu mở rộng `rounded-[26px]`, item `rounded-2xl` (`src/components/layout/admin/admin-sidebar.tsx`).

### 1.2. Border — 6 mức opacity, 2 hệ màu neutral, nhiều màu semantic trùng vai trò

- Border width gần như luôn là `border` (1px): 597 lần; `border-2` chỉ ở Switch (primitive), `border-0` là xử lý cấu trúc table.
- Màu border chủ đạo là xanh primary nhưng rải rác 5 mức opacity:

| Class | Số lần |
|---|---|
| `border-[#063e8e]/15` | 172 |
| `border-[#063e8e]/10` | 101 |
| `border-[#063e8e]/20` | 23 |
| `border-[#063e8e]/25` | 13 |
| `border-[#063e8e]/30` | 10 |
| `border-[#063e8e]/8` | 1 (`media/page.tsx`) |

- Border neutral đang phụ thuộc rule global `* { border-color: gray-200 }` (`src/app/globals.css`) nên card/dialog nhiều chỗ không khai báo màu border vẫn ra màu khác với khai báo `/[#063e8e]/15`.
- Màu semantic trùng vai trò: `border-red-100/200/300`, `border-emerald-100/200`, `border-green-200`, `border-gray-200`, `border-slate-200`, `border-gray-300`, `border-amber-200/300`.

### 1.3. Màu sắc — hardcode màu thương hiệu, trộn 2 hệ neutral

- `#063e8e` xuất hiện **706 lần** (bg, border, text, gradient) thay vì dùng token. `#163b73` (heading/nhấn mạnh) 60 lần, `#f8fbff` 52 lần, `#edf4ff` 12 lần.
- Trộn lẫn `gray` và `slate` cùng cấp độ: `text-gray-700` (244), `text-gray-500` (64), `text-slate-600` (48), `text-slate-500` (44), `text-slate-400` (24), `text-gray-800` (20), `text-gray-900` (8), `text-black`…
- Global token `--primary: 215 92% 29%` gần trùng `#063e8e` nhưng không được dùng; `--border: 0 0% 90%` cũng không được dùng trong admin.

### 1.4. Shadow, spacing, typography

- **Shadow:** 41 lần `shadow`/`shadow-sm/md/lg`, cộng thêm 10 công thức tùy ý `shadow-[...]` với rgba khác nhau (`0_18px_45px`, `0_28px_60px`, `0_14px_32px`, `0_12px_24px`, `0_26px_70px`…).
- **Spacing gốc của trang** (`<div className="space-y-x">`): `space-y-3` (10), `space-y-4` (19), `space-y-5` (10), `space-y-6` (11), `space-y-8` (12). Padding card: `p-4`, `p-5`, `p-6` lẫn lộn.
- **Typography heading:** `text-lg` (6), `text-xl` (24), `text-2xl` (10), `text-3xl` (9), `text-4xl` (1); weight `font-semibold` và `font-bold` không có quy tắc.
- **Chiều cao control:** input base `h-9`, login `h-11`, một số chỗ `h-10`; button `h-8/9/10`.

### 1.5. Shadcn primitives (`components/ui`) lệch chuẩn

Các primitive gần như còn nguyên mặc định shadcn, dùng bộ token khác hẳn admin (`bg-background`, `bg-popover`, `border-input`, `ring` xanh lá, `rounded-md`…), khiến mỗi page phải tự override bằng class thô:

| Primitive | Trước khi thống nhất | Vấn đề |
|---|---|---|
| `Button` | `rounded-md`, `h-9`, focus ring 1px, ghost hover nền primary | Lệch radius/height với input; ghost hover đặc |
| `Input` / `Textarea` | `rounded-md h-9`, `border-input bg-transparent`, `text-base md:text-sm`, ring 1px | Không cùng bậc 8px, không nền trắng, placeholder token muted |
| `SelectTrigger` | `rounded-md h-9`, `border-input bg-transparent`, ring 1px | Lệch Input; `focus:ring-1` |
| `SelectContent` / `SelectItem` | panel `rounded-md`, item `rounded-sm`, focus `bg-accent` | Panel 6px, item 2px; accent teal không phải navy |
| `DropdownMenu` / `ContextMenu` / `Menubar` | panel `rounded-md shadow-lg/md`, item `rounded-sm`, hover `bg-accent` | Cùng loại menu nhưng shadow/radius khác Select |
| `Popover` / `HoverCard` | `rounded-md border` (gray-200) `bg-popover` | Border xám khác border xanh admin |
| `Command` | `rounded-md`, item `rounded-sm`, `bg-popover` | Combobox lệch với Popover/Select |
| `Dialog` / `AlertDialog` | `rounded-2xl sm:rounded-3xl`, `bg-background`, overlay `bg-black/80` | Radius đổi theo breakpoint; page override thêm `rounded-3xl`/`border-red-200` → 4 biến thể |
| `Checkbox` / `Radio` / `Switch` | `rounded-sm`, `border-primary`, `bg-input`; ring 1px | Checkbox 2px, không khớp bậc 4px; switch xám lệch |
| `Tabs` | list `rounded-lg bg-muted`, trigger `rounded-md` | Trang lại override `rounded-2xl`/`rounded-xl` |
| `Badge` | `rounded-md`, font-semibold, shadow | Lệch pill full, trùng với status tự viết |
| `Card` | `rounded-xl border` (gray-200) `bg-card shadow` | Card 12px trong khi surface khác 16/24/30px |
| `Table` | head `text-muted-foreground`, row border gray-200, hover `bg-muted/50` | Không dùng palette xanh admin |
| `Skeleton` / `Progress` / `Sonner` | `bg-primary/10`, `bg-primary`, token `background/muted` | Màu/token khác admin |

Hệ quả: 11 file admin phải tự khai báo lại `fieldClassName`/`selectTriggerClassName`/`selectContentClassName`/`selectItemClassName` (66 + 56 lượt dùng) và hơn 40 chỗ override `DialogContent`/`Button` chỉ để bù primitive.

### 1.6. Kết luận audit

Nguyên nhân gốc của 2 vấn đề người dùng nêu:
1. **Không đồng nhất design** vì mỗi page/component tự chọn radius, shadow, spacing, palette (`gray` vs `slate`), heading size và tự override `components/ui` bằng class thô.
2. **Border và rounded không thống nhất** vì không có thang radius/border cố định, không có component token cho surface và control; mỗi màn hình dùng một con số px khác nhau (4 → 32px), border dùng 6 mức opacity khác nhau.

Giải pháp: chốt **một thang 5 bậc radius**, **một bộ 3 mức border + 4 màu semantic**, **một bảng token màu**, **một thang typography/spacing** và đưa các mức này vào primitive + shared admin component để page chỉ việc lắp ghép.

---

## 2. Nguyên tắc thiết kế

1. **Nhận diện:** nền xanh nhạt (`#f6f9ff`), surface trắng, primary navy `#063e8e`, heading xanh đậm `#163b73`, border xanh mờ, bo góc mềm.
2. **Tối giản giá trị:** chỉ dùng các bậc trong tài liệu này. Không viết `rounded-[...]`, `shadow-[...]`, mã màu hex mới trong page/component admin.
3. **Nhất quán theo vai trò, không theo màn hình:** cùng một vai trò (control / inner surface / card / hero) dùng đúng một radius, một border, một shadow.
4. **Primitive là nguồn sự thật:** sửa `components/ui` + `components/admin` một lần, page không override lại radius/border màu thô.
5. **Tương phản & trạng thái rõ ràng:** mọi control có `default / hover / focus-visible / disabled`; focus ring thống nhất 1 kiểu.

---

## 3. Design tokens

### 3.1. Màu sắc

| Token đề xuất | Giá trị | Dùng cho |
|---|---|---|
| `--admin-primary` | `#063e8e` | Brand, button primary, active nav, link, table header |
| `--admin-primary-hover` | `#052f6c` | Hover button primary |
| `--admin-primary-soft` | `#edf4ff` | Nền badge info, icon box, hover nhẹ, tab list |
| `--admin-primary-tint` | `#f8fbff` | Nền phụ, info box, input prefix, hover row |
| `--admin-primary-line` | `#d5e1f7` | Divider nhấn, track progress, sub-menu line |
| `--admin-ink` | `#163b73` | Card title, số liệu, tiêu đề nhấn mạnh |
| `--admin-canvas` | `#f6f9ff` | Nền vùng nội dung admin (shell) |
| `--admin-surface` | `#ffffff` | Card, dialog, table, sidebar item nền |
| `--admin-text` | `#374151` (gray-700) | Text body, label, cell |
| `--admin-text-muted` | `#6b7280` (gray-500) | Helper, caption, metadata, placeholder phụ |
| `--admin-text-placeholder` | `#9ca3af` (gray-400) | Placeholder input |
| `--admin-text-disabled` | `#d1d5db` (gray-300) | Text disabled |

**Quy tắc:** dùng system `gray` cho toàn bộ text neutral (bỏ `slate` trong admin). Không dùng `text-black`; màu đậm nhất là `gray-900` hoặc `--admin-ink` theo vai trò.

**Màu trạng thái (semantic):**

| Ý nghĩa | Nền | Text | Border |
|---|---|---|---|
| Success | `#edf7ee` | `#16803d` | `#a7f3d0` (emerald-200) |
| Warning | `#fff4e5` | `#c7760d` | `#fde68a` (amber-200) |
| Danger | `#fef2f2` (red-50) | `#b91c1c` (red-700) | `#fecaca` (red-200) |
| Info | `#edf4ff` | `#063e8e` | `#d5e1f7` |
| Neutral | `#f3f4f6` (gray-100) | `#374151` | `#e5e7eb` (gray-200) |

Dùng đúng cặp trên cho badge, alert, inline message, row action; không dùng `emerald` cho chỗ này và `green` cho chỗ khác.

### 3.2. Bo góc (radius)

Chốt **4 bậc + full**. Quy đổi Tailwind (v4): `rounded` = 4px, `rounded-lg` = 8px, `rounded-xl` = 12px, `rounded-2xl` = 16px. **Không dùng `rounded-3xl` (24px)** trong admin: mọi surface cấp card/hero/auth shell đều là `rounded-2xl` 16px để dashboard, auth shell, dialog, stat card và card nghiệp vụ nhìn đồng nhất. Không còn `rounded-sm`/`rounded-md` (4/6px) trong admin, trừ `rounded` cho checkbox.

| Bậc | Token | Class | px | Áp dụng |
|---|---|---|---|---|
| XS | `--admin-radius-xs` | `rounded` | 4px | Checkbox, radio, chấm/indicator nhỏ, code inline |
| SM (control) | `--admin-radius-sm` | `rounded-lg` | 8px | **Button** (mọi size), **Input, Textarea, SelectTrigger**, menu item/dropdown item, pagination button, row action button, tab trigger, tooltip |
| MD (inner) | `--admin-radius-md` | `rounded-xl` | 12px | Table frame, dropdown/select/popover panel, TabsList, nested box/info box, thumbnail, sidebar nav item, group menu mở rộng |
| LG (surface) | `--admin-radius-lg` | `rounded-2xl` | 16px | **Mọi surface:** Card, stat card, dashboard hero, auth shell, FormSection, Dialog/AlertDialog, Alert, sidebar logo card, empty state, preview ảnh |
| Full | — | `rounded-full` | 9999px | Badge/status pill, avatar, switch, nút tròn overlay ảnh, thanh progress |

**Quy tắc nhanh:**
- Một vật thể lồng trong vật thể khác phải nhỏ hơn hoặc bằng bậc trên (control 8 nằm trong card 16; nested box 12 nằm trong card 16).
- Không dùng `rounded-[...]`, không dùng `rounded-3xl`; không override radius của primitive ở page.
- **Dashboard + stats:** mọi card (hero, "Thông tin website", metric card, hoạt động, lối tắt, nội dung nổi bật, kho ảnh) và card của `AdminStatsGrid` đều render qua `Card` primitive → cùng `rounded-2xl`, border `/15`, `shadow-sm`; không đặt `rounded-*` trên `<Card>` ở page. Nội bộ từng card (tile thống kê, row hoạt động, shortcut, thumbnail) là nested box `rounded-xl`. Metric card của dashboard và `AdminStatsGrid` dùng cùng cấu trúc: `Card` > `CardContent className="p-5"` + label `text-sm font-medium text-gray-500` + value `text-2xl sm:text-3xl font-semibold tabular-nums text-[#163b73]` + icon box `h-10 w-10 rounded-xl bg-[#edf4ff] text-[#063e8e]`.
- Group input (prefix `/` + input): prefix `rounded-l-lg`, input `rounded-l-none rounded-r-lg`, chiều cao bằng nhau.

### 3.3. Border

- **Độ dày:** luôn `1px` (`border`) cho mọi surface/control. Không dùng `border-2` ngoài Switch primitive. Không dùng màu trắng cho border trừ divider trên nền primary (`border-white/15`).
- **Màu:** dùng đúng 3 mức alpha của primary + semantic:

| Token | Giá trị | Class gợi ý | Dùng cho |
|---|---|---|---|
| `--admin-border-subtle` | `rgba(6,62,142,0.10)` | `border-[#063e8e]/10` | Divider trong card, border-top pagination, kẻ dọc/ngang table row, separator sidebar |
| `--admin-border` | `rgba(6,62,142,0.15)` | `border-[#063e8e]/15` | **Mặc định:** card, dialog, input, select, table frame, outline button, sidebar edge, header bottom |
| `--admin-border-hover` | `rgba(6,62,142,0.30)` | `border-[#063e8e]/30` | Hover card tương tác, hover outline button, checkbox/radio border, item hover nhấn |
| `--admin-border-focus` | `rgba(6,62,142,0.30)` | `ring-[#063e8e]/30` | Focus ring (2px) |

- Bỏ hoàn toàn `/8`, `/20`, `/25` → quy về `/10`, `/15`, `/30` theo vai trò.
- Border neutral chỉ dùng cho trạng thái disabled/neutral (`gray-200`) hoặc dashed empty-state (`border-[#063e8e]/20` → chuẩn hóa thành `/15` dashed).
- Border lỗi dùng `var(--admin-border-danger)` (red-200), cảnh báo `amber-200`, thành công `emerald-200`; không dùng `red-100/300`, `green-200`, `slate-200`.

### 3.4. Shadow

Chỉ 3 mức, không viết shadow tùy ý:

| Mức | Token | Giá trị | Dùng cho |
|---|---|---|---|
| `sm` | `--admin-shadow-sm` | `0 1px 2px rgba(6,62,142,0.05)` | Card, table frame, control mặc định (hoặc `shadow-sm`) |
| `md` | `--admin-shadow-md` | `0 8px 24px rgba(6,62,142,0.08)` | Card hover, dropdown/popover/select panel, sidebar |
| `lg` | `--admin-shadow-lg` | `0 20px 50px rgba(6,62,142,0.14)` | Dialog, alert dialog, overlay nổi |

- Không dùng `shadow`, `shadow-xl` rời rạc; không gradient shadow trang trí.
- Overlay dialog: `bg-slate-950/45` (thống nhất với sidebar backdrop `bg-slate-950/35` → dùng chung `bg-slate-950/45`).

### 3.5. Typography

Font: Roboto (kế thừa `--default-font-family`). Mono: `font-mono` cho slug/đường dẫn.

| Vai trò | Size / line-height | Weight | Màu | Class |
|---|---|---|---|---|
| Page title (AdminHeader) | 18px mobile → 20px (`text-lg sm:text-xl`) | 600 / bold | primary | `font-semibold text-[#063e8e]` |
| Card title | 18px (`text-lg`) | 600 | ink | `text-lg font-semibold text-[#163b73]` |
| FormSection title | 16px (`text-base`) | 600 | ink | `text-base font-semibold text-[#163b73]` |
| Metric value | 24px → 30px (`text-2xl sm:text-3xl`) | 600 | ink | `tabular-nums` |
| Body / cell / label | 14px (`text-sm`) | 400; label 500 | `gray-700` | |
| Caption / helper | 12px (`text-xs`) | 400 | `gray-500` | `mt-1` |
| Badge | 12px (`text-xs`) | 500–600 | theo semantic | |
| Auth hero (chỉ login) | 32–36px | 700 | `gray-900` | Cho phép ngoại lệ |

- Không dùng `text-2xl/3xl` cho tiêu đề card trong trang nghiệp vụ (chỉ dashboard hero/login).
- Không trộn `font-bold` và `font-semibold` cùng một vai trò.

### 3.6. Spacing & layout

Thang 4px: `1=4, 2=8, 3=12, 4=16, 5=20, 6=24, 8=32`.

| Ngữ cảnh | Giá trị chuẩn |
|---|---|
| Page root | `space-y-6` (24px) — thống nhất toàn bộ page (bỏ `space-y-3/4/5/8`) |
| Admin main padding | `px-4 py-4 lg:px-6 lg:py-6` (giữ) |
| Grid card | `gap-4` mobile, `gap-5` (20px) từ `sm` |
| Card padding | `p-6` (24px) — stat/compact `p-5` (20px) |
| Form sections | `space-y-6`, field trong section `gap-4` (16px) |
| Label → control | `mb-1.5` (6px); control → helper `mt-1` (4px) |
| Dialog | padding `p-6`; header→content `gap-4`; footer button `gap-2` |
| Table | cell `px-4 py-3`; header `px-4 py-3.5`; frame→pagination `border-t` |
| Header | height 64px (`min-h-16`) |

### 3.7. Control size

| Control | Chuẩn | Compact |
|---|---|---|
| Button | `h-10` (40px), `px-4`, `text-sm` | `sm: h-8`, `text-xs`; lg/auth `h-11` |
| Icon button | `h-10 w-10` | `h-8 w-8` (row action, pagination) |
| Input / Select trigger | `h-10`, `px-3`, `text-sm` | — |
| Textarea | `min-h-[96px]`, `py-2.5` | — |
| Checkbox | `h-4 w-4 rounded` | — |
| Search trong toolbar | `h-10`, `sm:max-w-sm` | — |

> Lưu ý: `Button`/`Input`/`Select`/`Textarea`/`Dialog`/`Card` trong `components/ui` đang dùng chung với trang public. Khi chỉnh primitive, ưu tiên token/màu trung tính và kiểm tra lại public; nếu cần khác biệt tuyệt đối thì tạo wrapper trong `components/admin` thay vì override tại từng page.

---

## 4. Component specification

### 4.1. Button (`components/ui/button.tsx`)

- Radius: `rounded-lg` (8px) cho tất cả size (bỏ `rounded-md`).
- Height: default `h-10`, `sm h-8`, `lg h-11` (chỉ dùng cho CTA form auth), `icon h-10 w-10`.
- Variant:
  - **Primary:** `bg-[#063e8e] text-white shadow-sm hover:bg-[#052f6c]`.
  - **Outline:** `border border-[#063e8e]/15 bg-white text-[#063e8e] shadow-sm hover:bg-[#063e8e]/10 hover:border-[#063e8e]/30`.
  - **Outline neutral (cancel):** `border-[#063e8e]/15 bg-white text-gray-700 hover:bg-gray-50`.
  - **Ghost:** `text-gray-700 hover:bg-[#063e8e]/10 hover:text-[#063e8e]`.
  - **Destructive:** `bg-red-600 text-white hover:bg-red-700`.
  - **Link:** `text-[#063e8e] hover:underline`.
- Focus: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#063e8e]/30 focus-visible:ring-offset-1`.
- Page không override `rounded-*` / `bg-[#063e8e]` trên `<Button>`; dùng variant + class bổ trợ tối thiểu.

### 4.2. Form controls

- **Input / Textarea / SelectTrigger:** `rounded-lg`, `border border-[#063e8e]/15`, `bg-white`, `text-sm text-gray-700`, placeholder `text-gray-400`, `shadow-sm`, focus ring 2px `/30`.
- **SelectContent / Dropdown / Popover:** panel `rounded-xl border border-[#063e8e]/15 bg-white shadow-md`; item `rounded-lg`; item focus/hover `bg-[#edf4ff] text-[#063e8e]`.
- **Checkbox:** `rounded` (4px), border `#063e8e/30`, checked `bg-[#063e8e] border-[#063e8e]`, focus ring 2px.
- **Switch:** giữ primitive; bật `bg-[#063e8e]`, tắt `bg-gray-200`.
- **Label:** `text-sm font-medium text-gray-700`; dấu bắt buộc `<span className="text-red-600">*</span>`; helper `mt-1 text-xs text-gray-500`; lỗi `text-xs text-red-600`.
- **Group control (slug/đường dẫn):** prefix `rounded-l-lg border border-r-0 border-[#063e8e]/15 bg-[#f8fbff] px-3 text-sm text-gray-500 font-mono`; input `rounded-l-none rounded-r-lg font-mono`; `h-10` cả hai.

### 4.3. Card & FormSection

- **Card chuẩn:** `rounded-2xl border border-[#063e8e]/15 bg-white shadow-sm`; padding nội dung `p-6` (compact `p-5`).
- **Card tương tác (link/click):** thêm `transition hover:border-[#063e8e]/30 hover:shadow-md`; không `hover:-translate-y-*` tùy tiện.
- **FormSection:** `rounded-2xl border border-[#063e8e]/15 bg-white p-6 shadow-sm`; title `text-base font-semibold text-[#163b73]`; description `mt-1 text-sm text-gray-700`; margin title→content `mb-4`.
- **Nested box** (info, nhóm field, preview): `rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] p-4` hoặc `bg-white`.
- **Icon box:** khối `40×40` (hoặc `36×36` compact) `rounded-xl` (hoặc `rounded-2xl` nếu là icon box của card) `bg-[#edf4ff] text-[#063e8e]`; thống nhất một cỡ cho từng loại component.

### 4.4. Table & list page

- **AdminTableLayout:**
  - Thanh công cụ: gap `gap-3`; search `h-10 rounded-lg max-w-sm`; action button primary `h-10 rounded-lg`.
  - Khoảng cách toolbar → bảng: `space-y-4`.
- **AdminDataTable frame** (`ADMIN_TABLE_FRAME_CLASS`):
  - `rounded-xl border border-[#063e8e]/15 bg-white shadow-sm overflow-x-auto`.
  - `thead`: nền `#063e8e`, chữ trắng `text-sm font-semibold`, cell `py-3.5 px-4`, kẻ dọc `border-white/15`.
  - `tbody`: cell `px-4 py-3 text-sm text-gray-700`, kẻ dọc `border-[#063e8e]/15`, kẻ ngang `border-b border-[#063e8e]/10`, zebra trắng / `#063e8e/3%`, hover `bg-[#f8fbff]`.
  - Empty: `py-12 text-center text-sm text-gray-500`; skeleton `h-10 rounded-xl bg-[#063e8e]/10 animate-pulse`.
- **Pagination:** `border-t border-[#063e8e]/10 px-4 py-3`; text `text-sm text-gray-500` (số trang active primary); button `h-8 w-8 rounded-lg`; gap `gap-2`.
- **Row actions:** icon button `h-8 w-8 rounded-lg border shadow-sm`; default (primary), success, danger, info theo semantic table; gap `gap-1.5`.
- **Stats grid:** card `rounded-2xl p-5 border-[#063e8e]/15 shadow-sm`; label `text-sm text-gray-500`; value `text-2xl sm:text-3xl font-semibold text-[#163b73]`; icon box `h-10 w-10 rounded-xl bg-[#edf4ff]`.

### 4.5. Dialog & AlertDialog

- **Panel:** `rounded-2xl border border-[#063e8e]/15 bg-white shadow-lg`; padding `p-6`; max height `max-h-[90vh] overflow-y-auto` (dialog có nội dung dài/ảnh: `p-0` với header/footer tự chia padding `p-6`, `overflow-hidden`).
- **Overlay:** `bg-slate-950/45` (cả Dialog và AlertDialog).
- **Title:** `text-lg font-semibold text-[#063e8e]`; Description `text-sm leading-6 text-gray-700`.
- **Footer:** `gap-2`, căn phải desktop; thứ tự Hủy (outline neutral) → Hành động (primary hoặc destructive đỏ).
- **Delete dialog:** dùng `AdminDeleteDialog` chung; không override `rounded-3xl` hay `border-red-200` (nếu muốn nhấn mạnh dùng icon/heading danger, không đổi border/radius).
- Không dùng nhiều radius dialog khác nhau: tất cả `rounded-2xl` (16px), kể cả dialog media.

### 4.6. Tabs

- `TabsList`: `rounded-xl bg-[#edf4ff] p-1.5 h-auto`.
- `TabsTrigger`: `rounded-lg px-4 py-2.5 text-sm font-semibold text-gray-500 hover:text-[#063e8e] data-[state=active]:bg-white data-[state=active]:text-[#063e8e] data-[state=active]:shadow-sm`.
- Nội dung tab: `mt-5 space-y-5`.

### 4.7. Sidebar (`admin-sidebar.tsx`)

- Nền gradient hiện tại giữ (`from-[#f6f9ff] via-[#edf4ff] to-[#f8fbff]`), viền phải `border-r border-[#063e8e]/10`.
- Logo card mở rộng: `rounded-2xl border border-[#063e8e]/10 bg-white/95 shadow-md px-4 py-4`; logo icon box `h-14 w-14 rounded-2xl border-[#063e8e]/10 bg-[#f8fbff]`.
- Nav item (mở & thu gọn): `rounded-xl text-sm font-medium`; active `bg-[#063e8e] text-white`; idle `text-gray-700 hover:bg-white/85`; height `py-3 px-4` (mở), `h-14 w-14` (thu gọn); gap `gap-3`.
- Group đang mở: container `rounded-2xl border border-[#063e8e]/10 bg-white/70 p-2 shadow-sm`; sub-menu `border-l border-[#d5e1f7] pl-4`, item con `rounded-xl px-4 py-2.5 text-sm`.
- Separator nhóm: `border-t border-[#063e8e]/10`.
- Tiêu đề nhóm: `text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500`.

### 4.8. Header (`admin-header.tsx`)

- `sticky top-0 h-16 border-b border-[#063e8e]/10 bg-white/95 shadow-sm backdrop-blur`.
- Title `text-lg sm:text-xl font-bold text-[#063e8e]`.
- Role pill: `rounded-full border border-[#063e8e]/10 bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#163b73]`.
- Action buttons: `variant="outline" size="sm"` (h-8, rounded-lg) hoặc icon button; icon + text ẩn dưới `sm`.

### 4.9. Badge / trạng thái

- Pill: `rounded-full px-2.5 py-0.5 text-xs font-medium` (tag outline có thể `px-2`).
- Bỏ style badge tự viết rải rác trong page; dùng bộ semantic ở mục 3.1.
- Badge tag/role dạng outline: `rounded-full border border-[#063e8e]/15 bg-[#f8fbff] text-[#063e8e]`.

### 4.10. Empty / loading

- Empty state (trong card): nested box `rounded-xl border border-dashed border-[#063e8e]/15 bg-[#f8fbff] py-10 text-center text-sm text-gray-500`; khi là surface chính của page (không nằm trong card) dùng `rounded-2xl` (không dùng 24px).
- Loading: skeleton dùng đúng radius của vật thể thay thế (`rounded-xl` cho dòng/ảnh, `rounded-2xl` cho card), màu `bg-[#063e8e]/10 animate-pulse`; spinner `Loader2/LoaderCircle text-[#063e8e]`.

### 4.11. Shadcn primitives — chuẩn đã áp dụng (`components/ui`)

Toàn bộ primitive được chỉnh trực tiếp tại `src/components/ui/*` (nguồn sự thật duy nhất). Page **không** override lại radius/border/bg/text/focus của primitive; chỉ truyền class layout (`w-*`, `max-w-*`, `max-h-*`, `flex`, `overflow-*`, `p-0`, `pl-10`, `font-mono`, `h-11` cho auth).

| Primitive | Height / padding | Radius | Border / nền | Text / placeholder | Focus | Shadow |
|---|---|---|---|---|---|---|
| `Button` | default `h-10 px-4`, `sm h-8 px-3 text-xs`, `lg h-11 px-8`, `icon h-10 w-10` | `rounded-lg` | default primary `#063e8e` hover `#052f6c`; outline `border /15` + hover `/30` & bg `/10`; destructive `red-600` hover `red-700`; secondary `bg-[#edf4ff]`; ghost `hover:bg-[#063e8e]/10` | — | `ring-2 /30 ring-offset-1` | `shadow-sm` |
| `Input` | `h-10 px-3 py-2` | `rounded-lg` | `border /15`, `bg-white` | `text-sm text-gray-700`, placeholder `gray-400` | `border /30` + `ring-2 /30` | `shadow-sm` |
| `Textarea` | `min-h-[96px] px-3 py-2.5` | `rounded-lg` | `border /15`, `bg-white` | như Input | như Input | `shadow-sm` |
| `SelectTrigger` | `h-10 px-3 py-2` | `rounded-lg` | `border /15`, `bg-white` | `text-gray-700`, placeholder `gray-400` | `border /30` + `ring-2 /30` | `shadow-sm` |
| `SelectContent` | `p-1` | `rounded-xl` | `border /15`, `bg-white` | `text-gray-700` | — | `shadow-md` |
| `SelectItem` / `DropdownMenuItem` / `ContextMenuItem` / `MenubarItem` / `CommandItem` | `px-2.5 py-2` (item inset `pl-8 pr-2.5`) | `rounded-lg` | — | `text-sm text-gray-700`; focus/selected `bg-[#edf4ff] text-[#063e8e]` | — | — |
| `DropdownMenuContent` / `ContextMenuContent` / `MenubarContent` / `SubContent` | `p-1` | `rounded-xl` | `border /15`, `bg-white` | `text-gray-700` | — | `shadow-md` |
| `PopoverContent` / `HoverCardContent` | `p-4` | `rounded-xl` | `border /15`, `bg-white` | `text-gray-700` | — | `shadow-md` |
| `Command` / `CommandInput` | input `h-10`; wrapper `border-b /10 px-3` | `rounded-xl` / `rounded-lg` | `bg-white` | `text-gray-700`, placeholder `gray-400`; empty `gray-500` | — | — |
| `Checkbox` | `h-4 w-4` | `rounded` | border `/30`; checked `bg-[#063e8e] border-[#063e8e] text-white` | — | `ring-2 /30` | `shadow-sm` |
| `RadioGroupItem` | `h-4 w-4` | `rounded-full` | border `/30`, checked border `#063e8e`; dot `fill-[#063e8e]` | — | `ring-2 /30` | `shadow-sm` |
| `Switch` | `h-5 w-9` | `rounded-full` | checked `bg-[#063e8e]`, unchecked `bg-gray-200`; thumb `bg-white` | — | `ring-2 /30` | `shadow-sm` |
| `DialogContent` / `AlertDialogContent` | `p-6`, `gap-4` | `rounded-2xl` (bỏ `sm:rounded-3xl`) | `border /15`, `bg-white`, overlay `bg-slate-950/45` | title `text-[#063e8e]`, desc `text-gray-700 leading-6` | — | `shadow-lg` |
| `TabsList` / `TabsTrigger` | list `p-1.5`; trigger `px-4 py-2.5` | `rounded-xl` / `rounded-lg` | list `bg-[#edf4ff]`; active `bg-white text-[#063e8e]` | idle `text-gray-500` hover `#063e8e` | `ring-2 /30` | active `shadow-sm` |
| `Card` | header/content/footer `p-6` | `rounded-2xl` | `border /15`, `bg-white` | title `text-lg font-semibold text-[#163b73]`, desc `text-gray-500` | — | `shadow-sm` |
| `Badge` | `px-2.5 py-0.5` | `rounded-full` | `font-medium`; variants default `#063e8e`, secondary `bg-[#edf4ff]`, destructive `red-600`, outline `border /15 bg-[#f8fbff] text-[#063e8e]`, success `bg-[#edf7ee] text-[#16803d]`, warning `bg-[#fff4e5] text-[#c7760d]` | `text-xs` | `ring-2 /30` | — |
| `Table` | head `h-10`, cell row `border-b /10`, hover `bg-[#f8fbff]`, selected `bg-[#edf4ff]` | — | footer `bg-[#f8fbff]` | head/caption `text-gray-500` | — | — |
| `Alert` | `px-4 py-3` | `rounded-2xl` | default `border /15 bg-white`; destructive `border-red-200 bg-red-50 text-red-800` | `text-sm text-gray-700` | — | — |
| `Skeleton` | — | `rounded-xl` (caller override theo vật thể) | `bg-[#063e8e]/10` | — | — | — |
| `Toast (sonner)` | — | `rounded-xl` | `border /15 bg-white` | `text-gray-700`, desc `text-gray-500`; action primary, cancel `bg-[#edf4ff] text-[#063e8e]` | — | `shadow-lg` |
| `Calendar` | giữ `--cell-size` | `rounded-lg` | ngày chọn `bg-[#063e8e] text-white`; hôm nay/range `bg-[#edf4ff] text-[#063e8e]`; arrow `bg-[#063e8e]/15` | `text-gray-500` | ring `/30` | — |

**Quy tắc sử dụng primitive sau thống nhất:**

- Không viết lại `rounded-*`, `border-[#063e8e]/*`, `bg-white`, `text-gray-700`, `placeholder:*`, `focus:ring-*` trên primitive.
- `Button`: chọn `variant` (`default | outline | secondary | ghost | destructive | link`) và `size` (`default | sm | lg | icon`); cancel dùng `variant="outline"` + `className="text-gray-700"` nếu muốn neutral; nút xóa dùng `variant="destructive"`.
- `Dialog`/`AlertDialog`: không truyền radius/border/bg/shadow/p-6; chỉ truyền `max-w-*`, `max-h-*`, `overflow-*`, `p-0` (dialog tự chia header/footer), `w-[...]`.
- `Select`/`Popover`/`DropdownMenu`/`Command`: chỉ truyền class layout (width, p-0, max-h); `SelectItem`/`DropdownMenuItem` không cần class màu.
- Input/Select/Textarea chỉ thêm class layout: `h-11` (auth), `pl-10 pr-10` (icon), `font-mono`, `rounded-l-none rounded-r-lg` (group), `resize-none`; trạng thái readonly/disabled dùng `bg-[#f8fbff] text-gray-500`.
- Các constant `fieldClassName` / `selectTriggerClassName` / `selectContentClassName` / `selectItemClassName` đã được xóa khỏi admin; không tạo lại.
- `components/ui` còn được dùng bởi vài component public (`Button`, `Input`, `Checkbox`, `Label`, `Popover`, `HoverCard`, `Skeleton`, `Sonner`); khi sửa primitive phải kiểm tra lại các file public này.

---

## 5. Page templates

### 5.1. Danh sách (list)

```
<div className="space-y-6">
  [optional] <AdminStatsGrid />
  <AdminTableLayout search... filters... actionLabel...>
    <AdminDataTable pagination... />
  </AdminTableLayout>
</div>
```
- Không tự vẽ frame bảng, không tự style lại header bảng, không tự làm nút add.
- Page không render lại page title (AdminHeader đã hiển thị theo route).

### 5.2. Form / chi tiết

```
<div className="space-y-6">
  [header hành động: nút Back size sm outline + badge trạng thái + nút lưu]
  <form className="space-y-6">
    <div className="grid gap-4 md:grid-cols-2"> ...field... </div>
    <FormSection title description>...</FormSection>
    [footer action: sticky/khối card rounded-2xl border ... p-4, nút primary bên phải]
  </form>
</div>
```
- Field: `space-y-2` (label + control), helper `mt-1 text-xs text-gray-500`.
- Nhóm metadata/trạng thái trong form dùng nested box `rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] p-4`.

### 5.3. Dashboard

- Hero card: `<Card className="overflow-hidden bg-[linear-gradient(...)] shadow-md">` — dùng `Card` primitive nên cùng `rounded-2xl` 16px (không `rounded-3xl`), border `/15`, `p-6 sm:p-7`.
- **Tất cả card còn lại trong dashboard** (Thông tin website, metric cards, Hoạt động gần đây, Lối tắt quản trị, Nội dung nổi bật, Kho ảnh website) dùng `<Card>` không truyền `rounded-*`/`border-*`/`shadow-sm` (đã có sẵn trong primitive); chỉ thêm class hành vi (`h-full transition hover:border-[#063e8e]/30 hover:shadow-md`).
- **Metric card dashboard = `AdminStatsGrid`:** cùng `Card` > `CardContent` (`p-5`), label `text-sm font-medium text-gray-500`, value `text-2xl font-semibold sm:text-3xl tabular-nums text-[#163b73]`, icon box `h-10 w-10 rounded-xl bg-[#edf4ff] text-[#063e8e]`. Không tự dựng `<div>` card riêng.
- Nested bên trong các card (tile thống kê trong hero, row hoạt động, shortcut, thumbnail, empty state): `rounded-xl` (12px) border `/10`.
- Không dùng `hover:-translate-y-*`; dùng hover border `/30` + shadow-md.

### 5.4. Auth (/admin/login)

- Shell card: `rounded-2xl border border-[#063e8e]/15 bg-white shadow-lg` (cùng bậc 16px với mọi card, không dùng 24px).
- Input/button: `h-11` được phép (lg), `rounded-lg` (8px), không `rounded-xl`; chỉ truyền `h-11` (và `pl-10/pr-10` khi có icon), phần còn lại lấy từ primitive.
- Panel minh họa và feature card con: `rounded-2xl`.
- Inline message: `rounded-2xl border px-4 py-3 text-sm` theo semantic — lỗi `border-red-200 bg-red-50 text-red-800`, thành công `border-[#063e8e]/15 bg-[#edf4ff] text-[#063e8e]`, cảnh báo `border-amber-200 bg-[#fff4e5] text-[#c7760d]`.

### 5.5. Shell admin

- Layout: nền vùng nội dung `bg-[#f6f9ff]` (thay vì trắng trơn để card trắng nổi rõ); sidebar và header giữ trắng/blue-tint.
- Main: `px-4 py-4 lg:px-6 lg:py-6`.
- Backdrop sidebar mobile: `bg-slate-950/45 backdrop-blur-[1px]` (thống nhất với dialog overlay).

---

## 6. Bảng tra nhanh (Cheat sheet)

| Thành phần | Radius | Border | Shadow | Padding/Height |
|---|---|---|---|---|
| Button | `rounded-lg` | outline `/15`, hover `/30` | `shadow-sm` | `h-10` (`sm h-8`) |
| Icon button | `rounded-lg` | `/15`, hover `/30` | `shadow-sm` | `h-10 w-10` (`sm h-8 w-8`) |
| Input / Select / Textarea | `rounded-lg` | `/15` | `shadow-sm` | `h-10` |
| Checkbox | `rounded` | `/30` | — | `h-4 w-4` |
| Badge / pill | `rounded-full` | semantic hoặc `/15` | — | `px-2.5 py-0.5` |
| Dropdown/Select/Popover | `rounded-xl` | `/15` | `shadow-md` | `p-1` (panel) |
| TabsList / Trigger | `rounded-xl` / `rounded-lg` | — | active `shadow-sm` | `p-1.5` / `px-4 py-2.5` |
| Table frame | `rounded-xl` | `/15` | `shadow-sm` | cell `px-4 py-3` |
| Nested box / info | `rounded-xl` | `/10` | — | `p-4` |
| Sidebar nav item | `rounded-xl` | — | — | `px-4 py-3` |
| Card / FormSection / Stat / Dialog | `rounded-2xl` | `/15` | `shadow-sm` (dialog `shadow-lg`) | `p-6` (`p-5` compact) |
| Dashboard hero / Auth shell | `rounded-2xl` | `/15` | `shadow-md` / `shadow-lg` | `p-6 sm:p-7` |
| Dashboard metric & `AdminStatsGrid` | `rounded-2xl` (Card) | `/15` | `shadow-sm` | `p-5`, icon box `rounded-xl` |

---

## 7. Migration plan

**Trạng thái đã thực hiện (đã hoàn tất redesign theo tài liệu):**

| Hạng mục | Trạng thái |
|---|---|
| Chuẩn hóa `components/ui/*` theo bảng 4.11 (button, input, textarea, select, dropdown-menu, context-menu, menubar, command, popover, hover-card, checkbox, radio-group, switch, slider, label, form, dialog, alert-dialog, sheet, drawer, card, badge, alert, tabs, table, tooltip, calendar, skeleton, progress, sonner, avatar, breadcrumb, navigation-menu, scroll-area, separator, resizable, accordion) | ✅ Đã áp dụng |
| Xóa `fieldClassName` / `selectTriggerClassName` / `selectContentClassName` / `selectItemClassName` khỏi 22 file admin (kèm `tags/_components/utils.ts`) | ✅ Đã áp dụng |
| Bỏ override radius/border/bg/shadow/placeholder/focus trên `Input/Textarea/Select*/Dialog*/AlertDialog*/Button*` tại 46 file admin; giữ lại class layout (width, max-w, p-0, h-11, pl-10…) | ✅ Đã áp dụng |
| Chuẩn hóa `Tabs` (base-config, advertisements), `Command` (combobox), `PopoverContent`, `DropdownMenuContent`, overlay dialog, `InlineMessage` login | ✅ Đã áp dụng |
| P1: `admin-data-table` header `px-4 py-3.5`/cell `px-4 py-3`/empty `gray-500`; `admin-stats-grid` p-5 + icon box `h-10 w-10 rounded-xl bg-[#edf4ff]`; `admin-row-actions` semantic colors; `admin-table-pagination` bỏ override màu; `admin-delete-dialog` bỏ override title/desc/cancel; `form-section` p-6 + title ink; `admin-sidebar` `rounded-xl` item, logo card `rounded-2xl`, bỏ shadow tùy ý; `admin-header` nền trắng/95 + border `/10` + title `text-lg sm:text-xl font-semibold`; shell `bg-[#f6f9ff]`, backdrop `bg-slate-950/45`; `admin-auth-guard` skeleton card `rounded-2xl` | ✅ Đã áp dụng |
| P2: toàn bộ `rounded-[22/24/26/28/30/32px]` → bậc chuẩn (card 16px, nested/item 12px); `rounded-3xl` → `rounded-2xl` toàn bộ (kể cả dashboard hero + auth shell; không dùng 24px); dashboard/stats dùng chung `Card` primitive (`rounded-2xl`, `border /15`, `shadow-sm`), bỏ override `rounded-*` trên `<Card>`, metric card dashboard + `AdminStatsGrid` cùng cấu trúc `Card > CardContent p-5`; `rounded-md/sm` trong admin → `rounded-lg`/`rounded`; border chỉ còn `/10`, `/15`, `/30`; `text-slate-*` → `text-gray-*`; `text-gray-600` → `gray-500`, `text-gray-800/900` → `gray-700`/ink; `shadow-[...]` → `shadow-sm/md/lg`; bỏ `hover:-translate-y-*`; page root `space-y-6`; heading `text-3xl` → `text-xl font-semibold`; CardTitle bỏ override; semantic colors (success/warning/danger/info/neutral) thống nhất; `post-status.ts` + `page-config-table` badge map; `Alert` thêm variant `info/success/warning`; `admin-header` account trigger `rounded-full`; `admin/login` + `change-password` + dialog đổi mật khẩu gọn override | ✅ Đã áp dụng |
| Khai báo token `--admin-*` vào `globals.css` (mục 8) | ✅ Đã áp dụng (khối `:root` trong `src/app/globals.css`) |

**Kết quả kiểm tra sau redesign:**

```bash
grep -rnE "rounded-\[[0-9]+px\]|rounded-(sm|md)\b" src/app/admin src/components/admin src/components/layout/admin   # 0 kết quả
grep -rhoE "border-\[#063e8e\]/[0-9]+" src/app/admin src/components/admin src/components/layout/admin | sort | uniq -c
#   80 border-[#063e8e]/10   110 border-[#063e8e]/15   15 border-[#063e8e]/30
grep -rnE "text-slate-|text-black|shadow-\[" src/app/admin src/components/admin src/components/layout/admin        # 0 kết quả
grep -rnE "text-(2xl|3xl|4xl)" src/app/admin src/components/admin src/components/layout/admin                     # chỉ dashboard hero/metric value + auth shell (ngoại lệ đã định nghĩa)
npx tsc --noEmit -p .   # không còn lỗi trong src/ (chỉ còn cảnh báo stale .next/types)
```

### P0 — Token & primitive (làm trước, ảnh hưởng toàn bộ)

1. Khai báo token admin trong `src/app/globals.css` (mục 8) và map sang theme color/radius nếu muốn dùng utility token (`border-admin-line`, `text-admin-ink`…). Trong giai đoạn chuyển tiếp có thể giữ class `border-[#063e8e]/15` nhưng **chỉ 3 mức** `/10, /15, /30`.
2. Chuẩn hóa `components/ui`:
   - `button.tsx`: `rounded-lg`; height default `h-10`, `sm h-8`, `lg h-11`; focus ring 2; outline dùng border `/15`, hover `/10` bg.
   - `input.tsx`, `textarea.tsx`, `select.tsx`: `rounded-lg`; border `/15`; height `h-10`; placeholder gray-400; focus ring 2 `/30`.
   - `card.tsx`: `rounded-2xl border-[#063e8e]/15 shadow-sm`.
   - `dialog.tsx`, `alert-dialog.tsx`: `rounded-2xl` (bỏ `sm:rounded-3xl`), overlay `bg-slate-950/45`, shadow token lg.
   - `tabs.tsx`: list `rounded-xl bg-[#edf4ff]`, trigger `rounded-lg`.
   - `badge.tsx`: base `rounded-full font-medium`; bổ sung variant semantic.
3. Kiểm tra lại public pages sau khi sửa primitive (đặc biệt `Button`, `Card`, `Dialog`).

### P1 — Shared admin components

- `admin-table-layout.tsx`: frame `rounded-xl border-[#063e8e]/15`; search `h-10 rounded-lg`; giữ `ADMIN_TABLE_FRAME_CLASS` làm nguồn duy nhất.
- `admin-data-table.tsx`: header `py-3.5`, row border `/10`, zebra nhẹ, text gray.
- `admin-stats-grid.tsx`: card `rounded-2xl p-5 border-[#063e8e]/15`; icon box `h-10 w-10 rounded-xl`.
- `admin-row-actions.tsx`: giữ `h-8 w-8 rounded-lg`, đồng bộ màu với semantic table.
- `admin-table-pagination.tsx`: giữ `h-8 w-8 rounded-lg`, border-top `/10`, text gray.
- `admin-delete-dialog.tsx`: bỏ override `rounded-3xl`/`border`; dùng mặc định dialog `rounded-2xl`.
- `form-section.tsx`: `rounded-2xl border-[#063e8e]/15 p-6 shadow-sm`, title `text-base text-[#163b73]`.
- `admin-sidebar.tsx`, `admin-header.tsx`: đưa radius về bậc chuẩn (mục 4.7/4.8), bỏ `rounded-[28px]`, `rounded-[26px]`.
- `admin/layout.tsx`: nền nội dung `bg-[#f6f9ff]`.

### P2 — Dọn override ở từng page

Quy tắc thay thế hàng loạt:

| Hiện tại | Thay bằng |
|---|---|
| `rounded-[30px]`, `rounded-[28px]` (card) | `rounded-2xl` |
| `rounded-[24px]`, `rounded-[22px]`, `rounded-[26px]` (item/nested/icon) | `rounded-xl` (item/icon box) hoặc `rounded-2xl` (card) |
| `rounded-[32px]` (dialog media) | `rounded-2xl` |
| `rounded-3xl` trên dialog/card/hero/auth shell | `rounded-2xl` — không dùng 24px |
| `rounded-xl` trên input/textarea/select/button | `rounded-lg` (bỏ override, để primitive lo) |
| `rounded-md`, `rounded-sm` trong admin | `rounded-lg` (control) hoặc `rounded` (checkbox) |
| `border-[#063e8e]/8` | `border-[#063e8e]/10` |
| `border-[#063e8e]/20`, `/25` | `/15` (mặc định) hoặc `/30` (hover/active) |
| `border-red-100/200/300` | semantic danger border (`red-200`) |
| `border-emerald-*` / `border-green-*` | semantic success border (`emerald-200`) |
| `border-slate-200`, `border-gray-200` khai báo tay | `border-[#063e8e]/15` (trừ disabled/neutral) |
| `text-slate-*` | `text-gray-*` tương ứng |
| `text-black` | `text-gray-900` hoặc `text-[#163b73]` |
| `bg-[#063e8e]/90` (hover) | `hover:bg-[#052f6c]` |
| `shadow-[...]` tùy ý | `shadow-sm` / `shadow-md` / `shadow-lg` token |
| `space-y-3/4/5/8` ở page root | `space-y-6` |
| `p-4`/`p-5` card thường | `p-6` (`p-5` cho stat card) |
| `DialogContent className="rounded-3xl ..."` | bỏ radius override |
| Overlay `bg-black/80` (dialog) | `bg-slate-950/45` |

Thứ tự dọn trang đề xuất: `dashboard` → `base-config` → `media` → `roles/users` → `news` + `news/[id]` → `page-config`/`header-config` → `advertisements`/`partners`/`videos`/`members`/`tags` → `post-approval` → `login` → `so-do-to-chuc` (đang dùng nhiều class primitive lệch nhất).

### Kiểm tra sau migration

```bash
# Không còn radius tùy ý trong admin
grep -rnE "rounded-\[[0-9]+px\]" src/app/admin src/components/admin src/components/layout/admin

# Không còn rounded-md/sm trong admin (trừ rounded 4px cho checkbox)
grep -rnE "rounded-(sm|md)\b" src/app/admin src/components/admin src/components/layout/admin

# Border chỉ còn 3 mức opacity
grep -rnE "border-\[#063e8e\]/(8|20|25)\b" src/app/admin src/components/admin src/components/layout/admin

# Không trộn slate, không tự khai báo border neutral
grep -rnE "text-slate-" src/app/admin src/components/admin src/components/layout/admin
grep -rnE "border-(gray|slate)-(100|200|300)" src/app/admin src/components/admin src/components/layout/admin

# Không còn shadow tùy ý
grep -rnE "shadow-\[" src/app/admin src/components/admin src/components/layout/admin

# Không còn hex primary ngoài token/primitive (mục tiêu giảm dần, P0 có thể chưa về 0)
grep -roh "#063e8e" src/app/admin src/components/admin src/components/layout/admin | wc -l
```

---

## 8. Phụ lục — CSS tokens đề xuất (`src/app/globals.css`)

```css
:root {
  /* Admin palette — dựa trên thiết kế hiện tại */
  --admin-primary: #063e8e;
  --admin-primary-hover: #052f6c;
  --admin-primary-foreground: #ffffff;
  --admin-primary-soft: #edf4ff;
  --admin-primary-tint: #f8fbff;
  --admin-primary-line: #d5e1f7;
  --admin-ink: #163b73;
  --admin-canvas: #f6f9ff;
  --admin-surface: #ffffff;

  --admin-text: #374151;
  --admin-text-muted: #6b7280;
  --admin-text-placeholder: #9ca3af;
  --admin-text-disabled: #d1d5db;

  /* Border: 1px, 3 mức alpha của primary */
  --admin-border-subtle: rgba(6, 62, 142, 0.1);
  --admin-border: rgba(6, 62, 142, 0.15);
  --admin-border-hover: rgba(6, 62, 142, 0.3);
  --admin-border-focus: rgba(6, 62, 142, 0.3);

  /* Semantic border/bg/text */
  --admin-border-success: #a7f3d0;
  --admin-border-warning: #fde68a;
  --admin-border-danger: #fecaca;
  --admin-bg-success: #edf7ee;
  --admin-bg-warning: #fff4e5;
  --admin-bg-danger: #fef2f2;
  --admin-text-success: #16803d;
  --admin-text-warning: #c7760d;
  --admin-text-danger: #b91c1c;

  /* Radius scale */
  --admin-radius-xs: 4px;
  --admin-radius-sm: 8px;
  --admin-radius-md: 12px;
  --admin-radius-lg: 16px;

  /* Shadow scale */
  --admin-shadow-sm: 0 1px 2px rgba(6, 62, 142, 0.05);
  --admin-shadow-md: 0 8px 24px rgba(6, 62, 142, 0.08);
  --admin-shadow-lg: 0 20px 50px rgba(6, 62, 142, 0.14);
}

/* Map sang Tailwind theme (tuỳ chọn) */
@theme inline {
  --color-admin: var(--admin-primary);
  --color-admin-ink: var(--admin-ink);
  --color-admin-line: var(--admin-border);
  --color-admin-line-subtle: var(--admin-border-subtle);
  --color-admin-soft: var(--admin-primary-soft);
  --color-admin-tint: var(--admin-primary-tint);
  --radius-admin-control: var(--admin-radius-sm);
  --radius-admin-inner: var(--admin-radius-md);
  --radius-admin-surface: var(--admin-radius-lg);
  --shadow-admin-sm: var(--admin-shadow-sm);
  --shadow-admin-md: var(--admin-shadow-md);
  --shadow-admin-lg: var(--admin-shadow-lg);
}
```

> Tailwind v4 ánh xạ sẵn: `rounded` = 4px, `rounded-lg` = 8px, `rounded-xl` = 12px, `rounded-2xl` = 16px. Admin không dùng `rounded-3xl` (24px). Vì vậy tài liệu dùng class chuẩn của Tailwind; token CSS ở trên dùng cho màu/shadow (và cho phép đặt tên semantic trong code mới).
>
> **Lưu ý bắt buộc (`src/app/globals.css`):** khối `@theme inline` gốc của dự án từng khai báo `--radius-lg: hsl(var(--radius))` trong khi `--radius: 0.5rem` là độ dài → CSS `hsl(0.5rem)` không hợp lệ nên **mọi `rounded-lg` bị mất bo góc** (Button, Input, SelectTrigger, SelectItem, DropdownMenuItem, TabsTrigger…). Đã sửa thành `--radius-lg: var(--radius);` (và giữ `--radius-md: calc(var(--radius) - 2px)`, `--radius-sm: calc(var(--radius) - 4px)`). Không thêm lại `hsl()` cho token radius. Khi sửa `@theme inline`, kiểm tra lại: `rounded-lg` phải compile thành `border-radius: var(--radius)` (8px).

---

## 9. Definition of Done (checklist review UI admin)

- [ ] Không có `rounded-[...]`, `rounded-md`, `rounded-sm` trong code admin mới.
- [ ] Radius đúng vai trò: control 8 / inner 12 / card-dialog-hero-auth 16 / pill full. Không dùng `rounded-3xl` (24px), không override `rounded-*` trên `<Card>`/`<DialogContent>`.
- [ ] Dashboard và `AdminStatsGrid` cùng render card bằng `Card` primitive (cùng radius 16px, border `/15`, shadow-sm); metric card dashboard dùng chung cấu trúc với `AdminStatsGrid`.
- [ ] Border luôn 1px, màu chỉ thuộc `/10`, `/15`, `/30` hoặc semantic (danger/warning/success/neutral).
- [ ] Không trộn `slate` và `gray`; không `text-black`; heading dùng `#163b73` hoặc primary đúng vai trò.
- [ ] Không viết `shadow-[...]`; chỉ dùng `shadow-sm/md/lg` (hoặc token admin).
- [ ] Page root dùng `space-y-6`; card padding `p-6` (stat `p-5`); form field gap 16px.
- [ ] Dialog dùng `AdminDeleteDialog`/`DialogContent` không override radius, border, bg, shadow, padding; footer 2 nút theo chuẩn.
- [ ] Primitive shadcn dùng đúng chuẩn 4.11: không override radius/border/bg/text/placeholder/focus; `Button` dùng `variant`/`size`; `Input`/`SelectTrigger` chỉ thêm class layout; `DialogContent` chỉ truyền `max-w/max-h/overflow/p-0`; không tạo lại `fieldClassName`/`select*ClassName`.
- [ ] `Select`/`DropdownMenu`/`Popover`/`Command` cùng radius panel `rounded-xl`, item `rounded-lg`, shadow `shadow-md`, hover/focus `bg-[#edf4ff] text-[#063e8e]`.
- [ ] Bảng dùng `AdminTableLayout` + `AdminDataTable`; không tự style lại header/frame.
- [ ] Trạng thái có đủ hover + focus-visible ring 2px `/30` + disabled.
- [ ] Không thêm màu hex mới ngoài bảng màu/token ở mục 3.1.
