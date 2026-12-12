# Camilla Rangel Moreira — site

Site estático (HTML/CSS/JS, sem dependências) gerado por `build.mjs` a partir do conteúdo aprovado do brief.

## Rodar localmente

```bash
node build.mjs                 # gera dist/
npx http-server dist -p 5175   # abre http://localhost:5175
```

## Onde fica cada coisa

| Arquivo | O que tem |
|---|---|
| `config.json` | **Tudo que está pendente**: domínio, ID de stats, link de agendamento, contatos, endpoint do formulário, respostas do FAQ, `indexable`. Campo vazio = item escondido no site. |
| `src/pages.mjs` | Textos das 10 páginas + 404 (LOCKED, copiados do brief). |
| `src/layout.mjs` | `<head>` (SEO/OG), menu com submenus, footer. |
| `src/schema.mjs` | JSON-LD (WebSite, ProfessionalService, Person, Service, BreadcrumbList, ProfilePage). |
| `content/privacy-policy.html` | Quando existir, cria `/privacy-policy/` e o link no footer. |
| `assets/` | CSS, JS (menu, formulário, brinquedos do hero), fontes self-hosted, imagens, ícones, imagens OG. |
| `tools/gen_images.py` | Regera logo, favicons e imagens OG (Pillow). |

## Publicação

O workflow `.github/workflows/pages.yml` gera o site e publica no GitHub Pages a cada push na `main`.
Em **Settings → Pages → Build and deployment → Source**, escolha **GitHub Actions**.

Antes do lançamento: preencher `siteUrl` (domínio final) e mudar `indexable` para `true` — até lá todas as páginas ficam `noindex` e o `robots.txt` bloqueia robôs.
