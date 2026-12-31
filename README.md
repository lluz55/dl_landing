# dl_landing

Vitrine dos projetos públicos de [Lucas Luz](https://github.com/lluz55). Os destaques dão acesso à documentação e aos aplicativos disponíveis. O catálogo reúne exemplos de uso, documentação e links para os repositórios.

## Desenvolvimento

Na raiz do projeto, execute `python3 -m http.server 8000 --bind 127.0.0.1` e abra http://127.0.0.1:8000. Para recarregar ao salvar, use `python3 serve.py --default-directory . --hot`.

## Prévia Material 3

A versão alternativa da vitrine fica em http://127.0.0.1:8000/m3.html ou, na versão publicada, em https://lluz55.github.io/dl_landing/m3.html. Ela usa Material 3 Expressivo, temas claro e escuro, cartas de projetos animadas, filtros por tipo, catálogo pesquisável, dock mobile e leitor de documentação. Para abrir já em um tema, use `?theme=light` ou `?theme=dark`.

A versão padrão continua sendo http://127.0.0.1:8000/ (`index.html`, `styles.css` e `app.js`). A prévia tem arquivos próprios (`m3.html`, `m3.css` e `m3.js`) e chave de tema separada, então não altera a preferência da versão padrão. Ela compartilha `projects.yaml`, `vendor/markdown-it.min.js` e a fonte variável Roboto Flex em `vendor/roboto-flex-latin.woff2` (licença em `vendor/roboto-flex.OFL.txt`).

## Atualizar o catálogo

Com a CLI do GitHub autenticada, execute `python3 update_projects.py`. O script consulta os repositórios públicos de lluz55 e atualiza o índice de documentação. Revise o diff antes de publicar.

- Edite summary, category, example e pageUrl em projects.yaml. O arquivo usa a sintaxe JSON, compatível com YAML.
- Adicione destaques em featured no app.js e em FEATURED no m3.js para a prévia.
- Os documentos externos são lidos do GitHub sob demanda. O README e o changelog desta vitrine são locais.

## Publicação

Sirva index.html, styles.css, app.js, projects.yaml, README.md e CHANGELOG.md junto com a pasta vendor no mesmo diretório. Para publicar também a prévia Material 3, inclua m3.html, m3.css e m3.js. O pacote Nix inclui todos esses arquivos. O leitor usa [markdown-it 15.3.0](https://github.com/markdown-it/markdown-it) com HTML bruto desativado. O navegador não precisa de credenciais.

## Área privada

O link de acesso abre um serviço separado do GitHub Pages. O proxy OAuth do GitHub valida a sessão em cada requisição. O servidor verifica a identidade do proprietário antes de mostrar o catálogo ou ler documentos. A sessão é compartilhada com o serviço de login da máquina.

A área privada usa a linguagem visual da prévia Material 3, com folha de estilos própria (`private/styles.css`), temas claro e escuro pelo seletor no cabeçalho e fonte Roboto Flex embutida na página. Ela não depende do CSS da vitrine pública e mantém a CSP sem scripts.

Mantenha o catálogo em `~/.config/dl-landing/catalog.json` com permissão 0600. Cada entrada tem o formato `[nomeDaPasta, descrição, possuiGitHub]`. Nunca copie esse arquivo ou documentos privados para o site público.

Instale `private/server.cjs`, `private/styles.css`, `vendor/markdown-it.min.js`, `vendor/roboto-flex-latin.woff2` e `vendor/roboto-flex.OFL.txt` juntos em um diretório fora do site (os arquivos ficam na raiz desse diretório). Execute com Node.js 22 ou superior como usuário dono dos projetos. O processo escuta no loopback, porta 4192. O proxy HTTPS deve remover o prefixo `/dl-landing` antes de encaminhar a requisição. O oauth2-proxy local na porta 4180 deve usar o provedor GitHub e restringir o acesso ao proprietário. Reinicie o serviço após editar o catálogo.
