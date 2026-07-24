# FEMS Landing Page - Section Breakdown

## 📱 Navigation Bar
**Location**: Top of page, sticky
**Components**:
- Logo with gradient background
- Navigation links: Features, Benefits, Pricing
- Sign In button
- Get Started button (primary CTA)

**Animations**:
- Fades in on load (0.3s)
- Logo scales on hover
- Links scale on hover
- Buttons have hover/tap effects

---

## 🎯 Hero Section

### Visual Elements
- **Background**: Gradient (white → blue-50 → cyan-50)
- **Layout**: 2-column (text left, image right)
- **Height**: Full viewport on desktop, scrollable on mobile

### Left Column - Content
```
Badge:      "Introducing FEMS"
Headline:   "Manage Your Facility Equipment Effortlessly"
            - Segment 1: "Manage Your"
            - Segment 2: "Facility Equipment" (gradient text)
            - Segment 3: "Effortlessly"
Description: Value proposition text
Buttons:    "Start Free Trial" (primary)
            "Watch Demo" (secondary)
Stats:      "99.9% Uptime" | "24/7 Support" | "500+ Users"
```

### Right Column - Image
```
Image:      fems-hero.png
Animation:  Floats up-and-down (4s loop)
Background: Gradient blur shadow
```

### Animations
- Badge fades in (0.2s)
- Headline segments reveal with stagger (0.2s, 0.4s, 0.6s)
- Description fades in (0.4s)
- Buttons fade in and scale (0.6s)
- Stats cascade in (0.8s-1.0s)
- Image slides in from right with stagger

---

## ⭐ Features Section

### Section Header
```
Headline:   "Powerful Features for Complete Control"
Description: Supporting text about integrated platform
```

### 6 Feature Cards (3x2 Grid, responsive)

#### Card 1: Equipment Management
- **Icon**: Wrench
- **Color**: Blue (from-blue-500 to-cyan-500)
- **Background**: bg-blue-100
- **Title**: Equipment Management
- **Description**: Track and manage all facility equipment...

#### Card 2: Preventive Maintenance
- **Icon**: Clock
- **Color**: Yellow (from-yellow-500 to-amber-500)
- **Background**: bg-yellow-100
- **Title**: Preventive Maintenance
- **Description**: Schedule and track maintenance tasks...

#### Card 3: Repair Management
- **Icon**: AlertCircle
- **Color**: Red (from-red-500 to-pink-500)
- **Background**: bg-red-100
- **Title**: Repair Management
- **Description**: Efficiently handle equipment repairs...

#### Card 4: Calibration Tracking
- **Icon**: CheckCircle
- **Color**: Purple (from-purple-500 to-pink-500)
- **Background**: bg-purple-100
- **Title**: Calibration Tracking
- **Description**: Ensure equipment accuracy...

#### Card 5: Analytics & Reports
- **Icon**: BarChart3
- **Color**: Green (from-green-500 to-emerald-500)
- **Background**: bg-green-100
- **Title**: Analytics & Reports
- **Description**: Gain insights with comprehensive dashboards...

#### Card 6: Compliance & Security
- **Icon**: Shield
- **Color**: Orange (from-orange-500 to-red-500)
- **Background**: bg-orange-100
- **Title**: Compliance & Security
- **Description**: Meet regulatory requirements...

### Card Animations
```
Entrance:       0.4s fade + slide up (staggered)
Hover Effect:   Lifts 8px (y: -8)
Icon Hover:     Rotates 12° + scales 1.1x
Shadow:         Increases from 0 to md
Background:     Gradient overlay appears (opacity 0→5%)
```

### Section Animation
- Container: Stagger children (0.1s)
- Trigger: When section comes into view (whileInView)

---

## 💡 Benefits Section

### Layout
- 2-column layout
- Left: Large image with animation
- Right: Content and benefits list

### Left Column - Image
```
Image:      fems-maintenance.png
Animation:  Floats down-and-up (4s loop, opposite of hero)
Background: Gradient blur shadow
```

### Right Column - Content
```
Badge:      (optional branding)
Headline:   "Why Choose FEMS?"
Description: "Designed specifically for healthcare facilities..."

Benefits:   3 items with icons
  - Icon: Zap | Text: "Reduce downtime by 40%"
  - Icon: Users | Text: "Streamline team collaboration"
  - Icon: Star | Text: "Improve equipment reliability"

CTA Button: "Learn More" (primary)
```

### Benefit Item Animation
- Fade up on scroll
- Slide right 8px on hover
- Icon rotates 360° on hover (0.5s)

### Section Animation
- Stagger enter when scrolled into view
- Image has continuous float animation

---

## 📢 Call-to-Action Section

### Design
- **Background**: Full-width gradient (blue-600 → cyan-600)
- **Overlay**: Decorative blur shapes (white, 10% opacity)
- **Layout**: Center-aligned
- **Text Color**: White

### Content
```
Headline:   "Ready to Transform Your Equipment Management?"
Description: "Join hundreds of healthcare facilities using FEMS..."

Buttons:    "Start Free Trial Today" (white/primary)
            "Schedule Demo" (outline/secondary)
```

### Animations
- All content fades up with stagger on scroll
- Buttons have hover/tap effects
- Background shapes are static (blur only)

---

## 🔗 Footer

### Layout
- 4-column grid (responsive)
- Dark background (bg-gray-900)
- Text: gray-300

### Columns
```
Product:     Features, Pricing, Security
Company:     About, Blog, Careers
Resources:   Documentation, Support, Contact
Legal:       Privacy, Terms, Compliance
```

### Bottom Section
```
Copyright:   "© 2026 FEMS. All rights reserved."
Social:      Twitter, LinkedIn, GitHub
```

### Animations
- Column items fade up with stagger
- Links scale on hover (whileHover)
- Links slide right 4px on hover
- Social icons scale 1.2x on hover

---

## 🎨 Color Palette

### Primary
- **Blue**: #2563EB (from-blue-600)
- **Cyan**: #06B6D4 (to-cyan-600)

### Feature Gradients
| Feature | Gradient | Hex Values |
|---------|----------|-----------|
| Equipment | Blue→Cyan | #3B82F6→#06B6D4 |
| Maintenance | Yellow→Amber | #FBBF24→#F59E0B |
| Repair | Red→Pink | #EF4444→#EC4899 |
| Calibration | Purple→Pink | #A855F7→#EC4899 |
| Analytics | Green→Emerald | #22C55E→#10B981 |
| Compliance | Orange→Red | #F97316→#EF4444 |

### Backgrounds
- Light: #F8F9FA (gray-50)
- Very Light Blue: #EFF6FF (blue-50)
- Very Light Cyan: #CFFAFE (cyan-50)

---

## 📊 Animation Timeline

### Page Load
```
0.0s:  Navigation fades in
0.2s:  Badge appears
0.2-0.6s: Headline segments reveal
0.4s:  Description fades in
0.6s:  Buttons appear
0.8-1.0s: Stats cascade in
0.6s:  Hero image slides in
```

### Features Section (on scroll into view)
```
0.0s:  Header fades in
0.1s:  Feature cards begin staggered entrance
0.5s:  All cards visible
```

### Benefits Section (on scroll into view)
```
0.0s:  Image slides in from left
0.2s:  Headline fades in
0.3s:  Benefits list fades up
```

### CTA Section (on scroll into view)
```
0.0s:  Headline fades up
0.2s:  Description fades up
0.3s:  Buttons fade up
```

### Footer (on scroll into view)
```
0.0s:  Columns begin staggered fade-in
0.4s:  All footer content visible
```

---

## 🔄 Continuous Animations

### Hero Image
```
Property:   transform.y
Values:     [0, -20, 0]
Duration:   4s
Repeat:     Infinite
Easing:     ease-in-out
```

### Benefits Image
```
Property:   transform.y
Values:     [0, 20, 0]    (opposite direction)
Duration:   4s
Repeat:     Infinite
Easing:     ease-in-out
```

---

## 📱 Responsive Breakpoints

### Mobile (< 768px)
- Single column layouts
- Stacked buttons (full width)
- Smaller text sizes
- Reduced padding/spacing
- Hidden desktop navigation

### Tablet (768px - 1024px)
- 2-column grids for features
- Medium images
- Balanced spacing
- Navigation still visible

### Desktop (> 1024px)
- 3-column grids for features
- Large hero images
- Full animations visible
- Side-by-side layouts

---

## 🎯 Call-to-Action Buttons

### Primary CTA
```
Text:       "Start Free Trial Today"
Style:      Gradient (blue-600 to cyan-600)
Color:      White text
Icon:       ArrowRight
Hover:      Scale 1.05 + shadow increase
Tap:        Scale 0.95
Action:     Links to /sign-up
```

### Secondary CTA
```
Text:       "Watch Demo" / "Schedule Demo"
Style:      Outline
Color:      Text varies by context
Hover:      Scale 1.05
Tap:        Scale 0.95
Action:     Could open modal or link
```

---

## 📍 Section IDs (for nav links)

```html
<section id="features">    <!-- Features Section -->
<section id="benefits">    <!-- Benefits Section -->
<section id="pricing">     <!-- Pricing Section (future) -->
```

Navigation links use these IDs for smooth scrolling:
```
href="#features"
href="#benefits"
href="#pricing"
```

---

## 🚀 Performance

### Image Optimization
- Using Next.js `<Image>` component
- Lazy loading by default
- Responsive sizing
- WebP format support

### Animation Performance
- GPU-accelerated (transform + opacity only)
- 60 FPS target
- Framer Motion optimizations
- No expensive properties (width, height)

### Asset Loading
- Hero image: ~150KB
- Feature images: ~120KB each
- Framer Motion: ~15KB (already bundled)

---

## ✅ Accessibility

### Semantic HTML
- Proper heading hierarchy (h1, h2, h3)
- Alt text on all images
- Descriptive button text
- Semantic nav/footer elements

### ARIA
- Implicit roles on buttons/links
- Proper heading levels
- Skip navigation (could add)

### Motion
- Respects `prefers-reduced-motion`
- No flashing animations
- No auto-playing videos

---

## 📋 Customization Checklist

- [ ] Update headline text
- [ ] Change feature descriptions
- [ ] Modify benefit statements
- [ ] Update CTA copy
- [ ] Replace images
- [ ] Change colors/gradients
- [ ] Update social media links
- [ ] Add analytics tracking
- [ ] Implement demo modal
- [ ] Add contact form
- [ ] Test on mobile
- [ ] Verify all links work
- [ ] Check animations smooth
- [ ] Proofread all text

---

**Status**: ✅ Production Ready | **Format**: Markdown | **Version**: 1.0
