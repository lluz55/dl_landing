---
type: Task
title: "Redesign Linear Precision"
description: "Aplicar design system inspirado em Linear.app: dark mode nativo, violeta como acento, tipografia comprimida, bordas sutis."
timestamp: 2026-07-12T18:00:00Z
status: completed
concept: frontend_architecture
---

# T7: Redesign Linear Precision

## Descrição

Redesign completo da interface usando o design system Linear Precision (definido em `DESIGN.md`): paleta escura nativa com violeta `#7170ff`, Inter Variable com OpenType `"cv01", "ss03"`, bordas semi-transparentes, sombra por luminância.

## Sub-tarefas

- [x] 7.1 Criar DESIGN.md com tokens do sistema Linear Precision
- [x] 7.2 Atualizar paleta de cores (light/dark) com tons Linear
- [x] 7.3 Migrar para Inter Variable com `font-feature-settings: "cv01", "ss03"`
- [x] 7.4 Redesign de cards com bordas sutis e hover accent
- [x] 7.5 Atualizar header com backdrop-filter e borda linear
- [x] 7.6 Substituir ícones de tema/view por SVGs minimalistas
- [x] 7.7 Aplicar escala de border-radius consistente (4/6/8/12/9999)
- [x] 7.8 Remover todos os gradientes do sistema

## Dependências

- DESIGN.md criado
- Conceito `frontend_architecture` lido

## Critérios de aceitação

- Sem gradientes em qualquer estado
- Dark mode usa `#08090a` como fundo base
- Violeta como única cor de acento
- Tipografia usa Inter Variable com `cv01`, `ss03`
- Cards têm hover com borda accent
- Responsivo mantido
