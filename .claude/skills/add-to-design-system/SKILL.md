---
name: add-to-design-system
description: Add a component to the /design-system page. Use when the user asks to showcase a new component, utility or hook in the design system documentation. Handles the section JSX, sidebar entry, props table, and scroll detection.
---

# Add Component to Design System

When the user asks to add a component (or utility/hook) to the design system page, follow this checklist **exactly** and in order.

## Files to modify

| File | What to change |
|------|---------------|
| `src/pages/design-system/DesignSystem.jsx` | Add the showcase section with demos, variants, and props table |
| `src/components/layout/DesignSystemSidebar/DesignSystemSidebar.jsx` | Add the subsection entry to the `sections` array |

## Step 1 — Read the component source

Before writing anything, **read the actual component file** to understand:
- All props it accepts (with types and defaults)
- All variants / values each prop supports
- Subcomponents (e.g. `Component.Header`, `Component.Body`)
- Any associated hooks

## Step 2 — Choose the parent section

Decide which top-level section the entry belongs to:

| Section ID | Label | Use for |
|-----------|-------|---------|
| `components` | Componentes | UI components (Button, Card, Modal, etc.) |
| `utilities` | Utilidades | Formatter functions, helper hooks, non-visual utilities |

## Step 3 — Add the sidebar entry

Open `src/components/layout/DesignSystemSidebar/DesignSystemSidebar.jsx`.

In the `sections` array, find the parent section object and add a new entry to its `subsections` array:

```js
{ id: 'ds-component-{kebab-name}', label: '{ComponentName}' }
```

**Rules:**
- `id` is always `ds-component-` + the component name in **kebab-case lowercase** (e.g. `ds-component-statusbadge`, `ds-component-filtertoolbar`, `ds-component-formatters`)
- `label` is the component's **PascalCase display name** (e.g. `StatusBadge`, `FilterToolbar`)
- Insert in **logical order** within existing subsections (layout first, then forms, then feedback, etc.)
- If a new lucide icon import is needed for a new top-level section, add it to the import statement

**Scroll detection works automatically** — the sidebar's `useEffect` iterates over the `sections` array and matches `document.getElementById(sub.id)` to determine the active section. As long as the `id` in the sidebar matches the `id` attribute on the DOM element in `DesignSystem.jsx`, highlighting will work.

## Step 4 — Add the showcase section in DesignSystem.jsx

Open `src/pages/design-system/DesignSystem.jsx`.

### 4a. Add imports

At the top of the file, add the component import and any lucide icons needed for the demos.

### 4b. Add state (if needed)

If the component is interactive (modals, form fields, toggles), add `useState` declarations inside the `DesignSystem` function, grouped with the existing state variables.

### 4c. Add the section JSX

Inside the `<section id="components">` (or `<section id="utilities">`), add a new `div.ds-component` block. The **`id` must match exactly** the sidebar entry id from Step 3.

**Mandatory structure:**

```jsx
{/* ComponentName */}
<div className="ds-component" id="ds-component-{kebab-name}">
  <h3 className="ds-component__title">ComponentName</h3>
  <p className="ds-component__description">
    Brief description of the component's purpose and capabilities.
  </p>

  {/* Variants / demos grid */}
  <div className="ds-component__grid">
    {/* One Card per variant group */}
    <Card>
      <h4 className="ds-component__subtitle">Variant Group Name</h4>
      <p className="ds-component__note">variant values listed</p>
      <div className="ds-component__row">
        {/* Live demo instances */}
      </div>
    </Card>
    {/* ... more Cards for each variant group */}
  </div>

  {/* Props table */}
  <div className="ds-component__props">
    <h4 className="ds-component__subtitle">Props</h4>
    <table className="ds-props-table">
      <thead>
        <tr>
          <th>Prop</th>
          <th>Tipo</th>
          <th>Default</th>
          <th>Descripción</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>propName</td><td>type</td><td>default</td><td>Description</td></tr>
        {/* ... one row per prop */}
      </tbody>
    </table>
  </div>
</div>
```

### Layout CSS classes reference

| Class | Purpose |
|-------|---------|
| `ds-component__grid` | Responsive grid: 1 col → 2 cols → 3 cols (mobile → tablet → desktop) |
| `ds-component__stack` | Vertical stack of full-width cards (use for wide components like Table, FilterToolbar) |
| `ds-component__card--full` | Makes a Card span full grid width |
| `ds-component__row` | Horizontal flex row for inline demos |
| `ds-component__row--align-center` | Vertically centers items in a row |
| `ds-component__demo` | Neutral background wrapper for component previews |
| `ds-component__demo--no-padding` | Remove demo padding (for Table, FilterToolbar that have own padding) |
| `ds-component__subtitle` | Section subtitle inside a card (h4) |
| `ds-component__note` | Small gray text for variant labels |
| `ds-props-table` | Styled props reference table |

## Step 5 — Verify completeness

After implementing, verify the following checklist:

- [ ] **Every prop** the component accepts is shown in at least one demo instance
- [ ] **Every variant/value** for enum-type props is demonstrated (e.g. all colors, all sizes)
- [ ] **Edge cases** are shown: disabled state, empty state, with/without optional props
- [ ] **Props table** lists ALL props with correct types, defaults, and descriptions
- [ ] **Subcomponents** (if any) have their own reference table
- [ ] **Associated hooks** (if any) have their API documented in a separate table
- [ ] **Import path** is shown if the component uses a non-obvious import pattern
- [ ] The `id` on the `div.ds-component` matches the sidebar `subsections` entry id
- [ ] The component is importable and doesn't cause build errors

## Step 6 — Test

Run `npm run dev` to verify:
1. The page renders without errors
2. The new section appears in the sidebar
3. Clicking the sidebar item scrolls to the section
4. Scrolling to the section highlights the sidebar item
5. All interactive demos work (buttons click, modals open, etc.)

## Examples of existing patterns

### Simple component (StatusBadge)
- Grid layout with Cards grouping related variants
- Shows business variants, category variants, and direct color variants
- Props table + variant mapping table

### Interactive component (Modal)
- State variables for each modal demo
- Shows basic, form, confirmation, and size variants
- Subcomponents table (Modal.Header, Modal.Title, Modal.Body, Modal.Footer)

### Complex component with sub-tables (Table)
- Uses a separate `TableShowcase` helper component to encapsulate demo state
- `ds-component__stack` layout for full-width demos
- Three reference tables: main props, column config, and useTableSort hook

### Utility function (Formatters)
- Lives inside `<section id="utilities">`
- Shows input → output examples with `ds-formatter-example` classes
- API table instead of Props table
- Import path shown at the bottom

## Important notes

- **Always use the project's own design system components** (Card, Button, etc.) in demos — never raw HTML
- **All text in Spanish** — labels, descriptions, notes, prop descriptions
- **Number formatting** uses `$fontfamily-highlight` (Roboto) — add `style={{ fontFamily: 'Roboto, sans-serif' }}` for numeric demos
- If the component requires **mock data** (like Table), define it as a `const` outside the component function
- If the component needs **complex demo logic**, extract a helper component (like `TableShowcase`) to keep `DesignSystem` clean
