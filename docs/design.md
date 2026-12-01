# Randwise design handoff

Randwise is a personal spending dashboard for a South African customer. Lead with the selected period’s total and let customers trace that figure through spending over time, categories, and individual purchases. Use the product name in the shell and a first-name welcome as the Overview heading. Keep “Sample data” visible in the shell.

## Demo and optional welcome

- Open the sample dashboard directly for every visitor. **Personalise demo** opens the optional name form for a new profile, and **Restart** reopens it for a named profile. Save any submitted name locally for the Overview heading.
- On **Continue**, run a 6.5-second CSS sequence. Nine sample slips lift from mixed stacks and travel directly to the matching category trays. Each arrival increases its category’s running total. Once the last receipt lands, an ice-blue thumbs-up pulses once with rays around it and stays visible for about two seconds. Use actual amounts from the profile’s mock dataset. Allow **Back to demo** before submitting, and **Skip animation** after submitting. Reduced motion bypasses the sequence.
- The header’s **Restart** button uses a circular arrow on smaller screens. It returns to the welcome with the existing name prefilled and preserves the dataset, selected month, and filters. The dashboard reopens at Overview.
- The welcome and dashboard footers show **© 2026 Randwise** and **Created by Lance Roberts**. On phones, leave enough clearance below the footer for the dock and safe area.

## Desktop layout

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Randwise          [ Overview | Transactions ]         Sample data · Restart  │
│ ──────────────────────────────────────────────────────────────────────────   │
│ Welcome back, Nandi                                             [ Nov 2026 ] │
│ [ Total spent          ] [ Purchases           ] [ Top category           ]  │
│ [ Black Friday spending                                  View purchases  ]   │
│ [ Spending over time                          ] [ By category            ]   │
│ Transactions                             [ Search merchants ] [ Category ]   │
│ Merchant                          Category                 Date      Amount  │
│                         © 2026 Randwise · Created by Lance Roberts           │
└──────────────────────────────────────────────────────────────────────────────┘
```

- Use a persistent top bar with the product mark, centered Overview and Transactions links, the Sample data label, and the restart action. Highlight the current destination and keep the links at least 44 px tall.
- Align the header and main content in a workspace up to 1480 px wide, with 32 px inline padding.
- Use a 24 px gap between sections, 16–20 px between neighboring cards, and 20–24 px panel padding. The first row uses three columns with the first slightly larger. Use approximately 62:38 for the analytics row.
- Give the total the strongest typographic weight and use a white-on-blue treatment. Treat the previous-period comparison as contextual copy with explicit “more” or “less” wording. Keep other metrics on white.
- Use stacked weekly columns with a zero baseline, quiet gridlines, and a category key. A selected week shows exact category amounts and its total. Under **View weekly totals**, give each week a full-width button with a right-aligned amount and a visible selected state. Use percent-of-total bars in the monthly category list. Keep the labels and amounts available independently of colour.
- Default ledger sort is most recent first. Right-align amounts and show two decimal places for each purchase. Use a labeled merchant search and labeled category select by the ledger title. Preserve selection in the control when the chart is used as a filter.

## Phone layout

```text
┌────────────────────────────────┐  ┌────────────────────────────────┐
│ Randwise    Sample data    ↻   │  │ Randwise    Sample data    ↻   │
│ Welcome back, Nandi            │  │ Transactions                   │
│ [ Month                   ▾ ]  │  │ [ Month                   ▾ ]  │
│ [ Total spent               ]  │  │ [ Search merchants          ]  │
│ [ Purchases ][ Top category ]  │  │ [ Category                ▾ ]  │
│ Black Friday spending          │  │ Merchant name        R 81,00   │
│ Spending over time             │  │ Category · 23 Oct              │
│ By category                    │  │ [ Previous ]         [ Next ]  │
│ [ View transactions         ]  │  │                                │
│ © 2026 Randwise                │  │ © 2026 Randwise                │
│ Overview       Transactions    │  │ Overview       Transactions    │
└────────────────────────────────┘  └────────────────────────────────┘
```

- On phones up to 640 px, show one screen at a time with persistent bottom navigation. Preserve the selected month and ledger filters when switching screens.
- Use a centered, floating navy dock above the iPhone safe area. Expand the active destination into an ice-blue pill with its icon and label. Give the other destination an accessible icon and keep both tap targets at least 50 px tall. Use 48 px form controls. Keep merchant and amount together and place date and category beneath the merchant.
- On tablets, use the same top navigation with a stacked dashboard. On desktop, put the charts side by side above the full-width ledger.

## Visual tokens

| Role | Value |
| --- | --- |
| Header | White `#FFFFFF` with dark ink |
| Phone dock | Navy `#14394D` with an ice-blue active pill `#BDE9FB` |
| Workspace | Cool grey `#F4F7F9` |
| Surface | White `#FFFFFF` |
| Ink | `#172733`, muted `#50616E` |
| Accent | Blue `#006B98`, pale tint `#E8F4FA`, red detail `#DF243D` |
| Border | `#DCE5EB` |

Use a clean system sans stack, a responsive 30–44 px welcome heading, and tabular figures for currency. Apply 14–16 px radius to main panels and 8–10 px to controls. Keep shadows tight and subtle, with borders doing most of the grouping. Use blue for spending data, selection, and focus. Red accents the product mark, sample-data badge, and Black Friday spotlight. Give chart categories distinct colours, with an accompanying text key. The color direction draws on [Capitec’s public branding](https://www.capitecbank.co.za/). Use compact line icons as secondary cues paired with text.

## Behavior and acceptance

- Period changes update the date range, comparison, total, count, category amounts, chart and ledger together. Week, event date, category, and merchant filters affect the ledger. A week and an event date are alternative date filters. Selecting Black Friday opens the six purchases from 27 November and clears the other ledger filters. Display the result count, a clear filter action where appropriate, and a plain empty-state message.
- Category bars can filter the ledger through keyboard-operable buttons. Use a pressed state and visible selected styling, with a text label and amount. Keep focus on the selected button so filtering does not unexpectedly relocate the customer.
- Keep the weekly list and ledger usable if the chart fails. Offer **Reload Randwise** to recover the chart and **Reload to update** once a complete replacement release is available.
- Mark up labeled sections, semantic controls and table headers. Include a skip link, visible keyboard focus, and a polite announcement for result count changes. Ensure controls are at least 44 px tall and do not rely on hover to disclose financial values.
- Verify at 320, 768 and 1440 px. Check that no page-wide horizontal overflow appears and that all filters, navigation, chart values and empty-state actions work by keyboard.
