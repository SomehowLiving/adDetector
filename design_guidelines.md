# Ad-Detector Browser Extension - Design Guidelines

## Design Approach

**Selected Approach:** Design System (Material Design) with YouTube Compatibility
**Justification:** Utility-focused tool requiring clear information display, non-intrusive overlay on YouTube's interface, and standard interaction patterns for quick sponsor detection and skipping.

## Core Design Principles

1. **Minimal Interference:** Overlay integrates seamlessly with YouTube's native UI
2. **Instant Recognition:** Clear visual indicators when sponsors are detected
3. **One-Click Action:** Skip functionality is immediate and obvious
4. **Contextual Information:** Show relevant sponsor data without overwhelming

---

## Typography

**Font Stack:** System fonts matching YouTube's interface
- Primary: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif
- Sizes: text-xs (timestamps), text-sm (labels), text-base (sponsor names), text-lg (CTAs)
- Weights: font-normal (body), font-medium (labels), font-semibold (CTAs)

---

## Layout System

**Spacing Units:** Tailwind units of 1, 2, 3, 4, 6, 8
- Compact spacing for overlay elements (p-2, p-3)
- Comfortable touch targets (h-8, h-10 for buttons)
- Consistent gaps (gap-2, gap-3 for grouped elements)

---

## Component Library

### 1. Detection Badge
- Small pill indicator in top-right of video player
- Displays sponsor count (e.g., "2 sponsors detected")
- Pulsing animation on initial detection (subtle, 1 second)
- Click to expand details panel

### 2. Timeline Markers
- Yellow/amber highlight bars on YouTube's progress bar
- Positioned at sponsor segment timestamps
- Slight elevation shadow to stand above native timeline
- Tooltip on hover showing sponsor name and duration

### 3. Skip CTA Button
- Floating button appears when sponsor segment plays
- Position: Bottom-right of video player (above YouTube controls)
- Size: Compact but prominent (h-10, px-4)
- Text: "Skip to [timestamp]" with sponsor name
- Backdrop blur effect for readability over video content
- Dismiss with X icon or auto-hide after 3 seconds

### 4. Details Panel (Collapsible)
- Slides from top-right corner below detection badge
- Semi-transparent background with backdrop blur
- Lists all detected sponsors with:
  - Sponsor name (font-semibold)
  - Time range (text-sm)
  - "Jump to" mini button per segment
- Max width: 320px
- Scrollable if multiple sponsors

### 5. Settings Icon
- Gear icon in detection badge
- Opens preferences overlay (extension behavior, auto-skip, sensitivity)

---

## Visual Treatment

**Elevation & Depth:**
- Panel shadows: shadow-lg for floating elements
- Button shadows: shadow-md for CTAs
- Subtle borders on panels for definition

**Transparency:**
- Panel backgrounds: bg-black/80 or bg-white/90 (matches YouTube theme)
- Backdrop blur: backdrop-blur-md for all floating elements

**Contrast:**
- High contrast text on semi-transparent backgrounds
- Yellow/amber for sponsor indicators (stands out, aligns with "caution")
- Green for skip button (positive action)

---

## Interaction States

**Buttons:**
- Default: solid background, medium shadow
- Hover: slight scale (scale-105), increased shadow
- Active: scale back (scale-95)
- All transitions: transition-all duration-200

**Panels:**
- Expand/collapse: smooth slide animation (300ms)
- Fade in on detection: opacity transition (200ms)

**Timeline Markers:**
- Hover: brighten + tooltip
- No click action (informational only)

---

## Accessibility

- Keyboard navigation: Tab through skip buttons and panel controls
- Screen reader announcements: "Sponsor detected at [time]"
- Focus indicators: 2px outline on interactive elements
- Sufficient color contrast ratios (WCAG AA minimum)

---

## YouTube Theme Adaptation

**Light Mode:**
- Panel background: bg-white/90
- Text: text-gray-900
- Borders: border-gray-300

**Dark Mode:**
- Panel background: bg-black/80
- Text: text-white
- Borders: border-gray-700

Auto-detect YouTube's current theme and match accordingly.

---

## Animation Guidelines

**Use Sparingly:**
- Initial detection: Single pulse animation on badge
- Panel transitions: Slide and fade only
- Skip button: Gentle fade-in when segment starts
- No continuous animations or distracting motion