# Daymark design handoff

Daymark is a personal spending dashboard for a South African customer. Lead with the selected period’s total and let customers trace that figure through spending over time, categories, and individual purchases. Use the product name in the shell and “Spending overview” as the page heading. Keep “Sample data” visible in the shell.

## Desktop layout

```text
┌────────────────┬─────────────────────────────────────────────────────────┐
│ Daymark        │ Spending insights                           Sample data │
│                ├─────────────────────────────────────────────────────────┤
│ Overview       │ Spending overview                          [ Oct 2026 ]│
│ Transactions   │ 1–31 October 2026                                       │
│                │                                                         │
│                │ [ Total spent      ] [ Purchases ] [ Top category    ]  │
│                │                                                         │
│                │ [ Spending over time           ] [ By category      ]  │
│                │ [    weekly bars on zero base  ] [ ranked amounts   ]  │
│                │ [ View weekly totals            ] [ and share bars   ]  │
│                │                                                         │
│ Demo customer  │ Transactions        [ Search merchants ] [ Category ]  │
│                │ Merchant             Category          Date      Amount │
└────────────────┴─────────────────────────────────────────────────────────┘
```

- Use a 236 px full-height white rail at desktop widths. Give the rail 20 px inline padding and the navigation rows a 44 px minimum height. Add working links to the dashboard and ledger sections.
- Use a 64 px header and center the content in a maximum 1320 px workspace with 32 px inline padding. At 1440 px, the content should feel aligned to the left of its workspace and retain room for date/amount columns.
- Use a 24 px gap between sections, 16–20 px between neighboring cards, and 20–24 px panel padding. The first row uses three columns with the first slightly larger. Use approximately 62:38 for the analytics row.
- Give the total the strongest typographic weight and use a white-on-blue treatment. Treat the previous-period comparison as contextual copy with explicit “more” or “less” wording. Keep other metrics on white.
- Make the trend a weekly vertical chart with a zero baseline, quiet gridlines and clear date buckets. A “View weekly totals” disclosure or directly visible exact values supports touch and keyboard users. Use percent-of-total fill bars for the category list. The labels and amounts should carry the meaning independently of color.
- Default ledger sort is most recent first. Right-align amounts and show two decimal places for each purchase. Use a labeled merchant search and labeled category select by the ledger title. Preserve selection in the control when the chart is used as a filter.

## Mobile layout

```text
┌───────────────────────────┐
│ Daymark        Sample data│
│ Overview     Transactions │
├───────────────────────────┤
│ Spending overview          │
│ 1–31 October 2026          │
│ [ Period                ▾ ]│
│ [ Total spent             ]│
│ [ Purchases ][ Top category]
│ [ Spending over time      ]│
│ [ By category             ]│
│ Transactions               │
│ [ Search merchants       ] │
│ [ Category              ▾ ]│
│ Merchant name       R 81.00│
│ Category · 23 Oct          │
└───────────────────────────┘
```

- Replace the rail with the compact header and section links at tablet/mobile widths. Use a single chart column below 900 px and 16 px page padding below 600 px. From 320 px, stack controls and allow the summary tiles to stack whenever values stop fitting.
- Keep merchant and amount visible together. If the table is reflowed into ledger rows, retain a meaningful merchant/date/category/amount reading order and exact accessible text. Use responsive labels or merge metadata into the merchant cell at narrow widths.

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
