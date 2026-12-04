<div align="center">

# Véspera Skin Lab

**Site de uma clínica de estética com catálogo de tratamentos e uma agenda simulada, feito só com HTML, CSS e JavaScript, sem build e sem dependências.**

[![Ver o site](https://img.shields.io/badge/ver_o_site-vespera--skin--lab.vercel.app-5A1E2B?style=for-the-badge)](https://vespera-skin-lab.vercel.app)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=fff)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=fff)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=000)
![Sem dependências](https://img.shields.io/badge/dependências-zero-2EAD33)

<img src="dist/assets/share.jpg" alt="Capa do site Véspera Skin Lab em vinho e âmbar" width="820">

</div>

## O que é

Site de portfólio para uma clínica de estética **fictícia**. A identidade usa vinho profundo, iluminação âmbar e as fontes Instrument Serif e Manrope.

## Seções e funcionalidades

- **Tratamentos** em catálogo com três categorias (facial, corporal e tecnologias). A troca de categoria é anunciada para leitores de tela.
- **O espaço da Véspera**, com fotos do ambiente.
- **Dúvidas antes da visita** em acordeão.
- **Agenda simulada:** escolha de serviço e horário com confirmação. Tudo fica em memória: não coleta dados pessoais nem faz reservas reais.
- **Título com deformação leve** que acompanha o cursor palavra por palavra, inspirado no Warp Text do [React Bits](https://reactbits.dev), recriado em JavaScript puro e desligado no toque e com movimento reduzido.
- Estados de foco, hover e pressão em todos os controles.

## Como rodar

Não há instalação nem compilação. Abra `dist/index.html` no navegador, ou sirva a pasta:

```bash
npx serve dist
```

## Como abrir

No Windows, dê dois cliques em **`Abrir Vespera.cmd`**. Ele serve a pasta `dist/` com `python -m http.server` (ou, sem Python, com `scripts/serve.mjs` em Node) e abre o navegador em `http://127.0.0.1:4174/`. Porta diferente: defina `PORT` antes de abrir.

## Como encerrar

Feche a janela do `Abrir Vespera.cmd` (ou aperte `Ctrl+C` no terminal).

## Testes

```bash
node scripts/check-links.mjs     # valida dist/index.html (links locais, âncoras, H1, canonical)
python -P tests-browser/smoke.py # fumaça no navegador (Python + Playwright)
```

O teste de fumaça serve `dist/` em uma porta livre e o abre em 1440x900, em 390x844 com toque e com movimento reduzido. Confere status 200, título, um único H1, ausência de erros no console, a troca de categoria do catálogo e a conclusão da agenda simulada, garantindo que nenhuma requisição saia da origem durante a simulação. Precisa de `pip install playwright` e `playwright install chromium`; `SMOKE_URL` aponta para um servidor já no ar.

## CI

`.github/workflows/ci.yml` roda em push na `main` e em pull requests, com permissão só de leitura, e executa `scripts/check-links.mjs` em Node 22. Como o site é estático e não tem build nem dependências, não há `npm ci` nem compilação; o teste de fumaça roda localmente.

## Estrutura

```
dist/index.html    página
dist/styles.css    estilos
dist/site.js       catálogo, agenda, FAQ e microinterações
dist/assets/       imagens WebP, fontes e licenças das fontes
vercel.json        cabeçalhos de segurança e CSP
```

## Segurança

A CSP limita recursos à própria origem e impede o envio de formulários. Não há login, banco de dados, pagamentos, uploads nem APIs externas.

## Licença

O código está sob a [licença MIT](LICENSE). As fontes Instrument Serif e Manrope seguem a SIL Open Font License (textos em `dist/assets/`).
