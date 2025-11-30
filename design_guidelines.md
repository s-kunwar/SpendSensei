# Expense Tracker App - Design Guidelines

## Design Approach

**Hybrid System Approach**: Material Design 3 foundation with UX patterns from Splitwise (transaction lists) and Mint (analytics dashboard). This utility-focused application prioritizes data clarity, quick expense logging, and actionable financial insights.

## Typography System

**Font Family**: Inter (Google Fonts)
- Headings: 600 weight
- Body: 400 weight
- Data/Numbers: 500 weight (tabular figures)

**Hierarchy**:
- Page titles: text-3xl
- Section headers: text-xl
- Card titles: text-lg
- Body text: text-base
- Captions/metadata: text-sm
- Data values: text-2xl (for dashboard stats)

## Layout & Spacing System

**Spacing Primitives**: Use Tailwind units of 3, 4, 6, 8, 12
- Component padding: p-4, p-6
- Section spacing: space-y-6, space-y-8
- Card spacing: p-4 (mobile), p-6 (desktop)
- Dashboard grid gaps: gap-4 (mobile), gap-6 (desktop)

**Responsive Grid**:
- Mobile: Single column stacks
- Desktop: 2-column analytics (grid-cols-2), 3-column stats (grid-cols-3)

## Core Components

### Navigation
**Top App Bar** (sticky position):
- Logo/app name (left)
- Quick add expense button (right, always visible)
- Bottom navigation on mobile: Dashboard, Transactions, Add, Analytics, Profile

### Dashboard (Landing View)
**Hero Stats Section**:
- Three prominent stat cards: This Month, Last Month, Average Daily
- Cards use elevated design (shadow-md) with generous padding (p-6)
- Large number display with text-3xl for amounts

**Analytics Grid** (2-column desktop, stack mobile):
- Category Breakdown (pie/donut chart)
- Monthly Trend (line graph)
- Recent Transactions preview (last 5)
- Top Spending Categories

### Quick Expense Entry

**WhatsApp-Style Input** (floating button → modal):
- Floating action button (FAB): bottom-right, rounded-full, shadow-lg
- Modal opens with large text input
- Example placeholder: "208 on pizza" or "₹50 for coffee"
- AI category suggestions appear below input
- Quick category buttons for one-tap selection
- Submit button spans full width at bottom

### Transaction List View

**List Items**:
- Each transaction: flex layout with icon (category), details (center), amount (right)
- Height: min-h-16 with py-3 padding
- Divider between items (border-b)
- Merchant name: text-base weight-500
- Category & date: text-sm (stacked below merchant)
- Amount: text-lg weight-600, right-aligned

**Filters Bar**:
- Horizontal scroll chips for categories
- Date range picker
- Search input with icon

### Receipt Scanner Interface

**Upload Zone**:
- Dashed border card, centered icon and text
- "Drop image or click to upload"
- Preview thumbnails in grid-cols-2 after upload
- Processing state with skeleton loaders

### Analytics/Charts Section

**Chart Cards**:
- Each chart in elevated card (shadow-sm, rounded-lg)
- Card header with title (text-lg) and period selector
- Chart area with proper aspect ratio (aspect-video for line charts, aspect-square for pie)
- Legend positioned below charts
- Use chart.js or similar library via CDN

### Expense Entry Form

**Manual Entry**:
- Amount input: Large, centered, text-4xl
- Category selector: Grid of icon buttons (grid-cols-4)
- Date picker: Default to today
- Notes field: Multiline textarea
- Receipt attachment: File upload with preview

## Component Library Structure

**Cards**: Base elevated design with rounded-lg, shadow-md, p-6
**Buttons**: 
- Primary: Solid, rounded-lg, px-6, py-3
- Secondary: Outlined, same sizing
- Icon buttons: rounded-full, p-3
**Inputs**: 
- Text fields: border, rounded-lg, px-4, py-3
- Focus state with ring treatment
**Chips/Tags**: Small rounded-full badges for categories

## Images

**No hero image** - This is a dashboard-focused application. Use illustrations/icons instead:
- Empty state illustrations (when no transactions)
- Category icons throughout
- Onboarding flow illustrations (optional)

## Data Visualization Guidelines

**Chart Styling**:
- Maintain consistent spacing between chart elements
- Grid lines subtle and minimal
- Data labels only when necessary
- Responsive sizing with proper mobile scaling

**Category Icons**: Use Heroicons via CDN
- Food: shopping-bag
- Transport: truck
- Entertainment: film
- Shopping: gift
- Bills: document-text

## Mobile-First Considerations

**Critical mobile flows**:
- FAB for quick expense entry always accessible
- Bottom navigation for primary actions
- Swipe gestures on transaction items (edit/delete)
- Thumb-friendly tap targets (min-h-12)

**Desktop enhancements**:
- Side navigation instead of bottom nav
- Multi-column dashboard layouts
- Hover states on interactive elements
- Keyboard shortcuts for power users

## Accessibility

- Proper heading hierarchy (h1 → h6)
- ARIA labels on icon-only buttons
- Form labels always visible
- Sufficient contrast ratios
- Focus indicators on all interactive elements
- Screen reader announcements for dynamic content updates