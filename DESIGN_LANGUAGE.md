# DESIGN LANGUAGE — "CẮM ĐŨA" (STREET-FOOD ZINE / LIGHT NEO-BRUTALISM)

## 1. Visual Identity & Genre
- **Core Genre:** LOUD (Social, User-Content-First, Expressive Street-Food Zine).
- **Vibe:** Like a Saigon street-food magazine collided with Locket and Pokémon GO. Warm, loud, appetizing, playful, tactile — NEVER corporate, NEVER generic dark-purple SaaS, NEVER sterile minimal.
- **Golden Rule:** Strict structural grid underneath; loud, playful stickers, stamps, and candid food photography on top.

## 2. Mobile-Only Shell (CRITICAL)
- Strictly designed as a mobile native-feeling web app.
- Desktop view MUST center a locked phone viewport: `max-w-[430px] w-full h-[100dvh] mx-auto relative overflow-hidden`.
- Outside the 430px frame on desktop: matte dark charcoal desk background (`#161513`) with a tiny non-intrusive status label outside the frame ("CẮM ĐŨA · Mobile Prototype · Mở trên điện thoại để chạm sướng nhất").
- Mobile view: fills `100vw` and `100dvh` edge-to-edge, respects safe-area insets.
- All vertical scrolling happens inside the main content viewport; bottom navigation bar stays pinned at thumb reach.

## 3. Color System (NO PURPLE / NO GENERIC INDIGO / NO SOFT GRADIENTS)
- **Canvas Background (Warm Cream Paper):** `#F7F1E5` (add subtle paper grain texture via CSS radial/SVG noise at 3% opacity).
- **Card Surface (Clean Off-White):** `#FFFDF8`
- **Primary Ink (Hard Borders & Primary Text):** `#141414`
- **Muted Ink (Metadata / Secondary Labels):** `#57534E`
- **Brand Primary (Ớt Sa Tế / Chili Red-Orange — User's Squad Color):** `#FF451C`
- **Brand Secondary (Chanh Tắc / Electric Lime — XP, Match, Rival Squad A):** `#C8F526`
- **Brand Accent (Nghệ Tươi / Street Mustard — Badges, Stars, Coins):** `#FFD426`
- **Rival Squad B (Xanh Nhựa Ghế Vỉa Hè / Plastic Stool Blue):** `#2563EB`
- **Danger / Reject (Swipe Left):** `#FF2E54`

## 4. Neo-Brutalist Tactile Geometry
- **Borders:** Always crisp `2px solid #141414` on cards, buttons, pills, inputs, and badges. Never use blurry gray borders.
- **Hard Offset Shadows:**
  - Cards: `shadow-[4px_4px_0px_#141414]`
  - Primary Buttons / Floating FAB: `shadow-[3px_3px_0px_#141414]`
  - Stickers / Stamps: `shadow-[2px_2px_0px_#141414]`
- **Physical Press Micro-Interaction:** Every clickable Neo-brutalist button MUST physically depress on tap:
  `transition-transform duration-75 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none`
- **Border Radii:** Chunky, friendly curves — Cards `rounded-[24px]`, Photos `rounded-[18px]`, Buttons `rounded-[16px]`, Pills/Stickers `rounded-full` or tilted tape strips (`-rotate-2`, `rotate-1`).

## 5. Typography (FULL VIETNAMESE DIACRITICS REQUIRED)
Load from Google Fonts with Vietnamese support:
- **Display / Headlines / Dish Names / XP Numbers:** `'Bricolage Grotesque', sans-serif` (weights 700, 800, tight tracking `-0.03em`).
- **Body / UI Labels / Reviews:** `'Be Vietnam Pro', sans-serif` (weights 500, 600, 700).
- **Prices / Distances / Coordinates / Counters:** `'JetBrains Mono', monospace` (weight 700).

## 6. Copywriting Voice (Gen Z Saigon Friend)
- ALL visible UI text MUST be natural, witty Vietnamese Gen Z tone.
- BANNED: "Chào mừng bạn trở lại", "Hãy đánh giá ngay", "Không có dữ liệu", "Thành công".
- REQUIRED:
  - Header greeting: "11:55 rồi · Bụng réo chưa?"
  - Capture CTA: "Cắm đũa liền"
  - Territory flip: "LẬT KÈO THÀNH CÔNG!" / "QUÁN NÀY GIỜ CỦA HỘI MÌNH"
  - Swipe left / right: "NÉ NHẸ" / "CHỐT ĐƠN!"
  - Empty / rival taunt: "Team Thủ Đức đang gáy ở quán này — qua cướp cờ liền!"

## 7. Tactile Juice & Procedural Sound Engine
- Use `framer-motion` spring physics (`stiffness: 420, damping: 24`) for all modals, bottom sheets, card swipes, and XP bars.
- Build a zero-dependency **Web Audio API sound synthesizer** (`src/utils/sfx.ts`) so the prototype has crisp audio feedback without external mp3 files (with a mute toggle in top bar, unmuted on first user gesture):
  - `playPop()`: bubble pop on emoji reaction spam (pitch rises slightly on rapid taps!).
  - `playShutter()`: crisp mechanical camera shutter click.
  - `playStampSlam()`: low thud + crisp slap when rubber stamp hits the photo.
  - `playXpTick()`: arcade coin/XP fill ticks.
  - `playMatchFanfare()`: bright 3-note celebratory chord on "TRÙNG KÈO!" and Level Up.

## 8. Anti-AI-Slop Upgrade Rules (Cross-Referenced with `ui-ux-pro-max`)
*Skill source: local workspace-only `./ui-ux-pro-max-skill` (isolated to this project folder — never installed globally).*

1. **Tactile Sticker Hit Targets (44–48px+ Ergonomics × Physical Press Depth)**
   - Every interactive button, tab item, emoji pill, and swipe action MUST enforce `min-h-[44px] min-w-[44px]` with at least `8px` (`gap-2`) separation between adjacent controls.
   - Replace hover-only cues with hard offset shadows + mechanical press travel: `active:translate-x-[3px] active:translate-y-[3px] active:shadow-none`.
2. **Asymmetrical Zine Sticker Geometry**
   - Layer stickers, squad badges, price tags, and "CHÍNH CHỦ" stamps with intentional rotation (`-2deg` to `+3deg`) and solid `2px solid #141414` borders.
   - Keep `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]` crisp and unclipped inside the `430px` shell.
3. **Receipt / Ticket Serrated Edges & Stamp Typography Hierarchy**
   - Use CSS serrated/perforated ticket edges (`radial-gradient` scallops or dashed tear lines) for bills, order slips, check-in receipts, and "TRÙNG KÈO!" match cards.
   - Pair tight `'Bricolage Grotesque'` stamp headlines with readable `14px–16px` `'Be Vietnam Pro'` body copy (`leading-[1.5]`) and `'JetBrains Mono'` prices/distances/XP counters.
4. **High-Contrast Street-Ink Tokens (WCAG ≥ 4.5:1)**
   - Strictly forbid sterile `#FFFFFF` backgrounds, purple/indigo accents, glassmorphism blur cards, soft fuzzy drop shadows, generic Bento dashboards, and stock corporate icons.
   - Use semantic CSS variables (`--canvas`, `--surface`, `--ink`, `--muted-ink`, `--brand-primary`, `--brand-lime`, `--brand-mustard`, `--squad-blue`, `--danger`) and verify every text/badge pair hits ≥ 4.5:1 contrast.
5. **Physical-Object Empty, Loading & Error States**
   - **Loading:** Thermal-receipt printing skeleton + `"CHỜ XÍU..."` stamp with reserved height (`CLS < 0.1`).
   - **Empty / Unclaimed:** Dashed-ink passport slot (`"Quán Hoang (Chưa ai cắm cờ!)"`) with a single chunky CTA sticker.
   - **Error:** Tilted `#FF2E54` rubber-stamp inline alert (`"HẾT MÓN / THỬ LẠI"`) placed right beside the failed action with a clear retry button.