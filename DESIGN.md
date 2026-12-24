# Design System — Linear Precision

> Inspirado em Linear.app. Escuro como canvas nativo, violeta como único acento, tipografia comprimida como identidade.

## 0. Research Log

- **Layer A:** soft-skill.md (premium/elegante)
- **Layer B:** references/design/linear.app.md (token source of truth)
- **Fonte base:** Inter Variable com `"cv01", "ss03"`
- **Mono:** JetBrains Mono (substitui Berkeley Mono)

## 1. Tokens Globais

### Cores — Modo Claro
```
--bg:             #f7f8f8
--surface:        #ffffff
--surface-2:      #f3f4f5
--border:         #e2e4e7
--text:           #171717
--text-muted:     #666666
--text-tertiary:  #8a8f98
--accent:         #5e6ad2
--accent-hover:   #7170ff
--accent-fg:      #ffffff
```

### Cores — Modo Escuro
```
--bg:             #08090a
--surface:        #0f1011
--surface-2:      #191a1b
--border:         rgba(255,255,255,0.08)
--border-subtle:  rgba(255,255,255,0.05)
--text:           #f7f8f8
--text-muted:     #8a8f98
--text-tertiary:  #62666d
--accent:         #7170ff
--accent-hover:   #828fff
--accent-fg:      #ffffff
```

### Tipografia
- **Família:** `Inter Variable`, fallback `system-ui, sans-serif`
- **Mono:** `JetBrains Mono`, fallback `monospace`
- **OpenType:** `font-feature-settings: "cv01", "ss03"` em todo texto Inter
- **Scale:** 48/32/24/20/16/14/12/11px
- **Pesos:** 400 (leitura), 510 (ênfase/default UI), 590 (títulos fortes)
- **Letter-spacing em display:** -1.056px (48px), -0.704px (32px), -0.288px (24px), normal (16px-)

### Espaçamento
- Base: 4px
- Escala: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 120
- Padding de seção: `py-24` a `py-40` (96px–160px)

### Cantos
- `4px`: badges, tags, inputs
- `6px`: botões, selects
- `8px`: cards, painéis, dropdowns
- `12px`: seções destacadas
- `9999px`: pills, chips
- `50%`: avatares, botões icônicos

### Sombras (dark mode)
- Elevação por luminância, não por drop shadow
- Nível base: `rgba(255,255,255,0.02)` bg + `rgba(255,255,255,0.08)` border
- Nível elevado: `rgba(255,255,255,0.04)` bg + `rgba(255,255,255,0.08)` border + `rgba(0,0,0,0.4) 0px 2px 4px`

## 2. Componentes

### Header
- Sticky, bg `var(--surface)`, bottom border `1px solid var(--border)`
- Logo com `var(--accent)` no dot
- Stats com accent no valor
- Theme/view toggle com estilo transparente

### Hero
- Padding vertical generoso (80px+)
- Eyebrow em accent, uppercase, tracking 0.2em
- H1 em 48px weight 510, letter-spacing -1.056px
- Lead em 18px weight 400, `var(--text-muted)`

### Cards
- Bg `var(--surface)`, border `1px solid var(--border)`, radius 8px
- Padding 20px
- Title em 16px weight 590
- Desc em 14px weight 400, `var(--text-muted)`
- Lang-tag com radius 4px, mono font, `var(--color)` inline
- Meta em 12px, opacity .5

### Filters Panel
- Sticky, bg `var(--surface)`, border-radius 8px, border `1px solid var(--border)`
- Labels uppercase 11px weight 590
- Inputs sem border, bg `var(--surface-2)`, radius 6px
- Focus ring 2px `var(--accent)`

### Botões
- Radius 6px, bg `var(--surface)`, border `1px solid var(--border)`
- Hover: bg `var(--surface-2)`, accent text
- Primary (accent): bg `var(--accent)`, fg `var(--accent-fg)`

## 3. Anti-padrões

- Sem gradientes
- Sem box-shadow pesado (>0.1 opacity)
- Sem pure white `#ffffff` em modo escuro (usar `#f7f8f8`)
- Sem tracking positivo em display
- Sem border-radius >12px exceto em pills
- Sem weight 700+ (máximo 590)

## 4. Comportamento Responsivo

- Mobile: single column, `px-4`
- Tablet (768px+): duas colunas no grid, header compacto
- Desktop (1024px+): três colunas, layout completo
- Filters viram drawer em mobile (<768px)
