# Histórico de alterações

## Vitrine em Material 3

- O frontend Material 3 Expressivo passa a ser a página inicial (`index.html`, `styles.css` e `app.js`), com temas claro e escuro, cartões animados, filtros, catálogo pesquisável, dock mobile e leitor de documentação.
- A preferência de tema passa a usar `dl_landing.theme` e migra automaticamente a escolha feita na prévia (`dl_landing_m3.theme`) ou na versão anterior.
- O antigo endereço `/m3.html` redireciona para a página inicial, preservando parâmetros e âncoras.

## Área privada em Material 3

- A área privada foi redesenhada com a linguagem da prévia Material 3 Expressivo: cabeçalho flutuante, hero com resumo do acervo, cartões coloridos por projeto, leitor de documentos e rodapé, com temas claro e escuro.
- A folha de estilos própria (`private/styles.css`) não depende do CSS da vitrine pública. A fonte Roboto Flex é embutida na página, mantendo a CSP sem scripts e sem recursos externos.
- O seletor de tema e os links de documentos funcionam também quando o serviço é acessado diretamente sob `/dl-landing`; a escolha de tema continua salva em cookie.

## Prévia Material 3

- Nova versão alternativa da vitrine em `m3.html`, com Material 3 Expressivo, temas claro e escuro, cartas animadas, filtros, catálogo pesquisável, dock mobile e leitor de documentação.
- A versão padrão em `index.html` permanece inalterada. A prévia usa arquivos, tokens e chave de tema próprios, além da fonte Roboto Flex localizada em `vendor/`.

## Contraste do tema escuro

- Nova paleta em grafite, com títulos claros, ilustração adaptada e realce de botões e blocos de código.

## Área privada

- Acesso pelo GitHub em uma área separada, com verificação da sessão para cada documento.

## Modo noturno

- A vitrine e a documentação seguem o tema do sistema até você escolher outro pelo botão no cabeçalho. A preferência fica salva no navegador.

## Atualização da documentação

- Renderização de Markdown com tabelas, listas, imagens, links e blocos de código.
- Remoção das simulações. Os links dos aplicativos ficam diretamente nos cartões.

## Vitrine inicial

### Vitrine

- Seis demonstrações interativas com dados de exemplo.
- Busca no catálogo, filtros nos destaques e identificação de forks.
- Exemplos de uso e links para os aplicativos publicados.

### Documentação

- Leitor de README, changelog, licença e guias disponíveis na raiz dos repositórios.
- Acesso às versões publicadas e ao histórico de commits.
- Índice de documentos atualizado junto com o catálogo do GitHub.
