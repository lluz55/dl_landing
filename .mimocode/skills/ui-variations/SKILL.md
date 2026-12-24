---
name: ui-variations
description: Create and iterate on UI design variations with fixed dimensions and project design tokens
---

# UI Variations

Structured workflow for creating and iterating on UI component design variations.

## When to use

- User asks for "variações", "variações de card", "design variations"
- Creating showcase/test screens for UI components
- Iterating on visual design based on user feedback
- Exploring multiple design options for a component

## Procedure

### Step 1: Understand requirements

- What component is being designed? (card, button, modal, etc.)
- What are the fixed dimensions? (width × height)
- What design tokens to use? (colors, spacing, typography)
- How many variations? (default: 5)

### Step 2: Create showcase screen

1. Create a new file: `lib/presentation/screens/<component>_design_variations.dart`
2. Use `InteractiveViewer` for zoom/pan (standard pattern)
3. Add reset-zoom button in AppBar
4. Create variations with **fixed card height** (never expand to fill)
5. Use project design tokens:
   - `AppColors.*` for colors
   - `AppSpacing.*` for spacing
   - `AppBorderRadius.*` for border radius
   - `CategoryConfig.getConfig(category.toKey())` for category colors/icons

### Step 3: Run analysis

```bash
nix develop -c flutter analyze <file> 2>&1 | tail -10
```

Fix any errors before presenting to user.

### Step 4: Present and iterate

Present variations to user. Common feedback patterns:
- "Aumente proporcionalmente o tamanho" → scale font/icon sizes
- "Reduza o tamanho" → decrease padding/font sizes
- "Altere cores" → apply category/theme colors
- "Mantenha o compacto" → keep one variation, iterate on others

### Step 5: Finalize

When user selects a variation:
1. Extract the selected design
2. Clean up showcase file (optional: delete)
3. Apply the design to the actual component
4. Run full analysis and tests

## Key Rules

- **Fixed card height**: Never let cards expand to fill container. Use explicit height (e.g., 120px, 140px).
- **Use `withValues(alpha:)` not `withOpacity()`**: Deprecated in Flutter.
- **Import `displayName`**: Extension lives in `lib/presentation/widgets/common/category_badge.dart`
- **Mock data pattern**: Use local `_MockCard` classes, not game models
- **Category colors**: `CategoryConfig.getConfig(category.toKey()).color`

## Output

- Showcase file with N variations
- Analysis passing with no errors
- Summary of variations for user to review
