# Style Guide: Barangay Helpdesk

## 1. Colors & Contrast

| Role | Hex | Contrast Pair | Ratio | WCAG AA |
|---|---|---|---|---|
| Primary | `#1e3a8a` | `#ffffff` text on `#1e3a8a` button | `10.35:1` | Pass |
| Background | `#f8fafc` | Page background (`--color-bg`) | — | — |
| Surface | `#ffffff` | Cards, tables, inputs (`--color-surface`) | — | — |
| Text | `#0f172a` | `#0f172a` text on `#f8fafc` background | `17.06:1` | Pass |
| Success | `#15803d` | `#15803d` text on `#f8fafc` background | `4.79:1` | Pass |
| Error | `#b91c1c` | `#b91c1c` text on `#f8fafc` background | `6.18:1` | Pass |

## 2. Typography
* **Headings:** `"Plus Jakarta Sans"`, `"Segoe UI"`, Arial, sans-serif[cite: 2]
* **Body:** `"Inter"`, `"Segoe UI"`, Arial, sans-serif[cite: 2]
* **Base size:** `16px` (`1rem`) on desktop and mobile[cite: 2]

## 3. UI Components
* **Primary button:** Solid `#1e3a8a` fill, `#ffffff` text, `8px` radius, visible focus outline[cite: 2].
* **Secondary button:** `#ffffff` surface, `1px solid #cbd5e1` border, `#0f172a` text, `8px` radius[cite: 2].
* **Inputs (`input`, `select`, `textarea`):** `#ffffff` fill, `1px solid #94a3b8` border, `8px` radius, paired `<label>`, `*` on `NOT NULL` fields[cite: 2].
* **Error message:** `#b91c1c` text below the invalid field at `0.875rem` (`14px`) with a `#b91c1c` input border[cite: 2].

## 4. CSS Custom Properties

```css
:root {
  --color-primary: #1e3a8a;
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-text: #0f172a;
  --color-success: #15803d;
  --color-error: #b91c1c;
  --font-heading: "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif;
  --font-body: "Inter", "Segoe UI", Arial, sans-serif;
  --font-size-base: 16px;
  --radius: 8px;
}