---
type: Task
title: "Favoritos e README"
description: "Adicionar favoritos persistentes, visualização de README e detalhes aprimorados nos cards."
timestamp: 2026-07-12T00:00:00Z
status: completed
concept: frontend_architecture
---

# T6: Favoritos e README

## Descrição

Novas funcionalidades de interação do usuário: marcar projetos como favoritos (persistidos em localStorage), visualizar README no painel de detalhes e mostrar mais informações nos cards.

## Sub-tarefas

- [x] 6.1 Sistema de favoritos com toggle (estrela) e persistência localStorage
- [x] 6.2 Seção "Favoritos" no topo da grade quando houver favoritos
- [x] 6.3 Botão "Ver README" no painel de detalhes com fetch lazy
- [x] 6.4 Renderizador markdown leve (headings, bold, code, links, listas)
- [x] 6.5 Cards/list com mais detalhes (stars, forks, data, todas linguagens)

## Dependências

- Requer acesso a `app.js` e `styles.css`
- Conceito `frontend_architecture` deve ser lido

## Critérios de aceitação

- Estrela clicável em cards, list items e detalhes
- Favoritos persistem após recarregar a página
- Seção "Favoritos" aparece no topo quando ≥1 favorito
- README carregado sob demanda (fetch), cacheado na sessão
- Markdown renderizado de forma segura (escapado)
- Novos campos visíveis nos cards sem quebrar layout