# Design system for this project (DS Remix export).
# Treat every value below as a hard constraint for UI work.
# Import styles.css instead of recreating these tokens.

taste:
  id: lilac-carnival
  name: Lilac Carnival
  summary: >-
    A playful, expressive SaaS design system balancing warm coral highlights with deep violet-ink
    structure over violet-tinted lilac.
  app_type: WEB_APP
  project_types:
    - saas
  styles:
    - playful
    - warm
  industry: software
  aesthetics:
    - playful
    - warm
  tags:
    - playful
    - warm
  theme:
    default_mode: LIGHT_MODE
    palette_note: >-
      Only the 500 anchor is provided per palette; the full 17-step ramp (100-900) is derived from
      it by the system's heuristic shade tool.
    palettes:
      neutral:
        '500': '#5C557F'
        description: Deep violet-tinted slate for structured, rich neutral scaling.
      brand:
        '500': '#FA7D52'
        description: Vivid carnival coral used for primary actions, focus indicators, and key states.
      danger:
        '500': '#E11D48'
      warning:
        '500': '#F59E0B'
      success:
        '500': '#10B981'
      info:
        '500': '#6366F1'
      accent:
        '500': '#B88AFF'
    colors:
      background:
        light: '#F4EAFE'
        dark: '#120E21'
      foreground:
        light: '#1B1830'
        dark: '#F4EAFE'
      card:
        light: '#FFFFFF'
        dark: '#1B1630'
      card-foreground:
        light: '#1B1830'
        dark: '#F4EAFE'
      popover:
        light: '#FFFFFF'
        dark: '#1B1630'
      popover-foreground:
        light: '#1B1830'
        dark: '#F4EAFE'
      primary:
        light: brand/700
        dark: brand/500
      primary-foreground:
        light: '#FFFFFF'
        dark: '#120E21'
      secondary:
        light: neutral/150
        dark: neutral/800
      secondary-foreground:
        light: neutral/900
        dark: neutral/100
      muted:
        light: neutral/150
        dark: neutral/800
      muted-foreground:
        light: neutral/700
        dark: neutral/400
      accent:
        light: accent/150
        dark: accent/800
      accent-foreground:
        light: accent/900
        dark: accent/100
      destructive:
        light: danger/600
        dark: danger/500
      destructive-foreground:
        light: '#FFFFFF'
        dark: '#120E21'
      border:
        light: neutral/200
        dark: neutral/800
      input:
        light: neutral/250
        dark: neutral/750
      ring:
        light: brand/500
        dark: brand/500
      chart-1:
        light: brand/500
        dark: brand/500
      chart-2:
        light: accent/500
        dark: accent/500
      chart-3:
        light: info/500
        dark: info/500
      chart-4:
        light: success/500
        dark: success/500
      chart-5:
        light: warning/500
        dark: warning/500
      sidebar:
        light: '#FFFFFF'
        dark: '#120E21'
      sidebar-foreground:
        light: neutral/800
        dark: neutral/100
      sidebar-primary:
        light: brand/700
        dark: brand/500
      sidebar-primary-foreground:
        light: '#FFFFFF'
        dark: '#120E21'
      sidebar-accent:
        light: accent/150
        dark: accent/800
      sidebar-accent-foreground:
        light: accent/900
        dark: accent/100
      sidebar-border:
        light: neutral/200
        dark: neutral/800
      sidebar-ring:
        light: brand/500
        dark: brand/500
    radius:
      base:
        value: 0.625rem
        description: Playful yet structured radius for card components and buttons.
    shadows:
      xs:
        value: 0 1px 2px rgba(27, 24, 48, 0.05)
      sm:
        value: 0 2px 4px rgba(27, 24, 48, 0.08)
      md:
        value: 0 4px 12px rgba(27, 24, 48, 0.12)
      lg:
        value: 0 12px 24px rgba(27, 24, 48, 0.16)
      xl:
        value: 0 20px 32px rgba(27, 24, 48, 0.2)
    gradients:
      brand_wash:
        value: 'linear-gradient(135deg, #FA7D52 0%, #B88AFF 100%)'
    fonts:
      sans:
        family: Source Serif 4
        description: Highly legible body text and structured tabular data
      display:
        family: Archivo
        description: Expressive headings and prominent labels
      mono:
        family: JetBrains Mono
        description: Developer and code metrics
    typography:
      hero:
        font: display
        size_px: 56
        line_height_px: 60
        weight: 700
        letter_spacing_em: -0.02
        transform: none
      title:
        font: display
        size_px: 36
        line_height_px: 42
        weight: 700
        letter_spacing_em: 0
        transform: none
      heading:
        font: display
        size_px: 24
        line_height_px: 32
        weight: 600
        letter_spacing_em: 0
        transform: none
      body:
        font: sans
        size_px: 15
        line_height_px: 22
        weight: 400
        letter_spacing_em: 0
        transform: none
      caption:
        font: sans
        size_px: 12
        line_height_px: 16
        weight: 400
        letter_spacing_em: 0
        transform: none
      label:
        font: sans
        size_px: 14
        line_height_px: 20
        weight: 500
        letter_spacing_em: 0
        transform: none
      overline:
        font: sans
        size_px: 11
        line_height_px: 14
        weight: 600
        letter_spacing_em: 0.08
        transform: uppercase
  style_guidelines:
    visual_direction:
      title: Visual Direction
      recommendations:
        - >-
          Combine thick, rounded violet borders with expressive coral accents to build an energetic
          yet highly organized tool interface.
        - >-
          Use the light lilac background to establish a cohesive canvas, allowing crisp white cards
          to stand out with deep violet shadows.
    hierarchy:
      title: Hierarchy
      recommendations:
        - >-
          Emphasize key interactive paths using solid coral fills, while preserving neutral
          violet-slate tones for utility items.
        - >-
          Reserve Space Grotesk exclusively for high-level page titles and metric callouts to
          maintain professional UI integrity.
    layout:
      title: Layout
      recommendations:
        - >-
          Anchor complex workflows with distinct white card modules that separate data controls from
          active data views.
    components:
      title: Components
      recommendations:
        - >-
          Ensure form inputs utilize subtle violet-tinted borders that shift to solid coral when
          active or focused.
        - >-
          Design status indicators and badges with high-contrast pill shapes using the semantic
          palette to maximize data readability.
    typography:
      title: Typography
      recommendations:
        - >-
          Apply subtle letter-spacing reductions to Space Grotesk titles to intensify their playful,
          geometric character.
    color_and_effects:
      title: Color & Effects
      recommendations:
        - >-
          Apply soft, colored drop shadows using the deep violet ink color to keep elevations
          feeling integrated with the background.
  quality_bar:
    title: Quality Bar
    checks:
      - id: contrast-compliance
        label: Contrast Compliance
        recommendation: >-
          Ensure all interactive coral elements achieve a minimum of 4.5:1 contrast against their
          corresponding backgrounds.
      - id: typography-distinction
        label: Typography Distinction
        recommendation: >-
          Verify that all numeric data and labels use Inter or JetBrains Mono rather than the
          decorative Space Grotesk.
      - id: consistent-border-radius
        label: Consistent Border Radius
        recommendation: >-
          Keep all active card surfaces and interactive buttons aligned strictly to the base
          0.625rem corner radius.
      - id: shadow-integration
        label: Shadow Integration
        recommendation: >-
          Avoid generic black shadows; verify all elevations use shadows tinted with the violet-ink
          neutral tone.
      - id: semantic-restraint
        label: Semantic Restraint
        recommendation: >-
          Restrict the coral brand color to core actions, using neutral violet tones for secondary
          elements to prevent interface exhaustion.
active_remix:
  mode: light
  brand: '#FA7D52'
  display_font: Archivo
  shape: system
  depth: system
  spacing: system
  spacing_value: null
craft: >
  # Craft (universal core + conditional craft)


  How to apply this design system well. These rules contain no brand look of their own — all

  per-system character comes from the tokens and taste notes above; this section only governs

  how they are composed. **Precedence:** the design system above is the authority on how things

  look — where its own notes conflict with a rule here, the design system wins. And the user's

  request is the authority on what the screen IS — notes above that describe the source

  product's screens (workspaces, dashboards, panels) are its aesthetic heritage, not an

  instruction to build that kind of screen.


  ## Universal — applies to every screen (screen-agnostic craft)


  - **Surface definition.** Every container is visually separable from what it sits on — at least
  one
    honest edge cue: a hairline border, a ≥4% tonal step from its parent, or a real shadow. Never a card
    whose fill matches its section with no border; never nested surfaces that dissolve together.
  - **Accent discipline.** The brand/primary color is a scalpel, not paint: spend it on the primary
    action, the active/selected/focused state, and at most **one** brand or data highlight per screen.
    Everything else rides neutral background / card / muted / border tokens. A screen flooded with brand
    color reads unfinished, not bold.
  - **Restraint ledger.** Beauty is also what you don't do: at most one glow and two gradient
  directions
    screen-wide; decoration only where content doesn't reach; no ornament between a heading and its own
    action. Every decorative element must answer "what does this make clearer or more felt?" — if the
    answer is "nothing," remove it.
  - **Type with intent.** The measured faces/scale are fixed; character comes from *usage*, and the
  move
    must fit the surface — a marketing page earns a dramatic display move; a working screen earns a
    crisp, tight, legible hierarchy at UI scale (display-hero type on a dense tool is a smell). Chrome
    and wayfinding are never display type; data numerals are tabular (mono or sans), never the
    decorative face. Headings stay roman — italics live as emphasis inside running text, not as
    display styling (unless the system's own type says otherwise).
  - **Anti-default.** If the screen could pass for a generic template with the colors swapped, it is
  not
    done. Make the brand unmistakable through the accent's *use*, the type, the radius + density, and
    **one** signature detail — never by importing another surface's clichés.
  - **Honest content.** Never invent proof — no made-up adoption counts, growth percentages,
    testimonials, client logos, or awards. Use the user's real content, a neutral placeholder, or
    leave the element out and let the layout carry it. Never hand-draw fake browser bars, phone
    frames, or editor chrome around content — show the content itself, or nothing.
  - **Interaction integrity.** Buttons, links, tabs, and nav labels never wrap to two lines; display
    headlines wrap cleanly, never clipping mid-word; nothing overflows horizontally at any width;
    keyboard focus gets an instant, clearly visible ring.
  - **Token fidelity.** Every design value comes from a token: colors, radii, shadows, and fonts
  from
    the system's variables — never a literal hex, a hand-picked shadow, or a substitute font. For a
    translucent or composited value (a scrim, a glow, a hairline over a fill), derive it from a token
    (an opacity modifier or color-mix), never a literal rgba. If the system specifies square corners and
    a hard shadow, the screen shows square corners and that hard shadow — not a rounded, soft substitute.

  ## Conditional — apply ONLY the layer that matches the screen the user asked for


  **First name the screen honestly from the user's prompt.** Then apply the matching guidance. Do
  not

  cross layers, and **do not add elements from a layer the screen doesn't call for** — a screen that
  is

  not a data view must not sprout KPI tiles, charts, filter bars, or data tables to satisfy a
  template.


  - **If it's a data / dashboard / admin / table view:** density done well (comfortable rows, tight
    control clusters, one spacing rhythm); a populated working state (real rows/cards, not empty feature
    boxes); tables with aligned tabular numerals, status as badges, row hover, one visible selected row,
    and control states that agree with the data shown. KPI tiles, *if the screen has them*, are
    value + label + delta. **At most one** chart, of a real metric for this domain, token-colored and
    axis-labeled — never a decorative sine wave or filler sparkline. Exactly one unambiguous primary
    action.

  - **If it's a focused task / tool / player / capture / monitor / form / wizard (not a data
  view):**
    the screen's real job dominates the frame; chrome recedes. Honor the screen's own nature — a player
    looks like a player, a monitor like a monitor, a form like a form — with the design system's color,
    type, radius, and depth applied to *those* elements. **No dashboard furniture**: no KPI tiles, no
    charts, no data tables, no filter chrome unless the task itself is about that data. Real-time or
    safety-critical readouts get calm, unambiguous, high-legibility treatment over decoration.

  - **If it's a marketing / landing surface:** editorial art direction belongs here — section rhythm
    (modulate surface temperature, density, and scale; one oversized moment; at least one full-bleed
    band) and considered visual treatments. Never put this on a working app screen.

  - **Mobile:** follow the platform's native idioms for the screen's type (e.g. an app screen:
  compact
    top bar, one focused column, a bottom tab bar, ≥44px targets, safe areas) — the same conditional
    rules above still decide what content belongs.

  ## Imagery (universal)


  - **Imagery is content, not decoration** on working screens: images are data (covers, products,
    avatars, places) in purposeful containers, one consistent treatment across siblings — never a lone
    photo floating in a box, never marketing's decorative fades on a work screen. When a moment needs
    atmosphere, build it from the token system (tinted panels, token gradients, geometry).
