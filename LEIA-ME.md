# Landing page: aula gratuita com Gabriella Parra

## 1. Configuração (`js/config.js`)
Já preenchidos: captura do FluxyZap e grupo de WhatsApp.
Falta: `politicaPrivacidade`.

## 2. Inscrição e conversão
- O formulário envia direto para a função `leadcapture-capture`. Não instale também o script automático do FluxyZap, para não duplicar o lead.
- Pixel 261001633088796: `PageView` ao abrir e `Lead` somente após a gravação confirmada.
- A função grava nome, e-mail e telefone. `utm_source`, `utm_medium` e `utm_campaign` entram no contato novo do CRM. `utm_content` e `utm_term` só são usados quando o link tem `_alid` do FluxyZap. A URL de origem é enviada, mas a função não a grava.

## 3. Imagens (pasta `img/`)
- `gabriella-hero-fundo.webp`: fundo da abertura (1536 x 1024, pessoa à direita e área livre à esquerda).
- `gabriella-sobre-640.webp` e `gabriella-sobre-1066.webp`: apresentação (1066 x 1333).

Para trocar, mantenha os nomes e as proporções.

## 4. Publicar
Suba a pasta inteira para a hospedagem (Vercel, Netlify, cPanel). Não há etapa de build.
Depois, faça uma inscrição real e confira se o lead foi salvo e se o grupo abriu.
