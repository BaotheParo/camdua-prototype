# PRODUCT SPEC — "CẮM ĐŨA" (PROTOTYPE GOLDEN PATH)

## 1. Core Concept
"Locket cho chuyện ăn uống, chơi như PicTrée/Pokémon GO."
Dish-first discovery (see the real dish first, spot + distance + squad control attached) combined with live check-in territory capture, individual XP grinding, and Tinder-style group swipe-to-decide ("Chốt Kèo").

## 2. User & Squad Context (Seeded Demo Persona)
- **Current User:** `Bạn (Khang)` — Level `12` (`840 / 1000 XP` — intentionally close to Level 13 so ONE live capture triggers an explosive Level Up during the demo!).
- **Current Title:** `Thổ Địa Hẻm Q3`
- **Streak:** `7 ngày liên tiếp 🔥`
- **User's Squad:** `Hội Bụng Đói Q3` (Color: `#FF451C`, Flag icon: `🌶️`, Members: `Bạn`, `Minh Béo`, `Linh Matcha`, `Vy Chốt Đơn`).
- **Rival Squads:**
  - `Team Săn Sale Thủ Đức` (Color: `#C8F526`, Flag: `⚡`)
  - `Gánh Xiếc Q10` (Color: `#2563EB`, Flag: `🎪`)

## 3. Real Ho Chi Minh City Spots & Dish Dataset (8 Seeded Spots)
Every spot has real Saigon flavor, dish-first title, honest 1-line Gen Z review, price, distance, open status, coordinates on the stylized Saigon map (Q1, Q3, Q4, Q10, Phú Nhuận), current owning squad, and check-in count:
1. **Bún Bò Giò Gân Full Topping** — *Bún Bò Huế Đông Ba* (Nguyễn Du, Q1) · `65k` · `650m` · Đang mở · Chủ quán: `Team Săn Sale Thủ Đức` (Target to steal in demo!) · Review: "Nước dùng đậm mắm ruốc, cục giò to bằng nắm tay, đi trễ sau 12h30 là hết chả cua."
2. **Sườn Bì Chả Khổng Lồ** — *Cơm Tấm Ba Ghiền* (Đặng Văn Ngữ, Phú Nhuận) · `85k` · `1.8km` · Đang mở · Chủ quán: `Hội Bụng Đói Q3` · Review: "Miếng sườn che kín cái đĩa, ăn xong chiều ngủ gục khỏi bàn."
3. **Ốc Hương Rang Muối Ớt** — *Ốc Oanh* (Vĩnh Khánh, Q4) · `95k` · `2.4km` · Mở 16h–23h · Chủ quán: `Gánh Xiếc Q10` · Review: "Muối ớt cay xé lưỡi nhưng chấm bánh mì dính cực, tối nay kéo hội ra lật kèo."
4. **Bánh Tráng Trộn Bò Khô Trứng Cút** — *Bánh Tráng Chú Viên* (Nguyễn Thượng Hiền, Q3) · `30k` · `400m` · Đang mở · Chủ quán: `Hội Bụng Đói Q3` · Review: "Đứng xếp hàng 10 phút hơi nóng nhưng bò khô với hành phi thơm nức mũi."
5. **Hủ Tiếu Mực Tươi Giòn** — *Hủ Tiếu Mực Ông Già Cali* (Tôn Thất Tùng, Q1) · `60k` · `900m` · Đang mở · Chủ quán: `Team Săn Sale Thủ Đức` · Review: "Mực tươi nhai sần sật, nước lèo thanh không bị gắt bột ngọt."
6. **Mì Trộn Trứng Lòng Đào Xá Xíu** — *Mì Trộn Cô Giang* (Cô Giang, Q1) · `48k` · `1.1km` · Đang mở · Chủ quán: `Hội Bụng Đói Q3` · Review: "Trứng lòng đào béo ngậy, xá xíu mềm, 48k no căng bụng sinh viên."
7. **Chè Mâm 16 Chén** — *Chè Mâm Khánh Vy* (Sư Vạn Hạnh, Q10) · `120k (nhóm 4)` · `1.9km` · Mở 15h–22h · Chủ quán: `Gánh Xiếc Q10` · Review: "Đi 4 đứa gọi 1 mâm chia ra có 30k/người, thử hết từ chè bà ba tới xôi chè."
8. **Trà Sữa Ô Long Nướng Trân Châu** — *Quán Trà Hẻm 284* (Lê Văn Sỹ, Q3) · `38k` · `350m` · Đang mở · Chủ quán: `Quán Hoang (Chưa ai cắm cờ!)` · Review: "Trà đậm vị không bị ngọt gắt, chụp 1 tấm là làm chủ quán ngay."

## 4. Navigation Architecture (4 Destinations + Center Capture FAB)
Bottom Tab Bar (pinned, Neo-brutalist thick top border):
- Tab 1: **Món Hot** (Feed món chụp thật + switch nhanh sang **Bản Đồ Lãnh Thổ**)
- Tab 2: **Chốt Kèo** (Phòng quẹt Tinder chọn quán cùng hội bạn)
- Center Floating Oversized Button: **📸 CẮM ĐŨA** (Mở Camera check-in chiếm quán)
- Tab 3: **Chiến Trường** (Bản đồ Sài Gòn phân vùng lãnh thổ + Bảng xếp hạng Hội & Trùm Quán)
- Tab 4: **Hồ Sơ** (Thẻ hộ chiếu ăn uống, XP, Cấp bậc, Danh hiệu, Sticker đã mở khóa)

## 5. Interactive State Persistence
- All new check-ins, captured territories, XP gains, Level Ups, reaction counts, and swipe matches MUST immediately update global React state (and persist in `localStorage` with a discrete "Reset Demo" button inside the Profile screen so the presenter can replay the demo cleanly for different teammates).