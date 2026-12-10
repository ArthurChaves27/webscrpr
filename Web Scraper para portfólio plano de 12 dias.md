# Web Scraper para portfólio: plano de 12 dias (1 a 2 horas por dia)

Versão enxuta do Projeto 2, em JavaScript, pensada para terminar em cerca de 2 semanas e render um repositório publicável. Cada dia tem tarefas pequenas e uma condição clara de «pronto».

**Resultado final:** um scraper que busca vagas remotas de tecnologia no Remotive todo dia, guarda o histórico em SQLite, detecta as tecnologias mais pedidas e publica um relatório diário (vagas novas, ranking de tecnologias e tendência) em uma página do GitHub Pages, tudo rodando sozinho no GitHub Actions.

**Stack:** Node.js 20+, API pública do Remotive, Cheerio, better-sqlite3, Zod, Pino, GitHub Actions e GitHub Pages. Opcionais no fim: Nodemailer e MJML.

**Fica de fora de propósito:** Playwright, filas, Postgres, Docker, proxies e evasão de bloqueio.

**Fonte de dados:** nos dias 1 a 3 você treina scraping de HTML em books.toscrape.com, um site feito para isso. Do dia 4 em diante a fonte real é a API pública de vagas do Remotive (remotive.com/api/remote-jobs). Como ela já entrega JSON, o Cheerio volta no dia 5 para ler a descrição de cada vaga, que vem em HTML, e extrair as tecnologias citadas.

**Regras do Remotive (confirme sempre na documentação oficial, github.com/remotive-com/remote-jobs-api):** credite o Remotive e linke cada vaga para a página original; as vagas chegam com 24 horas de atraso; mais de 2 requisições por minuto são bloqueadas; não envie as vagas para outros sites de vagas nem use a listagem para coletar e-mails ou cadastros. Por cautela, no seu relatório mostre só título, empresa, categoria e o link da vaga, sem republicar a descrição completa.

**Como usar o plano:** se um dia render menos, empurre o que sobrar para o próximo. Se terminar cedo, não adiante: revise e escreva o que aprendeu em `NOTAS.md`.

## Dia 1: Preparar o ambiente e entender o HTML

**Tempo:** cerca de 1h30

**Estudar:**

- Estrutura básica de HTML: tags, atributos, classes e ids (MDN: developer.mozilla.org, seção «HTML basics»)
- Seletores CSS: tag, `.classe`, `#id`, descendente (`a b`) e filho (`a > b`)

**Tarefas:**

1. Instale o Node 20 ou superior e confirme com `node -v`.
2. Crie a pasta do projeto, rode `npm init -y` e `git init`.
3. Crie o repositório no GitHub e faça o primeiro commit (só com `package.json` e um `README.md` vazio).
4. Abra books.toscrape.com, aperte F12 e explore a aba Elements. Passe o mouse sobre um livro e veja qual tag e classe o envolve.
5. No Console do navegador, teste `document.querySelectorAll('article.product_pod h3 a')` e veja quantos elementos retorna.
6. Leia `books.toscrape.com/robots.txt` (se existir) e anote em `NOTAS.md` o que ele permite.

**Pronto quando:** repositório criado e você consegue selecionar os 20 títulos de livros pelo Console do navegador.

## Dia 2: Primeira requisição e primeiro Cheerio

**Tempo:** cerca de 1h30

**Estudar:**

- `fetch` e `async/await` no Node (MDN: «Using fetch» e «async function»)
- Introdução do Cheerio: cheerio.js.org, páginas «Quick start» e «Loading»

**Tarefas:**

1. Rode `npm install cheerio`.
2. Crie `scrape.js` com `"type": "module"` no `package.json`.
3. Faça `fetch` da home de books.toscrape.com e imprima o tamanho do HTML recebido.
4. Carregue o HTML com `cheerio.load` e selecione os títulos com o mesmo seletor que você testou no dia anterior.
5. Imprima os 20 títulos no terminal.
6. Defina um cabeçalho `User-Agent` identificável nas requisições (por exemplo o nome do projeto e seu e-mail).

**Pronto quando:** `node scrape.js` imprime os 20 títulos da primeira página.

## Dia 3: Extrair mais campos e percorrer páginas

**Tempo:** cerca de 1h30

**Estudar:**

- Como pegar atributos e texto no Cheerio (`.text()`, `.attr()`)
- Como resolver URLs relativas (`new URL(href, base)`)

**Tarefas:**

1. Extraia, para cada livro: título (atributo `title` do link), preço, disponibilidade e URL completa.
2. Converta o preço de texto para número (remova o símbolo da moeda e use `parseFloat`).
3. Coloque a extração em uma função `parseListPage(html)` que recebe o HTML e devolve uma lista de objetos.
4. Descubra o link «next» no final da página e percorra todas as páginas em um laço.
5. Adicione uma espera de 1 segundo entre as requisições (uma função `sleep(ms)`).
6. Salve o resultado completo em `data.json` com `fs.writeFileSync`.

**Pronto quando:** `data.json` contém todos os 1000 livros do site, cada um com título, preço, disponibilidade e URL.

## Dia 4: Conhecer a API do Remotive e os termos de uso

**Tempo:** cerca de 1h30

**Estudar:**

- Como ler JSON: `res.json()` no `fetch` e, opcionalmente, a ferramenta `jq` para explorar respostas no terminal
- README da API: github.com/remotive-com/remote-jobs-api (endpoint, parâmetros, limites e termos)
- Por que preferir uma API oficial a raspar HTML: formato estável, regras claras e menos risco

**Tarefas:**

1. Leia o README e os termos. Anote em `NOTAS.md` o endpoint, os parâmetros (`category`, `search`, `company_name`, `limit`) e as regras de uso (crédito, atraso de 24 horas, limite de requisições, proibições).
2. Rode `curl 'https://remotive.com/api/remote-jobs?limit=1'` e leia a resposta para ver o formato real.
3. Abra `https://remotive.com/api/remote-jobs/categories`, anote as categorias e escolha uma (sugestão: `software-dev`).
4. Salve uma resposta com 20 vagas em `fixtures/vagas.json`, usando uma única requisição (`?category=software-dev&limit=20`). Ela será a base dos seus testes e evita bater na API durante o desenvolvimento.
5. Liste em `NOTAS.md` os campos que existem na resposta real. Em geral há título, empresa, categoria, tipo de contrato, data de publicação, localização exigida, salário, tags e descrição em HTML, mas confirme os nomes exatos.
6. Abra a descrição de duas vagas e observe o HTML: parágrafos, listas, links e negrito.
7. Decida quais campos você vai guardar e escreva a lista em `NOTAS.md`.

**Pronto quando:** `NOTAS.md` tem as regras de uso e os campos reais, e `fixtures/vagas.json` está salvo.

## Dia 5: Buscar as vagas e extrair tecnologias com Cheerio

**Tempo:** cerca de 2h

**Estudar:**

- `URLSearchParams` para montar a URL com parâmetros
- Cheerio aplicado a um trecho de HTML (`cheerio.load(html)` e `.text()`), o mesmo que você usou nos dias 2 e 3
- Expressões regulares com limites de palavra (`\b`) e por que `Java` não pode casar com `JavaScript`

**Tarefas:**

1. Crie `src/api.js` com `fetchJobs({ category, limit })`: monta a URL, faz `fetch` com `User-Agent` identificável, confere `res.ok` e devolve a lista de vagas (veja na sua fixture em qual chave a lista vem).
2. Escreva `normalizeJob(raw)` que converte a vaga da API para o seu formato interno, com os campos que você escolheu, a data em ISO e o texto do salário limpo.
3. Crie `src/tech.js` com uma lista de cerca de 40 tecnologias, cada uma com seus nomes alternativos (por exemplo JavaScript: `javascript`, `js`; Node.js: `node.js`, `nodejs`; PostgreSQL: `postgres`, `postgresql`).
4. Escreva `htmlToText(html)` com Cheerio: carrega o HTML, devolve só o texto e normaliza espaços e quebras de linha.
5. Escreva `detectTech(text)` que devolve a lista de tecnologias distintas encontradas, usando regex com `\b` e sem diferenciar maiúsculas de minúsculas. Trate à parte os nomes ambíguos (`Go`, `R`, `C`, `C++`, `C#`, `.NET`): por exemplo, aceite `Go` só como `golang` ou perto de palavras como `developer` e `engineer`.
6. Crie `src/run.js` que lê `fixtures/vagas.json` (não a rede), normaliza as vagas e imprime título, empresa e tecnologias detectadas.
7. Depois que funcionar com a fixture, rode uma única vez contra a API real e compare.

**Pronto quando:** `node src/run.js` imprime as vagas com as tecnologias detectadas, e `Java` e `JavaScript` não se confundem.

## Dia 6: Banco de dados SQLite

**Tempo:** cerca de 1h30

**Estudar:**

- SQL básico: `CREATE TABLE`, `INSERT`, `SELECT`, `PRIMARY KEY`, `UNIQUE`, `JOIN` (sqlitetutorial.net)
- Documentação do `better-sqlite3`
- Modelagem: o que muda (a vaga) e o que se repete (ela aparecer em cada dia)

**Tarefas:**

1. Rode `npm install better-sqlite3`.
2. Crie `src/db.js` que abre `data.db` e cria as tabelas: `jobs` (id da vaga no Remotive como chave primária, URL, título, empresa, categoria, tipo, localização, salário, data de publicação e `first_seen`), `job_seen` (id da vaga e data em que ela apareceu, com `UNIQUE` nos dois campos), `job_tech` (id da vaga e tecnologia) e `runs` (data e hora da execução, total de vagas e vagas novas).
3. Escreva `saveJobs(jobs)` que faz upsert em `jobs` (`INSERT ... ON CONFLICT DO UPDATE`), grava uma linha por vaga em `job_seen` com a data de hoje e regrava as tecnologias da vaga em `job_tech`.
4. Guarde o texto da descrição apenas se precisar dele nos testes. Para o relatório bastam as tecnologias detectadas.
5. Registre cada execução em `runs`.
6. Rode o scraper duas vezes no mesmo dia e confirme com `sqlite3 data.db` que não há vagas duplicadas e que `job_seen` tem uma linha por vaga e por dia.
7. Adicione `data.db` ao `.gitignore` por enquanto.

**Pronto quando:** duas execuções no mesmo dia não duplicam nada, e você consegue consultar quantas vagas são novas hoje.

## Dia 7: Cache, limite de requisições e boas maneiras

**Tempo:** cerca de 1h30

**Estudar:**

- Cache de respostas e quando reutilizá-las
- Retry com backoff exponencial e quando não tentar de novo
- Regras do Remotive: limite de 2 requisições por minuto e vagas atrasadas em 24 horas

**Tarefas:**

1. Implemente um cache em disco: guarde a resposta JSON em `.cache/` com o hash da URL como nome de arquivo (módulo `crypto`, SHA-256).
2. Reutilize o cache se o arquivo tem menos de X minutos (variável de ambiente `CACHE_MINUTES`, padrão 60). Como as vagas têm 24 horas de atraso, buscar mais de uma vez por dia não traz dado novo.
3. Adicione a opção `--no-cache` para forçar a busca.
4. Crie uma trava de intervalo: guarde o horário da última requisição em `.cache/last-request` e espere o necessário para nunca passar de 2 por minuto.
5. Implemente retry com até 3 tentativas e espera crescente (1s, 2s, 4s) para erros 5xx e de rede.
6. Pare imediatamente, sem retry, em respostas 403 e 429, e mostre uma mensagem explicando que a API pediu para parar.
7. Faça commit.

**Pronto quando:** rodar duas vezes seguidas faz uma única requisição, e um erro 5xx simulado aciona o retry.

## Dia 8: Validação e logs

**Tempo:** cerca de 1h30

**Estudar:**

- Zod: zod.dev, página "Basic usage"
- Pino: getpino.io, níveis de log

**Tarefas:**

1. Rode `npm install zod pino`.
2. Crie um schema Zod para a vaga normalizada: id e URL obrigatórios, título e empresa não vazios, data em formato válido, lista de tecnologias como array de strings. Campos como salário podem ser opcionais.
3. Valide cada vaga. As inválidas vão para o log como `warn` e são descartadas, sem derrubar o programa.
4. Se mais de 20% das vagas forem inválidas, ou se a API devolver zero vagas, encerre com erro e não grave nada no banco (provavelmente o formato da API mudou).
5. Troque os `console.log` por Pino, com níveis `info`, `warn` e `error`.
6. Registre no log: URL buscada, se veio do cache, quantidade de vagas válidas e inválidas, vagas novas, tecnologias detectadas e duração total.
7. Estrague de propósito um campo da fixture e confirme que o scraper falha de forma clara.

**Pronto quando:** dados fora do formato esperado geram alerta e erro, em vez de lixo no banco.

## Dia 9: Testes automatizados

**Tempo:** cerca de 1h30

**Estudar:**

- Runner de testes nativo do Node (nodejs.org/api/test.html) ou Vitest
- Fixture: testar com dados salvos, sem acessar a rede

**Tarefas:**

1. Adicione `"test": "node --test"` ao `package.json`.
2. Teste `normalizeJob` com a vaga de `fixtures/vagas.json`: confira os campos e a data em ISO.
3. Teste `htmlToText` com um HTML pequeno escrito à mão (parágrafos, lista e link).
4. Teste `detectTech` com casos de borda: `Java` não casa com `JavaScript`, `Go` só casa em contextos válidos, `C#` e `.NET` são encontrados, maiúsculas e minúsculas tanto faz.
5. Teste o schema Zod com uma vaga válida e uma inválida.
6. Teste o banco com `:memory:`: salvar duas vezes não duplica vagas e `job_seen` mantém uma linha por dia.
7. Rode `npm test` e confirme que tudo passa sem acessar a internet.

**Pronto quando:** `npm test` roda pelo menos 6 testes e passa sem rede.

## Dia 10: Consultas e relatório

**Tempo:** cerca de 2h

**Estudar:**

- SQL de agregação: `GROUP BY`, `COUNT`, `ORDER BY`, `LIMIT`, `JOIN`
- Gráficos simples em HTML: barras com CSS ou SVG escrito à mão (sem biblioteca)

**Tarefas:**

1. Em `src/report.js`, escreva as consultas: vagas novas hoje (`first_seen` igual à data de hoje), as 10 tecnologias mais citadas hoje, vagas que sumiram desde ontem e as empresas que mais publicam.
2. Escreva a consulta de tendência: contagem de cada tecnologia hoje comparada com 7 dias atrás. Enquanto não houver histórico suficiente, mostre "sem dados anteriores" em vez de erro.
3. Monte um objeto `summary` com os resultados.
4. Escreva `renderHtml(summary)` com uma página simples: resumo do dia no topo, gráfico de barras das tecnologias, tabela de vagas novas com título, empresa, categoria e link para a vaga no Remotive.
5. Coloque no rodapé o crédito ("Fonte: Remotive", com link) e a data da última atualização.
6. Grave a página em `docs/index.html` (a pasta `docs` será usada no GitHub Pages).
7. Abra no navegador e confira o layout no modo responsivo do DevTools.
8. Faça commit.

**Pronto quando:** `node src/report.js` gera `docs/index.html` com um relatório correto, com crédito e links para o Remotive.

## Dia 11: Automação com GitHub Actions

**Tempo:** cerca de 2h

**Estudar:**

- GitHub Actions: `schedule` e `workflow_dispatch` (docs.github.com, seção "Workflows")
- Sintaxe cron (crontab.guru). Atenção: o horário no Actions é UTC
- Segredos e permissões do `GITHUB_TOKEN` (`contents: write`)

**Tarefas:**

1. Remova `data.db` do `.gitignore` para versionar o banco e guardar o histórico no repositório.
2. Crie `.github/workflows/daily.yml` com gatilhos `schedule` (uma vez por dia) e `workflow_dispatch` (execução manual).
3. No workflow: faça checkout, instale o Node 20, rode `npm ci`, execute o scraper e gere o relatório.
4. Adicione um passo que faz commit e push de `data.db` e `docs/` quando houver mudanças.
5. Dispare o workflow manualmente e confira se rodou até o fim. Como o Remotive atrasa as vagas em 24 horas, uma execução por dia basta.
6. Ative o GitHub Pages apontando para a pasta `/docs` da branch principal e abra a URL para confirmar.
7. Confira na documentação atual do GitHub como os workflows agendados se comportam em repositórios com pouca atividade, para não ser pego de surpresa por uma desativação.

**Pronto quando:** o relatório está online em uma URL pública e o workflow roda sozinho todo dia.

## Dia 12: Avisos de falha, README e acabamento

**Tempo:** cerca de 2h

**Tarefas:**

1. Confirme que o GitHub avisa por e-mail quando o workflow falha. Opcional: envie uma mensagem a um webhook do Discord em caso de erro, com um passo `if: failure()`.
2. Adicione o selo de status do workflow e dos testes ao README.
3. Escreva o README com estas seções: o que o projeto faz, link do relatório online, screenshot, como rodar localmente em poucos comandos, como funciona (buscar, validar, detectar tecnologias, salvar, gerar relatório) e decisões técnicas (por que API em vez de HTML, por que SQLite, por que cache, por que validação).
4. Escreva uma seção "Fonte dos dados e termos de uso": crédito ao Remotive com link, a observação de que as vagas têm 24 horas de atraso, o limite de requisições respeitado, e que o projeto mostra só título, empresa, categoria e link, sem republicar descrições.
5. Escreva "Limitações": a detecção de tecnologias é feita por palavras-chave e pode errar, e a amostra vem de uma única fonte e categoria.
6. Escreva "O que eu aprendi" (4 ou 5 linhas) e "Próximos passos".
7. Rode ESLint ou Prettier, se quiser, e corrija os avisos óbvios.
8. Fixe o repositório no seu perfil do GitHub e coloque o link do relatório na descrição.

**Pronto quando:** qualquer pessoa abre o repositório, entende o projeto em 1 minuto, vê o relatório funcionando online e encontra o crédito e as regras da fonte dos dados.

## Extras opcionais (se sobrar fôlego)

- **E-mail diário:** `nodemailer` com senha de app do Gmail guardada em Secret do GitHub, enviando o mesmo resumo em HTML.
- **E-mail bonito:** template MJML (mjml.io) convertido para HTML.
- **Gráfico:** histórico de um item ao longo dos dias com Chart.js na página do relatório.
- **Segundo alvo:** reaproveite o código para uma segunda fonte de dados e compare.

## Dicas gerais

- **Commit pequeno todo dia.** O histórico do Git mostra seu progresso a quem avaliar o portfólio.
- **Tarefa travada por mais de 30 minutos:** anote a dúvida em `NOTAS.md`, pule para a próxima tarefa e volte depois.
- **Seja gentil com o site:** poucas requisições, intervalo entre elas e cache. Se o site pedir para parar, pare.
- **Nunca coloque senhas no código.** Use variáveis de ambiente e Secrets do GitHub.
