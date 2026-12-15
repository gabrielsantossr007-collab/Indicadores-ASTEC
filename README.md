# Painel ASTEC — Advance Tintas e Vernizes

Aplicação web React + Express. A publicação funciona sem autenticação, serviço de IA ou banco de dados externo.

## Rodar localmente

Requisitos: Node.js 22 e pnpm 10. Para gerar a base a partir de uma planilha, também é necessário Python 3 e `openpyxl`.

```bash
corepack enable
corepack prepare pnpm@10.18.0 --activate
pnpm install
pnpm dev
```

Abra `http://localhost:3000`.

## Gerar versão de produção

```bash
pnpm build
pnpm start
```

## Atualizar a base de dados

Para atualizar a base que será publicada para todos, execute na pasta do projeto:

```bash
pip install openpyxl
python scripts/build_data.py "DASHBOARD GERAL.xlsm"
```

Depois, envie as alterações ao GitHub para o Render publicar a nova versão.

## Publicar gratuitamente no Render

1. Envie este projeto para um repositório GitHub.
2. No Render, escolha **New + → Blueprint** e conecte o repositório.
3. O Render detectará `render.yaml`; selecione o plano Free e crie o serviço.
4. Aguarde o build e abra o endereço `*.onrender.com` gerado pelo Render.

O serviço usa o `Dockerfile` do projeto e verifica a disponibilidade em `/api/health`.

## Dados e privacidade

A base inicial está em `client/src/data/dataset.json`, gerada a partir da planilha `DASHBOARD GERAL.xlsm` fornecida para esta versão. Todos os visitantes recebem essa mesma base publicada.

A importação de outra planilha e as fotos de equipe são armazenadas no navegador que fez a alteração. Elas não são sincronizadas automaticamente com outros computadores. Para atualizar a base que todos veem, substitua `client/src/data/dataset.json` e publique uma nova versão do site.

O painel está sem login. Portanto, qualquer pessoa com o endereço pode visualizar os indicadores. Não coloque informações confidenciais nesse site público.

## Mapa

A integração opcional com Google Maps usa uma chave própria configurada como `VITE_GOOGLE_MAPS_API_KEY`. Sem essa chave, o restante do painel funciona normalmente e o espaço do mapa informa que ele não está configurado.
