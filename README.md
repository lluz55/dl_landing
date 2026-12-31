# dl_landing

Vitrine dos projetos públicos de [Lucas Luz](https://github.com/lluz55). Os destaques têm simulações locais com dados fictícios. O catálogo reúne exemplos de uso, documentação e links para os repositórios.

## Desenvolvimento

Na raiz do projeto, execute `python3 -m http.server 8000 --bind 127.0.0.1` e abra http://127.0.0.1:8000. Para recarregar ao salvar, use `python3 serve.py --default-directory . --hot`.

## Atualizar o catálogo

Com a CLI do GitHub autenticada, execute `python3 update_projects.py`. O script consulta os repositórios públicos de lluz55 e atualiza o índice de documentação. Revise o diff antes de publicar.

- Edite summary, category, example e pageUrl em projects.yaml. O arquivo usa a sintaxe JSON, compatível com YAML.
- Adicione destaques em demos e preview no app.js.
- Os documentos externos são lidos do GitHub sob demanda. O README e o changelog desta vitrine são locais.

## Publicação

Sirva index.html, styles.css, app.js, projects.yaml, README.md e CHANGELOG.md no mesmo diretório. O pacote Nix inclui esses arquivos. O navegador não precisa de credenciais.
