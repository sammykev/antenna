# Antenna Mobile UI Revamp — Orbix Studio Finance App Design

Based on: https://me.muz.li/orbix-studio/finance-app-ui-design-2

## Design Language

**Core Aesthetic:** Gradient backgrounds, glassmorphic cards, bold typography, neon gradient accents, generous rounded corners.

**Adaptive theming:** both dark and light modes that follow the device setting (`isSystemInDarkTheme()`). On Android 12+, Material You dynamic color is used for the matching mode (dark or light); below Android 12, the branded palettes below are used. The player screen stays black in both modes.

## Light Mode

- Background: soft white gradient `#FAFAFC` → `#EFF1F6`
- Surface: white cards with subtle gray borders
- Glass: `rgba(0,0,0,0.08)` background, `rgba(0,0,0,0.12)` border
- Accents: same violet `#7C3AED` / cyan `#06B6D4` (violet as primary for contrast on white)
- Text: `#0F172A` primary, `#64748B` secondary

### Color System

**Background Layers:**
- Primary: Deep navy gradient `#0F0F23` → `#1E1B4B`
- Surface: Translucent dark glass `rgba(22, 24, 30, 0.85)` with 15px backdrop blur
- Card: Frosted glass `rgba(255, 255, 255, 0.08)` with subtle border `rgba(255, 255, 255, 0.12)`

**Accent Gradients:**
- Primary CTA: Electric violet → cyan `#7C3AED` → `#06B6D4`
- Secondary: Neon purple → pink `#A855F7` → `#EC4899`
- Success/Play: Emerald green `#10B981`
- Live indicator: Vivid red `#EF4444` with glow

**Text:**
- Primary: Pure white `#FFFFFF`
- Secondary: Light gray `#94A3B8` (60% opacity white)
- Accent: Cyan `#06B6D4` for interactive elements

### Typography

- **Display (greetings):** 38sp, bold, tight tracking `-0.5sp`
- **Headline (titles):** 24sp, semibold
- **Body:** 16sp, regular
- **Labels/badges:** 12sp, bold, uppercase

### Components

#### 1. Hero Cards (Continue Watching / Featured)
- Height: 400dp
- Corner radius: 28dp
- Background: Artwork with vertical gradient fade (transparent → `#0F0F23`)
- Overlay: Glassmorphic panel at bottom with blur effect
- CTA button: Gradient background (violet → cyan), rounded 16dp, with glow shadow

#### 2. Shelf Cards (Movies/Channels)
- Width: 140dp (movies), 200dp (channels)
- Corner radius: 16dp
- Border: 1dp `rgba(255, 255, 255, 0.12)`
- Hover/press: Subtle scale to 1.04 + brightness boost
- Progress bars: Neon gradient (violet → cyan), 4dp height

#### 3. Bottom Navigation
- Glassmorphic bar with 20px blur
- Active tab: Gradient underline (violet → cyan)
- Icons: Filled when active, outline when inactive

#### 4. Playlist Chips/Buttons
- Pill shape (radius: 20dp)
- Gradient background when selected
- Subtle border when unselected

### Effects

**Glassmorphism:**
- Backdrop blur: 12-20px
- Background: `rgba(255, 255, 255, 0.08-0.15)`
- Border: 1dp `rgba(255, 255, 255, 0.2)`
- Optional: Subtle light reflection gradient at top edge

**Gradients:**
- Use linear gradients for CTAs and progress indicators
- Radial gradients for glow effects behind important elements

**Animations:**
- Card press: Scale to 0.96 over 120ms
- Hero fade-in: 300ms ease-out
- Gradient shimmer on CTAs: 2s loop

### Accessibility

- Contrast ratio: 4.5:1 minimum for text
- Touch targets: 44×44dp minimum
- Focus states: Visible 2dp border in accent color
- Reduced motion: Respect `prefers-reduced-motion` system setting

### Anti-Patterns to Avoid

- ❌ Flat solid backgrounds (use gradients)
- ❌ Sharp corners (use 16-28dp radius)
- ❌ Low contrast text on dark backgrounds
- ❌ Emoji as icons (use SVG/Material icons)
- ❌ Instant state changes (add 120-200ms transitions)

## Implementation Files

**New files:**
- `Gradient.kt` — Reusable gradient modifiers
- `GlassCard.kt` — Glassmorphic card component
- `NeonButton.kt` — Gradient CTA button

**Modified files:**
- `Theme.kt` — Add gradient color schemes
- `Design.kt` — Update card shapes and effects
- `HomeScreen.kt` — Apply glassmorphic hero and shelves
- `Common.kt` — Bottom nav with gradient indicators

## Checklist

- [ ] Dark gradient background system
- [ ] Glassmorphic card components
- [ ] Neon gradient CTA buttons
- [ ] Bold, high-contrast typography
- [ ] Smooth press animations (120ms)
- [ ] Accessibility contrast verified
- [ ] Touch targets ≥44dp
- [ ] Progress bars with gradient fills