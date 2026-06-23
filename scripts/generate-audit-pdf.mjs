/**
 * Generates HRMS Frontend Audit PDF (run: node scripts/generate-audit-pdf.mjs)
 */
import { jsPDF } from 'jspdf';
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = join(__dirname, '..', 'HRMS-Frontend-Audit-Report.pdf');

const doc = new jsPDF({ unit: 'mm', format: 'a4' });
const pageW = 210;
const margin = 18;
const maxW = pageW - margin * 2;
let y = 20;
const lineH = 5.5;
const smallH = 4.8;

function newPageIf(need = 12) {
  if (y + need > 285) {
    doc.addPage();
    y = 20;
  }
}

function title(text) {
  newPageIf(14);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(30, 64, 120);
  doc.text(text, margin, y);
  y += 9;
  doc.setTextColor(0, 0, 0);
}

function heading(text) {
  newPageIf(10);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(text, margin, y);
  y += 7;
}

function body(text, indent = 0) {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const lines = doc.splitTextToSize(text, maxW - indent);
  for (const line of lines) {
    newPageIf(lineH);
    doc.text(line, margin + indent, y);
    y += lineH;
  }
}

function bullet(text, severity = null) {
  const prefix =
    severity === 'critical'
      ? '[CRITICAL] '
      : severity === 'high'
        ? '[HIGH] '
        : severity === 'medium'
          ? '[MEDIUM] '
          : severity === 'low'
            ? '[LOW] '
            : '• ';
  body(prefix + text, 2);
  y += 1;
}

function spacer(h = 3) {
  y += h;
}

// Cover
doc.setFont('helvetica', 'bold');
doc.setFontSize(22);
doc.text('HRMS Frontend Audit Report', margin, 35);
doc.setFontSize(11);
doc.setFont('helvetica', 'normal');
doc.text('Next.js Application — nh-hrms (multi-tenant HRMS)', margin, 48);
doc.text(`Audit date: ${new Date().toISOString().slice(0, 10)}`, margin, 56);
doc.text('Scope: c:/xampp/htdocs/hrms-multi-tenancy/frontend', margin, 64);
doc.setFontSize(9);
doc.setTextColor(80, 80, 80);
doc.text(
  'Methods: static code review, npm audit, next lint, next build (production).',
  margin,
  74,
);
doc.setTextColor(0, 0, 0);

doc.addPage();
y = 20;

title('Executive Summary');
body(
  'The frontend builds successfully on Next.js 14.0.3 with TypeScript strict mode enabled. Core HRMS flows are implemented with a client-side auth model (localStorage JWT + AuthContext) and route-level permission checks inside DefaultWrapper. Several security, maintainability, and performance issues should be addressed before production hardening, especially: dependency vulnerabilities (17 reported by npm audit), unsanitized HTML announcements (XSS risk), hardcoded production API fallback URLs, and very large JavaScript bundles on attendance/admin pages.',
);
spacer();

title('1. Project Overview');
bullet('Framework: Next.js 14.0.3 (App Router under src/app/)');
bullet('React 18.3, TypeScript 5, Tailwind 3.4, MUI 6, Redux Toolkit + redux-persist');
bullet('~846 TS/TSX source files; 41 app routes; build generates 39 static pages');
bullet('API layer: central apiService.ts (fetch + Bearer token from localStorage)');
spacer();

title('2. Build & Tooling');
bullet('Production build: PASSED (next build completed without errors)', 'low');
bullet('ESLint (next lint): 4 warnings, 0 errors', 'medium');
bullet('  – no-img-element in DashboardLeavesOverview.tsx');
bullet('  – react-hooks/exhaustive-deps in 3 components');
bullet('Browserslist data is 6+ months stale (build warning)', 'low');
bullet('README is still default create-next-app boilerplate', 'low');
spacer();

title('3. Security Findings');

heading('3.1 Authentication & session');
bullet(
  'JWT stored in localStorage (token + serialized user). Vulnerable to XSS token theft; httpOnly cookies + middleware are not used.',
  'high',
);
bullet('No Next.js middleware.ts — all route protection is client-side only.', 'high');
bullet(
  'DefaultWrapper redirects unauthenticated users to /auth/sign-in, but sidebar shell still mounts; API calls can still be attempted from devtools before redirect.',
  'medium',
);
bullet('ProtectedRoute exists but is only used on 3 pages; redundant with DefaultWrapper on most routes.', 'low');
bullet('credentials: "omit" on fetch — cookies are never sent; fine if API is token-only.', 'low');

heading('3.2 XSS & HTML content');
bullet(
  'AnnouncementContentBody renders API HTML via dangerouslySetInnerHTML without DOMPurify or server sanitization.',
  'high',
);
bullet(
  'linkifyHtmlWithDomParser mutates parsed HTML in the browser but does not strip scripts/event handlers.',
  'high',
);
bullet('npm audit reports multiple dompurify issues in transitive deps — app does not use DOMPurify for announcements.', 'medium');

heading('3.3 Configuration & secrets');
bullet(
  'Hardcoded fallback API: https://riseo-hrms.hellonotionhive.com/api in apiService.ts, imageUrl.ts, useNonWorkingDay.ts when NEXT_PUBLIC_BACKEND_URL is unset.',
  'medium',
);
bullet('.env present locally (build loads it); ensure .env is gitignored and document .env.example for tenants.', 'medium');
bullet('Auth debug console.log statements in AuthContext (session flow logged in production builds).', 'low');

heading('3.4 Authorization');
bullet(
  'RBAC implemented in lib/accessControl.ts — sidebar filtered by permissions; pages show "Access denied" when hasAccess fails.',
  'low',
);
bullet(
  'Authorization is UI-only; backend must enforce all permissions (assumed but not verified in this audit).',
  'medium',
);
bullet('Direct fetch() bypassing apiService in IssuesMainArea, MyExpensesMainArea, ReviewExpensesMainArea for file downloads.', 'low');

heading('3.5 Dependency vulnerabilities (npm audit)');
bullet('17 vulnerabilities: 3 critical, 9 high, 5 moderate (dev + transitive). Run npm audit fix; review --force breaking changes.', 'critical');
bullet('Notable chains: minimatch/flatted (high), dompurify (moderate, transitive), yaml stack overflow (moderate).', 'high');
spacer();

title('4. Architecture & Code Quality');

heading('4.1 TypeScript');
bullet('strict: true in tsconfig — good baseline.');
bullet('Widespread use of any / as any across 100+ files — weak type safety on forms, tables, API responses.', 'medium');
bullet('25+ files disable react-hooks/rules-of-hooks at file top — hooks likely called conditionally in table components.', 'high');
bullet('@ts-ignore used in attendance/admin leave tables.', 'medium');

heading('4.2 State management');
bullet('Redux + redux-persist present; most HRMS data fetched per-page via apiService (not normalized global store).', 'low');
bullet('Duplicate date libraries: moment and dayjs in package.json; minimal direct usage in src (mostly dead weight).', 'low');

heading('4.3 Template / dead code');
bullet('Large template footprint under src/components/pagesUI (CRM, invoice, blog, payroll demos) — increases bundle surface if imported.', 'medium');
bullet('Duplicate 404 routes: /not-found and /404-error.', 'low');

heading('4.4 API consistency');
bullet('apiService centralizes JSON/FormData and 401 redirect; some modules duplicate token/header logic.', 'medium');
bullet('401 handler uses window.location.href (full reload) vs router.replace elsewhere.', 'low');
spacer();

title('5. Performance');

heading('5.1 Bundle size (First Load JS from build)');
bullet('/admin-attendance ~540 kB — investigate code-splitting, chart/calendar imports.', 'high');
bullet('/admin-leaves ~554 kB, /admin-work-from-home ~549 kB — same concern.', 'high');
bullet('/employees ~301 kB, /employee-profile ~299 kB.', 'medium');
bullet('Shared baseline ~84 kB — acceptable.', 'low');

heading('5.2 Images & fonts');
bullet('images.unoptimized: true in next.config.js — disables Next image optimization.', 'medium');
bullet('Google Material Icons loaded from external stylesheet in layout (privacy/availability dependency).', 'low');
bullet('Mixed UI stacks: MUI + Material Tailwind + Emotion + custom SCSS — CSS weight and consistency cost.', 'medium');

heading('5.3 Rendering');
bullet('suppressHydrationWarning on <body> — may hide real SSR/client mismatches (theme/localStorage).', 'medium');
bullet('Most routes are static (○) — good for CDN; auth still client-only after hydration.', 'low');
spacer();

title('6. Next.js / React Practices');
bullet('Next.js 14.0.3 is outdated; upgrade to latest 14.2.x or 15.x for security patches.', 'high');
bullet('No Server Components for data fetching — entire app effectively CSR after shell.', 'medium');
bullet('No next/font usage despite README claim; fonts from Google CDN link.', 'low');
bullet('sign-in page uses window.location.href for redirect when user exists (not router).', 'low');
spacer();

title('7. Accessibility & UX');
bullet('Access denied message is clear; no focus management documented for modals.', 'low');
bullet('Tables rely on custom MUI patterns; eslint hook suppressions may cause subtle UI bugs.', 'medium');
spacer();

title('8. Recommended Priorities');

const priorities = [
  ['P0', 'Sanitize announcement HTML (DOMPurify allowlist) before dangerouslySetInnerHTML'],
  ['P0', 'Run npm audit fix; upgrade Next.js; re-audit critical CVEs'],
  ['P1', 'Add middleware.ts: redirect unauthenticated users server-side; consider httpOnly session'],
  ['P1', 'Remove hardcoded production API URL; require NEXT_PUBLIC_BACKEND_URL per environment'],
  ['P1', 'Code-split admin attendance/leaves routes; lazy-load FullCalendar/ApexCharts'],
  ['P2', 'Fix react-hooks/rules-of-hooks suppressions in table components'],
  ['P2', 'Reduce any usage on API boundaries; add shared response types'],
  ['P2', 'Remove console.log from AuthContext/apiService for production'],
  ['P3', 'Prune unused template pages/deps; consolidate on dayjs; enable image optimization'],
  ['P3', 'Add .env.example and update README for multi-tenant setup'],
];

priorities.forEach(([p, text]) => {
  newPageIf(8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(p, margin, y);
  doc.setFont('helvetica', 'normal');
  const lines = doc.splitTextToSize(text, maxW - 14);
  doc.text(lines, margin + 14, y);
  y += Math.max(lines.length * smallH, 6) + 1;
});

spacer(4);
title('9. Verification Commands');
body('cd frontend && npm run lint');
body('cd frontend && npm run build');
body('cd frontend && npm audit');
body('Output PDF: frontend/HRMS-Frontend-Audit-Report.pdf');

const pdfBytes = doc.output('arraybuffer');
writeFileSync(outPath, Buffer.from(pdfBytes));
console.log('Wrote:', outPath);
