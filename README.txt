# RESORT TRADE 4.1 — revisão visual — pacote demonstrativo

## Arquivos
- `index.html` — estrutura da plataforma
- `style.css` — aparência premium e responsiva
- `app.js` — navegação, simulador, histórico e widgets TradingView

## Como publicar no GitHub Pages
1. Extraia o ZIP.
2. No repositório `RESORT-TRADE`, envie os três arquivos para a raiz (`index.html`, `style.css`, `app.js`).
3. Substitua os arquivos antigos quando o GitHub perguntar.
4. Faça commit diretamente na branch `main`.
5. Em Settings → Pages, mantenha `Deploy from a branch`, branch `main` e pasta `/(root)`.
6. Aguarde o deploy ficar verde em Actions e abra `https://willrp23.github.io/RESORT-TRADE/`.

## Observações importantes
- O gráfico e o ticker usam widgets incorporados do TradingView e precisam de internet.
- O simulador é apenas demonstrativo. O saldo é fictício e fica salvo no navegador (localStorage).
- Os números de preço mostrados no simulador/lista são exemplos estáticos; não são cotações executáveis.
- Não existe login real, conta de corretora, custódia ou envio de ordens. Para contas reais é necessário backend, autenticação segura, integração autorizada com corretora, controles de risco e revisão jurídica/regulatória.
- GitHub Pages hospeda arquivos estáticos; não é adequado para guardar senhas, chaves privadas ou dados financeiros sensíveis.
