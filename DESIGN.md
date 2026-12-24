---
version: alpha
name: Slop-free Socials
description: >-
  A done-for-you social posting service that writes, designs and schedules posts in a brand's own voice, positioned
  against generic AI-generated content. Visually a warm, print-inspired editorial system built from stamped labels,
  heavy Besley headlines and hard offset shadows.
logo:
  src: https://slopfreesocials.com/assets/apple-touch-icon.png
colors:
  surface: '#f6f1e8'
  surface-dim: '#ece2cc'
  surface-bright: '#fffdf9'
  surface-container-lowest: '#fffdf9'
  surface-container-low: '#f3ead7'
  surface-container: '#ece2cc'
  surface-container-high: '#e4dcc8'
  surface-container-highest: '#d9ccb0'
  on-surface: '#221f1c'
  on-surface-variant: '#5e554b'
  inverse-surface: '#221f1c'
  inverse-on-surface: '#f6f1e8'
  outline: '#887d6f'
  outline-variant: '#c9bda8'
  surface-tint: '#f08a3c'
  primary: '#f08a3c'
  on-primary: '#221f1c'
  primary-container: '#fde2cb'
  on-primary-container: '#33241b'
  inverse-primary: '#b85412'
  secondary: '#c9412e'
  on-secondary: '#ffffff'
  secondary-container: '#f2a3c9'
  on-secondary-container: '#33241b'
  tertiary: '#f2cf3a'
  on-tertiary: '#221f1c'
  tertiary-container: '#f2cf3a'
  on-tertiary-container: '#33241b'
  error: '#b02a6b'
  on-error: '#ffffff'
  error-container: '#fde2cb'
  on-error-container: '#33241b'
  primary-fixed: '#fde2cb'
  primary-fixed-dim: '#f08a3c'
  on-primary-fixed: '#221f1c'
  on-primary-fixed-variant: '#33241b'
  secondary-fixed: '#f2a3c9'
  secondary-fixed-dim: '#e8409a'
  on-secondary-fixed: '#221f1c'
  on-secondary-fixed-variant: '#33241b'
  tertiary-fixed: '#f2cf3a'
  tertiary-fixed-dim: '#f2cf3a'
  on-tertiary-fixed: '#221f1c'
  on-tertiary-fixed-variant: '#33241b'
  background: '#f6f1e8'
  on-background: '#221f1c'
  surface-variant: '#ece2cc'
typography:
  display:
    fontFamily: Besley
    fontSize: 60px
    fontWeight: 900
    lineHeight: 58.8px
  headline-lg:
    fontFamily: Besley
    fontSize: 60px
    fontWeight: '900'
    lineHeight: 58.8px
  headline-md:
    fontFamily: Besley
    fontSize: 44px
    fontWeight: 900
    lineHeight: 47.52px
  title-lg:
    fontFamily: Besley
    fontSize: 24px
    fontWeight: '900'
    lineHeight: '1.2'
  body-lg:
    fontFamily: Instrument Sans
    fontSize: 21px
    fontWeight: '400'
    lineHeight: '1.5'
  body-md:
    fontFamily: Instrument Sans
    fontSize: 16px
    fontWeight: 400
    lineHeight: normal
  label-md:
    fontFamily: Instrument Sans
    fontSize: 15px
    fontWeight: 700
    lineHeight: 15px
  label-sm:
    fontFamily: Space Mono
    fontSize: 13px
    fontWeight: '700'
    lineHeight: 13px
rounded:
  sm: 0px
  DEFAULT: 3px
  md: 3px
  lg: 3px
  xl: 3px
  full: 9999px
spacing:
  unit: 4px
  xs: 3px
  sm: 10px
  md: 11px
  lg: 12px
  xl: 14px
  2xl: 20px
  gutter: 40px
  container-max: 1200px
elevation:
  sm: 2px 3px 0 rgba(34,31,28,.16)
  md: '3px 3px 0 #221f1c'
  lg: '4px 4px 0 #221f1c'
layout:
  containerMaxWidth: 1200px
components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    typography: '{typography.label-md}'
    rounded: '{rounded.sm}'
    padding: 15px 20px
    height: 48px
    border: 2px solid {colors.on-surface}
    boxShadow: '{elevation.md}'
  button-primary-hover:
    backgroundColor: '{colors.primary-fixed}'
    textColor: '{colors.on-primary-fixed}'
  button-secondary:
    backgroundColor: '{colors.surface-bright}'
    textColor: '{colors.on-surface}'
    typography: '{typography.label-md}'
    rounded: '{rounded.sm}'
    padding: 15px 20px
    height: 48px
    border: 2px solid {colors.on-surface}
    boxShadow: '{elevation.md}'
  button-secondary-hover:
    backgroundColor: '{colors.primary-container}'
    textColor: '{colors.on-surface}'
  link:
    textColor: '{colors.on-surface}'
    typography: '{typography.body-md}'
  link-hover:
    textColor: '{colors.inverse-primary}'
  card:
    backgroundColor: '{colors.surface-bright}'
    rounded: '{rounded.DEFAULT}'
    padding: 32px
    border: 2px solid {colors.on-surface}
    boxShadow: '{elevation.md}'
  card-hover:
    backgroundColor: '{colors.surface-container-low}'
    boxShadow: '{elevation.lg}'
  input-field:
    backgroundColor: '{colors.surface-bright}'
    textColor: '{colors.on-surface}'
    typography: '{typography.body-md}'
    rounded: '{rounded.DEFAULT}'
    padding: 11px 12px
    height: 48px
    border: 1px solid {colors.outline}
  input-field-focus:
    border: 3px solid {colors.secondary-fixed-dim}
  list-item:
    backgroundColor: transparent
    rounded: '{rounded.md}'
    padding: '{spacing.sm}'
  list-item-hover:
    backgroundColor: '{colors.surface-container}'
    textColor: '#111111'
  badge:
    backgroundColor: '{colors.tertiary}'
    textColor: '{colors.on-tertiary}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.full}'
    padding: '{spacing.xs}'
  wordmark-tile:
    backgroundColor: '{colors.surface-container}'
    textColor: '{colors.on-surface}'
    typography: '{typography.title-lg}'
    rounded: '{rounded.sm}'
    padding: 0.1em 0.14em 0.06em
    boxShadow: '{elevation.sm}'
---

## Overview

Slop-free Socials is a done-for-you social media service: it writes, designs and schedules posts in a client's own brand and voice, and the client only approves them. The aesthetic is a print-inspired editorial system: heavy Besley 900 serif headlines, Space Mono uppercase-style labels set on hard offset blocks, and cream paper surfaces. It reads as hand-assembled and tactile, deliberately the opposite of the glossy, generic look of AI-generated content. The emotional response is reassurance and wry relief.

The voice is plain, confident and a little playful. Copy is short and declarative ("Posts that look and sound like your business at its best."), uses contractions, and sets the product against a named enemy, "slop". Example sentence: "We write it, you approve it, nothing sounds like a robot."

## Colors

Background cream (#f6f1e8) carries the whole page; ink (#221f1c) is used for all text, borders and hard shadows, never pure black. Primary orange (#f08a3c) is the signature CTA colour: "Join the pilot" buttons use it at 48px height with a 2px #221f1c border and a 3px 3px 0 #221f1c offset shadow. Hover on text links shifts to #b85412. Secondary red-orange (#c9412e) and pink (#f2a3c9) mark the highlight tile behind the wordmark and the mobile menu-open state; tertiary yellow (#f2cf3a) appears only in sample post artwork. Focus rings are a 3px #e8409a outline with 3px offset. Surfaces step from cream to #ece2cc and #fffdf9 (near-white paper) for cards and inputs; do not introduce cool greys.

## Typography

Besley at weight 900 carries every heading (display 60px / 58.8px line-height, h2 44px / 47.52px). Heavy weight is intentional: lighter Bodoni strokes broke up on phones, so headings are forced to 900. Instrument Sans 400 at 16px handles body copy and 21px for lede paragraphs. Space Mono 700 at 15px with a 15px line-height is reserved for buttons and nav labels. Climate Crisis and Archivo Black appear in the logo lockup only; apply a 0.84em size and .1em/.14em padding to Climate Crisis tiles so they match Besley visually.

## Layout

A fixed 1200px container with 40px side padding on desktop, collapsing to 20px under 760px. Content is set in a two-column grid for feature pairs and a four-up grid for example posts, dropping to two-up at 761-1000px and one-up under 760px. Section vertical rhythm is 64-80px top padding and 72-88px bottom padding, reduced to 48px and 56px on mobile. Spacing is built on a 3-14px micro scale (xs 3px, sm 10px, md 11px, lg 12px, xl 14px) for tight label and tile gaps, with 20px for card internals.

## Elevation & Depth

Depth is expressed with hard, unblurred offset shadows rather than soft blur. Level 1 (tiles, logo chips): 2px 3px 0 rgba(34,31,28,.16). Level 2 (buttons, cards, inputs): 3px 3px 0 #221f1c. Level 3 (hover and mobile menu): 4px 4px 0 #221f1c. Sticky header uses a 1.5px #221f1c bottom border instead of a shadow. Corner-mark decorations use 2px #221f1c L-brackets, 16px square, offset -9px.

## Shapes

Architectural Sharpness with a hint of paper softness. Buttons and inputs are effectively square (0px on primary CTA, 3px on cards and form controls), matching the print-stamp language. Full-round (9999px) is reserved for the "Sounds like you" badge and status pills. Tiles and wordmark chips use 3px, the only non-zero radius on the site.

## Components

### Action Elements
Primary buttons are Space Mono 700 15px on #f08a3c with a 2px ink border and 3px 3px 0 hard shadow; padding is 15px 20px at 48px height. Secondary buttons invert to a #fffdf9 face with the same border and shadow. Hover should swap to #fde2cb with no transition longer than 150ms, to keep the stamp feel.

### Containers & Surfaces
Cards sit on #fffdf9 with a 2px #221f1c border, 3px radius and 32px padding (22px on mobile). Post mock-ups tilt 1-2 degrees with rotate transforms and sit on 3px 3px 0 shadows. Reveal animations run 800ms on opacity with a cubic-bezier(.2,.7,.2,1) curve, and stamped artwork scales in over 600ms with an overshoot cubic-bezier(.3,1.6,.5,1).

### Inputs & Interaction
Inputs are 48px tall, 1px #887d6f border, 11px 12px padding, Instrument Sans 16px

## Do's and Don'ts

**Do**
- Use #f08a3c only for the single primary action per view, always with the 2px ink border and 3px offset shadow.
- Set every heading in Besley at font-weight 900 to preserve stroke weight on small screens.
- Keep corner radii at 0-3px so every surface reads as a cut-paper or stamped tile.
- Let stamped and tilted elements animate in with the overshoot curve rather than fading them plainly.

**Don't**
- Don't add soft blurred box-shadows; depth here is always a hard offset of 2-4px in ink or 16% ink.
- Don't use pure black (#000) or cool greys; all neutrals are warm ink and cream.
- Don't set body copy below 16px or headings below weight 900.
- Don't use the pink or yellow accents as button fills; they are for highlights, badges and artwork only.
