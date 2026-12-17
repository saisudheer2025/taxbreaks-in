---
name: Tax Atlas India
description: Design system for Tax Atlas India — a tax-break atlas for CA students, practitioners, and individuals.
colors:
  primary: "#c23b22"
  secondary: "#57534e"
  neutral: "#f7f6f2"
  surface: "#ffffff"
  subtle: "#efece4"
  ink: "#141413"
  accent-emerald: "#166534"
  accent-amber: "#92400e"
typography:
  h1:
    fontFamily: Newsreader Variable
    fontSize: 2.5rem
  body-md:
    fontFamily: Inter Variable
    fontSize: 1rem
  label-caps:
    fontFamily: Inter Variable
    fontSize: 0.75rem
rounded:
  sm: 4px
  md: 8px
spacing:
  sm: 8px
  md: 16px
---

## Overview

Warm parchment foundation with ink text and a single vermilion accent. Serif display (Newsreader) for editorial gravitas; sans (Inter) for UI. Tailwind v4, CSS variables in globals.css.

## Colors

- **Primary (#c23b22):** Vermilion — sole driver for interaction and CTAs.
- **Neutral (#f7f6f2):** Warm parchment background.
- **Ink (#141413):** Deep ink for body text.
- **Secondary (#57534e):** Muted slate for captions/metadata.
- **Surface (#ffffff):** Card backgrounds.
- **Subtle (#efece4):** Subtle section backgrounds.
- **Accent Emerald (#166534):** Success/positive status.
- **Accent Amber (#92400e):** Warning/caution status.

## Typography

- **h1 (Newsreader):** Editorial display headlines.
- **body-md (Inter):** Body text and UI.
- **label-caps (Inter):** Uppercase labels and metadata.

## Layout

Parchment background, card surfaces on subtle section bands. Print-optimized with A4 portrait margins.

## Components

- **Card:** White surface on parchment, hairline border (#e3ddd3).
- **Button primary:** Vermilion background, white text.
- **Badges:** Emerald for active, amber for caution.

## Behavioral UX & Content Flow
- **Everyday Plain English First:** Primary UI labels describe taxpayer outcomes ("Tax Savers", "Compare Old vs. New", "Health insurance cap") while statutory section numbers (`Sec 123 / 80C`, `Rule 279`, `1961↔2025`) remain one tap away or cleanly visible in secondary metadata.
- **Cognitive-Load & Rule of Three:** Pages lead with at most 3 high-signal choices per row, scannable question-based subheadings, 2–3 line summary blocks, and inline `?` plain-English explainers (`TaxTooltip`).
- **Goal-Gradient Momentum:** Multi-step calculators start with Standard Deduction / smart defaults pre-applied (~20% progress) and show visual cap meters (`80C`, `80D`, `80CCD(1B)`) + Indian Lakhs/Crores in words under inputs.
- **Mobile Thumb Ergonomics:** Sticky bottom navigation (`MobileBottomNav`, `< lg`), minimum 44px touch targets, `inputMode="numeric"` + `step={1}`, and 0px horizontal overflow at `375px`.
