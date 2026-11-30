# Randwise design handoff

Randwise is a personal spending dashboard for a South African customer. Lead with the selected period’s total and let customers trace that figure through spending over time, categories, and individual purchases. Use the product name in the shell and a first-name welcome as the Overview heading. Keep “Sample data” visible in the shell.

## Desktop layout

```text
┌─────────────────────────────────────────────────────────────────────┐
│ Randwise              [ Overview | Transactions ]        Sample data │
├─────────────────────────────────────────────────────────────────────┤
│ Welcome back, Nandi                                     [ Oct 2026 ] │
│ [ Total spent       ] [ Purchases        ] [ Top category         ] │
│                                                                     │
│ [ Spending over time                   ] [ By category            ] │
│                                                                     │
│ Transactions                    [ Search merchants ] [ Category ] │
│ Merchant                       Category             Date     Amount │
└─────────────────────────────────────────────────────────────────────┘
```

- Use a persistent top bar with the product mark, centered Overview and Transactions links, and the Sample data label. Highlight the current destination and keep the links at least 44 px tall.
- Align the header and main content in a workspace up to 1480 px wide, with 32 px inline padding.
- Use a 24 px gap between sections, 16–20 px between neighboring cards, and 20–24 px panel padding. The first row uses three columns with the first slightly larger. Use approximately 62:38 for the analytics row.
- Give the total the strongest typographic weight and use a white-on-blue treatment. Treat the previous-period comparison as contextual copy with explicit “more” or “less” wording. Keep other metrics on white.
- Make the trend a weekly vertical chart with a zero baseline, quiet gridlines and clear date buckets. A “View weekly totals” disclosure or directly visible exact values supports touch and keyboard users. Use percent-of-total fill bars for the category list. The labels and amounts should carry the meaning independently of color.
- Default ledger sort is most recent first. Right-align amounts and show two decimal places for each purchase. Use a labeled merchant search and labeled category select by the ledger title. Preserve selection in the control when the chart is used as a filter.

## Phone layout

```text
┌───────────────────────────┐  ┌───────────────────────────┐
│ Randwise       Sample data │  │ Randwise       Sample data │
│ Welcome back, Nandi         │  │ Transactions              │
│ [ Month                ▾ ]│  │ [ Month                ▾ ]│
│ [ Total spent            ]│  │ [ Search merchants      ] │
│ [ Purchases ][Top category]  │ [ Category             ▾ ]│
│ Spending over time        │  │ Merchant name       R81,00│
│ By category               │  │ Category · 23 Oct         │
│ [ View transactions      ]│  │ [ Previous ]      [ Next ]│
├───────────────────────────┤  ├───────────────────────────┤
│ Overview     Transactions │  │ Overview     Transactions │
└───────────────────────────┘  └───────────────────────────┘
```

- On phones up to 640 px, show one screen at a time with persistent bottom navigation. Preserve the selected month and ledger filters when switching screens.
- Use equal-width bottom destinations with centered labels, at least 52 px of tap height, and padding for iPhone safe areas. Use 48 px form controls. Keep merchant and amount together and place date and category beneath the merchant.
- On tablets, use the same top navigation with a stacked dashboard. On desktop, put the charts side by side above the full-width ledger.

## Visual tokens

| Role | Value |
| --- | --- |
| Sidebar | White `#FFFFFF` with dark ink |
| Workspace | Cool grey `#F4F7F9` |
| Surface | White `#FFFFFF` |
| Ink | `#172733`, muted `#50616E` |
| Accent | Blue `#006B98`, pale tint `#E8F4FA`, red detail `#DF243D` |
| Border | `#DCE5EB` |

Use a clean system sans stack, a 34–38 px desktop page title, 29–32 px on mobile, and tabular figures for currency. Apply 14–16 px radius to main panels and 8–10 px to controls. Keep shadows tight and subtle, with borders doing most of the grouping. Use blue for spending data, selection, and focus. Red is a visual accent in the product mark and sample-data badge. The color direction draws on [Capitec’s public branding](https://www.capitecbank.co.za/). Use compact line icons as secondary cues paired with text.

## Behavior and acceptance

- Period changes update the date range, comparison, total, count, category amounts, chart and ledger together. Category and merchant filters affect only the ledger. Display the result count, a clear filter action where appropriate, and a plain empty-state message.
- Category bars can filter the ledger through keyboard-operable buttons. Use a pressed state and visible selected styling, with a text label and amount. Keep focus on the selected button so filtering does not unexpectedly relocate the customer.
- Mark up labeled sections, semantic controls and table headers. Include a skip link, visible keyboard focus, and a polite announcement for result count changes. Ensure controls are at least 44 px tall and do not rely on hover to disclose financial values.
- Verify at 320, 768 and 1440 px. Check that no page-wide horizontal overflow appears and that all filters, navigation, chart values and empty-state actions work by keyboard.
