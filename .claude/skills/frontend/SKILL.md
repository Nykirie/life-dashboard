---
name: frontend
description: Frontend rules: typed API layer, loading/empty/error states, accessibility, responsive design, cookie-based auth. Use when working in frontend/ or on any UI.
---

## Life Dashboard overrides (apply first)

- This project uses the **SPA branch only** (React + TypeScript + Tailwind). Thymeleaf/HTMX rules do not apply.
- API layer: `src/lib/apiClient.ts` (CSRF header, 401 handling, `ApiError` with `code`/`fieldErrors`); translate errors by `code` through i18n (BR-I18N-1: every key in both `en.json` and `bg.json`).
- Mobile-first: screens must work at 375px and 1440px without horizontal scroll.

---

# Frontend / Web Pages

## Server-rendered (Thymeleaf + HTMX)
- Templates contain no business logic; reuse layouts and fragments (`th:replace`/`th:insert`).
- Use `th:text` (escaped); `th:utext` only for sanitized content.
- Include the CSRF token in every form and HTMX request; show validation errors next to the fields.

## SPA (React / Angular)
- One typed API layer (preferably generated from the OpenAPI spec); handle the `ApiError` shape and its `code`.
- Avoid storing tokens in `localStorage`; prefer `HttpOnly`, `Secure`, `SameSite` cookies (BFF).
- Every request has loading, empty, and error states.

## Both
- Accessibility: semantic HTML, a label for every input, keyboard navigation, sufficient contrast, `alt` text.
- Responsive, mobile-first layout; no inline styles; consistent design tokens.
- Client-side validation is for UX only — the server validates everything again.
