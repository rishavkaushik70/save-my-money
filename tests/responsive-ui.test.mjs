import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();

function readSource(relativeFilePath) {
  const fullPath = path.join(rootDir, relativeFilePath);
  return fs.readFileSync(fullPath, "utf-8");
}

test("Dashboard layout: Prevents unintentional horizontal scrollbars", () => {
  const layoutSource = readSource("src/app/(dashboard)/layout.tsx");

  assert.ok(
    layoutSource.includes("overflow-x-clip"),
    "Dashboard layout shell must specify overflow-x-clip to prevent horizontal scrollbars on mobile viewports",
  );
  assert.ok(
    layoutSource.includes('className="min-w-0 flex-1 overflow-x-clip"'),
    "Main dashboard content container must include overflow-x-clip",
  );
});

test("DashboardContent: Responsive mobile-first padding and spacing", () => {
  const contentSource = readSource("src/components/dashboard/DashboardContent.tsx");

  assert.ok(
    contentSource.includes("px-3.5") && contentSource.includes("sm:px-6"),
    "DashboardContent must use comfortable mobile gutters (px-3.5) scaling up on sm+ breakpoints",
  );
  assert.ok(
    contentSource.includes("space-y-4") && contentSource.includes("sm:space-y-5"),
    "DashboardContent must use responsive vertical card spacing",
  );
});

test("HeaderClient: Mobile menu drawer, touch targets, and notification constraints", () => {
  const headerSource = readSource("src/components/layout/Header/HeaderClient.tsx");

  // Mobile menu button touch target
  assert.ok(
    headerSource.includes("size-10 shrink-0 rounded-xl"),
    "Hamburger menu button should have a comfortable touch target (size-10)",
  );

  // Notifications popover viewport boundary
  assert.ok(
    headerSource.includes("max-w-[calc(100vw-1.5rem)]"),
    "Notification popover must constrain max width to prevent clipping on 320px screens",
  );

  // Mobile drawer width
  assert.ok(
    headerSource.includes("max-w-[85vw]"),
    "Mobile drawer must respect max-w-[85vw] so backdrop remains accessible",
  );

  // Close button touch target
  assert.ok(
    headerSource.includes("size-10 rounded-xl") &&
      headerSource.includes("text-slate-500") &&
      headerSource.includes("dark:text-[#9BB3A7]"),
    "Drawer close button should have a comfortable touch target (size-10) in both Light and Dark mode",
  );
});

test("MicButton: Circular geometry and flex safety", () => {
  const micSource = readSource("src/components/dashboard/QuickAdd/MicButton.tsx");

  assert.ok(
    micSource.includes("group shrink-0"),
    "MicButton wrapper must include shrink-0 to prevent flex parents from squashing circular shape",
  );
  assert.ok(
    micSource.includes("size-11 sm:size-12"),
    "MicButton must have minimum 44px (size-11) touch target on mobile viewports",
  );
  assert.ok(
    micSource.includes("mic-rotating-ring"),
    "MicButton must retain the continuous rotating gradient ring",
  );
});

test("QuickAddCard: Responsive layout, action buttons, and suggestion chips", () => {
  const cardSource = readSource("src/components/dashboard/QuickAdd/QuickAddCard.tsx");

  // Mobile padding
  assert.ok(
    cardSource.includes("p-3.5") &&
      cardSource.includes("dark:shadow-sm") &&
      cardSource.includes("sm:p-6"),
    "QuickAddCard must reduce padding on mobile (p-3.5) while keeping desktop padding (sm:p-6)",
  );

  // Stacked input and action button row
  assert.ok(
    cardSource.includes("flex flex-col gap-2.5 sm:flex-row sm:items-center"),
    "Form must stack on mobile (flex-col) and align horizontally on desktop (sm:flex-row)",
  );

  // Responsive action button row
  assert.ok(
    cardSource.includes("flex w-full items-center gap-2 sm:w-auto shrink-0"),
    "Mic and Parse button row must expand to full-width on mobile and auto-width on desktop",
  );

  // Parse button flexibility
  assert.ok(
    cardSource.includes("flex-1 sm:flex-initial"),
    "Parse Transaction button must expand on mobile (flex-1) and return to natural width on desktop",
  );

  // Suggestion chips touch targets and wrapping
  assert.ok(
    cardSource.includes("flex flex-wrap items-center gap-1.5 sm:gap-2"),
    "Suggestion chips must wrap naturally onto multiple lines",
  );
  assert.ok(
    cardSource.includes("min-h-[30px] sm:min-h-7"),
    "Suggestion chips must provide touch-friendly minimum heights",
  );
});

test("QuickAddReview: Single column on narrow screens, touch targets, and stacked actions", () => {
  const reviewSource = readSource("src/components/dashboard/QuickAdd/QuickAddReview.tsx");

  // Container padding
  assert.ok(
    reviewSource.includes("p-3.5 transition") && reviewSource.includes("sm:p-5"),
    "QuickAddReview must use responsive container padding (p-3.5 sm:p-5)",
  );

  // Header & draft pill stay single-line and never squish vertically
  assert.ok(
    reviewSource.includes("whitespace-nowrap text-xs font-bold tracking-tight") &&
      reviewSource.includes("inline-flex shrink-0 items-center whitespace-nowrap rounded-full"),
    "QuickAddReview title and draft count badge must prevent vertical line wrapping",
  );

  // Grid responsiveness: 1 column on mobile, 2 columns on sm
  const gridMatches = reviewSource.match(/grid grid-cols-1 gap-3 sm:grid-cols-2/g);
  assert.equal(
    gridMatches?.length,
    3,
    "All three review form rows (Title/Amount, Type/Category, Date/Description) must use grid-cols-1 sm:grid-cols-2",
  );

  // Input heights for touch ergonomics
  assert.ok(
    reviewSource.includes("h-11 sm:h-10"),
    "Inputs must provide 44px (h-11) touch targets on mobile viewports",
  );

  // Type toggle height and min-w-0
  assert.ok(
    reviewSource.includes('role="radiogroup"') &&
    reviewSource.includes('aria-label="Transaction Type"') &&
    reviewSource.includes('className="flex h-11 gap-2"'),
    "Transaction type toggle must have 44px (h-11) height",
  );

  // Category trigger min-w-0 and truncate
  assert.ok(
    reviewSource.includes("min-w-0 truncate"),
    "Category SelectValue must be wrapped in min-w-0 truncate to prevent horizontal overflow",
  );

  // Stacked actions bar on mobile
  assert.ok(
    reviewSource.includes("flex flex-col-reverse gap-2.5") &&
      reviewSource.includes("border-t") &&
      reviewSource.includes("pt-3") &&
      reviewSource.includes("sm:flex-row sm:items-center sm:justify-between"),
    "Actions bar must stack on mobile (flex-col-reverse) with Save Transaction on top, flipping to sm:flex-row on desktop",
  );

  // Primary Save Transaction button prominence
  assert.ok(
    reviewSource.includes("h-11 w-full sm:w-auto"),
    "Save Transaction button must be full-width (w-full) with 44px height (h-11) on mobile",
  );
});

test("SummaryCards & SummaryCard: Reflow, typography clamping, and icon sizing", () => {
  const cardsSource = readSource("src/components/dashboard/TransactionSummaryCard/SummaryCards.tsx");
  const cardSource = readSource("src/components/dashboard/TransactionSummaryCard/SummaryCard.tsx");

  assert.ok(
    cardsSource.includes("grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4"),
    "SummaryCards must reflow from 1 col on mobile to 2 cols on tablet and 4 cols on desktop",
  );
  assert.ok(
    cardSource.includes("text-[clamp(1.15rem,4vw,1.75rem)]"),
    "SummaryCard amount must use fluid typography clamp to scale smoothly without overflow",
  );
  assert.ok(
    cardSource.includes("size-10 sm:size-11 shrink-0"),
    "SummaryCard icon must scale appropriately and remain shrink-0",
  );
});

test("RecentTransaction: Touch targets and row truncation", () => {
  const recentSource = readSource("src/components/dashboard/RecentTransaction/RecentTransaction.tsx");

  assert.ok(
    recentSource.includes("p-3.5 shadow-sm sm:p-5"),
    "RecentTransaction must use responsive card padding (p-3.5 sm:p-5)",
  );
  assert.ok(
    recentSource.includes("size-9 rounded-xl") &&
      recentSource.includes("hover:bg-slate-100") &&
      recentSource.includes("dark:text-[#9BB3A7]") &&
      recentSource.includes("dark:hover:bg-[#13261D]"),
    "Recent transaction row menu button must have comfortable touch target (size-9) in both themes",
  );
  assert.ok(
    recentSource.includes("aria-label={`Options for ${data.title}`}"),
    "Recent transaction row menu button must include descriptive accessible label",
  );
});

test("Dialog & AddTransactionForm: Responsive constraints and footer actions", () => {
  const dialogSource = readSource("src/components/ui/dialog.tsx");
  const formSource = readSource("src/components/transactions/AddTransactionDialog/add-transaction-form.tsx");

  assert.ok(
    dialogSource.includes("max-w-[calc(100%-1.5rem)]"),
    "DialogContent must provide comfortable margins on 320px screens",
  );
  assert.ok(
    dialogSource.includes("p-4 sm:p-6"),
    "DialogContent must use responsive padding (p-4 on mobile, sm:p-6 on desktop)",
  );
  assert.ok(
    formSource.includes("grid grid-cols-2 gap-2.5"),
    "AddTransactionForm type radio group must use grid grid-cols-2 gap-2.5",
  );
  assert.ok(
    formSource.includes("flex-col-reverse gap-2 sm:flex-row sm:justify-end"),
    "AddTransactionForm footer buttons must stack on mobile and row on desktop",
  );
});

test("Select & Dialog: Dropdown anti-overlap, stacking hierarchy, and scroll containment", () => {
  const selectSource = readSource("src/components/ui/select.tsx");
  const dialogSource = readSource("src/components/ui/dialog.tsx");

  assert.ok(
    selectSource.includes("alignItemWithTrigger = false"),
    "SelectContent must default alignItemWithTrigger to false to prevent popover from jumping over trigger and covering previous form fields",
  );
  assert.ok(
    selectSource.includes('side = "bottom"'),
    "SelectContent must default side to bottom to open naturally below the trigger",
  );
  assert.ok(
    selectSource.includes('z-[70]'),
    "SelectContent positioner and popup must sit at z-[70] above dialog z-50",
  );
  assert.ok(
    selectSource.includes("max-h-60 sm:max-h-72") && selectSource.includes("overflow-y-auto"),
    "SelectContent popup must have bounded height and vertical scroll for long category lists",
  );
  assert.ok(
    selectSource.includes("bg-white") &&
      selectSource.includes("dark:bg-[#0E1D16]") &&
      selectSource.includes("border-slate-200") &&
      selectSource.includes("dark:border-[#1C3629]"),
    "SelectContent popup must have opaque backgrounds in both Light and Dark mode to prevent underlying labels and inputs from bleeding through",
  );
  assert.ok(
    dialogSource.includes("overscroll-contain"),
    "DialogContent must use overscroll-contain to prevent background document scrolling",
  );
});

test("Sidebar & Mobile Drawer: Unified emerald-sage theme tokens without cold slate drift", () => {
  const sidebarSource = readSource("src/components/layout/Sidebar/Sidebar.tsx");
  const shellSource = readSource("src/components/layout/Sidebar/SidebarShell.tsx");
  const navSource = readSource("src/components/layout/Sidebar/SidebarNavigation.tsx");
  const clientSource = readSource("src/components/layout/Sidebar/SidebarClient.tsx");
  const headerSource = readSource("src/components/layout/Header/HeaderClient.tsx");

  assert.ok(
    sidebarSource.includes("SidebarShell") && !sidebarSource.includes("dark:bg-slate-950"),
    "Desktop Sidebar must delegate shell to SidebarShell without cold slate-950 drift",
  );
  assert.ok(
    shellSource.includes("dashboard-sidebar") && !shellSource.includes("dark:bg-slate-950"),
    "Desktop SidebarShell must use unified dashboard-sidebar theme tokens rather than cold slate-950",
  );
  assert.ok(
    headerSource.includes("dashboard-sidebar-drawer") && !headerSource.includes("dark:bg-slate-950"),
    "Mobile drawer must use unified dashboard-sidebar-drawer theme tokens rather than cold slate-950",
  );
  assert.ok(
    navSource.includes("dashboard-sidebar-link") && !navSource.includes("hover:text-emerald-900"),
    "Sidebar navigation links must use unified theme classes without triggering dark-mode attribute selector collisions",
  );
  assert.ok(
    clientSource.includes("dashboard-sidebar-card"),
    "Sidebar user card must use unified dashboard-sidebar-card surface tokens",
  );
});

test("Sidebar Collapser & Opener: Desktop-only toggle preserves mobile drawer and prevents horizontal overflow", () => {
  const layoutSource = readSource("src/app/(dashboard)/layout.tsx");
  const shellSource = readSource("src/components/layout/Sidebar/SidebarShell.tsx");
  const headerSource = readSource("src/components/layout/Header/HeaderClient.tsx");

  assert.ok(
    layoutSource.includes("<SidebarProvider>") && layoutSource.includes("</SidebarProvider>"),
    "DashboardLayout must wrap shell with SidebarProvider",
  );
  assert.ok(
    shellSource.includes('aria-label="Collapse sidebar"') &&
      shellSource.includes("SidebarToggleIcon") &&
      shellSource.includes("dashboard-sidebar-toggle") &&
      shellSource.includes("inert={isCollapsed || undefined}") &&
      shellSource.includes("w-64") &&
      shellSource.includes("2xl:w-72"),
    "SidebarShell must expose animated accessible top collapser button, inert collapsed body, and fixed inner track width",
  );
  assert.ok(
    shellSource.includes("hidden") && shellSource.includes("md:flex"),
    "Desktop SidebarShell must stay hidden below md breakpoint",
  );
  assert.ok(
    headerSource.includes('aria-label="Open sidebar"') &&
      headerSource.includes("SidebarToggleIcon") &&
      headerSource.includes("dashboard-sidebar-opener-enter") &&
      headerSource.includes("hidden") &&
      headerSource.includes("md:inline-flex") &&
      headerSource.includes("md:hidden"),
    "HeaderClient must show animated desktop sidebar opener only on md+ when collapsed while preserving mobile drawer trigger below md",
  );
});

test("Deep Forest Obsidian & Mint Bento Architecture: Obsidian canvas grid, elevated cards, tabular number ticker, and 12-col grid", () => {
  const layoutSource = readSource("src/app/(dashboard)/layout.tsx");
  const ambientSource = readSource("src/components/dashboard/AmbientBackground.tsx");
  const spotlightSource = readSource("src/components/dashboard/SpotlightCard.tsx");
  const tickerSource = readSource("src/components/dashboard/NumberTicker.tsx");
  const bentoSource = readSource("src/components/dashboard/DashboardBentoGrid.tsx");
  const headerSource = readSource("src/components/layout/Header/HeaderClient.tsx");
  const expensesSource = readSource("src/components/dashboard/ExpensesByCategory/ExpensesByCategory.tsx");

  assert.ok(
    layoutSource.includes("<AmbientBackground>") &&
      ambientSource.includes("forest-canvas-backdrop") &&
      ambientSource.includes("forest-grid-texture") &&
      ambientSource.includes('repeatType: "mirror"'),
    "Dashboard layout must render AmbientBackground with forest-grid-texture and gentle aurora motion",
  );
  assert.ok(
    spotlightSource.includes("--mouse-x") &&
      spotlightSource.includes("--mouse-y") &&
      spotlightSource.includes("spotlight-overlay") &&
      spotlightSource.includes("bg-[#0E1D16]") &&
      spotlightSource.includes("hover:border-[#5EE89C]/35"),
    "SpotlightCard must support radial hover spotlight and Deep Forest Obsidian surface tokens",
  );
  assert.ok(
    tickerSource.includes("font-mono tabular-nums") &&
      tickerSource.includes('currency: "INR"'),
    "NumberTicker must format INR figures using JetBrains Mono tabular numerals",
  );
  assert.ok(
    bentoSource.includes("staggerChildren: 0.05") &&
      bentoSource.includes("viewport={{ once: true, amount: 0.2 }}") &&
      bentoSource.includes("grid min-w-0 grid-cols-12 items-start gap-5") &&
      bentoSource.includes("lg:col-span-5") &&
      bentoSource.includes("lg:col-span-7"),
    "DashboardBentoGrid must enforce 12-column responsive Bento spans, fixed Welcome alignment (items-start), above-the-fold stagger (0.05), and whileInView reveals",
  );
  assert.ok(
    headerSource.includes("bg-white/80") &&
      headerSource.includes("dark:bg-[#08140E]/85") &&
      headerSource.includes("bg-emerald-600") &&
      headerSource.includes("dark:bg-[#5EE89C]") &&
      expensesSource.includes("stroke-slate-100") &&
      expensesSource.includes("dark:stroke-[#1A3327]") &&
      expensesSource.includes("#5EE89C"),
    "Header and ExpensesByCategory must adhere to both Light Glassmorphic Mint and Dark Deep Forest Obsidian & Mint tokens",
  );
});

test("Fintech Iconography: Unified brand mark, category micro-containers, and stroke consistency", () => {
  const brandSource = readSource("src/components/icons/BrandMark.tsx");
  const navbarSource = readSource("src/components/landing/Navbar/Navbar.tsx");
  const footerSource = readSource("src/components/landing/Footer/Footer.tsx");
  const authLayoutSource = readSource("src/components/auth/auth-layout.tsx");
  const pricingPageSource = readSource("src/app/pricing/page.tsx");
  const categoryIconSource = readSource("src/lib/constants/category-icons.ts");
  const shellSource = readSource("src/components/layout/Sidebar/SidebarShell.tsx");
  const navSource = readSource("src/components/layout/Sidebar/SidebarNavigation.tsx");
  const clientSource = readSource("src/components/layout/Sidebar/SidebarClient.tsx");
  const headerSource = readSource("src/components/layout/Header/HeaderClient.tsx");
  const summarySource = readSource("src/components/dashboard/TransactionSummaryCard/SummaryCards.tsx");
  const welcomeSource = readSource("src/components/dashboard/welcomeCard/WelcomeCard.tsx");
  const quickAddSource = readSource("src/components/dashboard/QuickAdd/QuickAddCard.tsx");
  const tipSource = readSource("src/components/dashboard/TipSection/TipSection.tsx");

  assert.ok(
    brandSource.includes('/logo-icon.png') &&
      brandSource.includes("border-[#264D39]") &&
      brandSource.includes("bg-[#070A0F]") &&
      shellSource.includes("BrandMark") &&
      headerSource.includes("BrandMark") &&
      navbarSource.includes("BrandMark") &&
      footerSource.includes("BrandMark") &&
      authLayoutSource.includes("BrandMark") &&
      pricingPageSource.includes("BrandMark"),
    "Brand logo must use custom BrandMark emblem across Landing, Auth, Pricing, Sidebar, and Header",
  );
  assert.ok(
    navSource.includes("LayoutDashboard") &&
      headerSource.includes("LayoutDashboard") &&
      !navSource.includes("House"),
    "Dashboard navigation and header must use LayoutDashboard instead of House",
  );
  assert.ok(
    !clientSource.includes("🏅") && !clientSource.includes("⚡") && !clientSource.includes("🌱"),
    "Sidebar user tier badge must use crisp vector icons rather than raw emojis",
  );
  assert.ok(
    categoryIconSource.includes("UtensilsCrossed") &&
      categoryIconSource.includes("UserCheck") &&
      categoryIconSource.includes("CarFront") &&
      categoryIconSource.includes("ShoppingBag") &&
      categoryIconSource.includes("Tag"),
    "Shared category icon registry must map key categories to premium fintech Lucide icons",
  );
  assert.ok(
    summarySource.includes("Wallet") &&
      summarySource.includes("TrendingUp") &&
      summarySource.includes("TrendingDown") &&
      summarySource.includes("PiggyBank"),
    "KPI cards must use Wallet, TrendingUp, TrendingDown, and PiggyBank",
  );
  assert.ok(
    welcomeSource.includes("CheckCircle2") &&
      welcomeSource.includes("Target") &&
      quickAddSource.includes("animate-pulse") &&
      tipSource.includes("Lightbulb") &&
      tipSource.includes("fill-[#FBBF24]/15") &&
      headerSource.includes("stroke-[2.5]"),
    "Welcome checklist, AI Quick Add, TipSection, and Add Transaction button must maintain strict fintech icon styling",
  );
});

test("Dual Light & Dark Mode: Theme switchers toggle light/dark classes cleanly with distinct Mint/Slate light tokens and untouched Deep Forest Obsidian dark tokens", () => {
  const settingsProviderSource = readSource("src/components/settings/SettingsProvider.tsx");
  const landingThemeSource = readSource("src/components/landing/LandingThemeProvider.tsx");
  const globalsCssSource = readSource("src/app/globals.css");

  assert.ok(
    settingsProviderSource.includes("function applyAppearance") &&
      settingsProviderSource.includes('classList.toggle("dark", isDark)') &&
      settingsProviderSource.includes('classList.toggle("light", !isDark)'),
    "SettingsProvider applyAppearance must toggle both .dark and .light classes on documentElement",
  );

  assert.ok(
    landingThemeSource.includes("function readTheme") &&
      landingThemeSource.includes('classList.toggle("dark", isDark)') &&
      landingThemeSource.includes('classList.toggle("light", !isDark)') &&
      landingThemeSource.includes("data-theme={theme}"),
    "LandingThemeProvider must honor both light and dark themes and sync root classes",
  );

  assert.ok(
    globalsCssSource.includes("radial-gradient(#CBD5E1 1px, transparent 1px)") &&
      globalsCssSource.includes("html.dark [data-dashboard-shell]") &&
      globalsCssSource.includes("html.dark .forest-canvas-backdrop") &&
      globalsCssSource.includes("--background: #F8FAFC") &&
      globalsCssSource.includes("--background: #08140E"),
    "globals.css must apply Glassmorphic Mint & Ivory Slate tokens in light mode while keeping Deep Forest Obsidian scoped to html.dark",
  );
});

