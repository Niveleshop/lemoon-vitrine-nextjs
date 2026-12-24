# Vitrine externa Lemoon (kit inicial)

Ponto de partida para agências e desenvolvedores montarem **outro layout** para uma loja Lemoon, em Next.js. A vitrine usa a API pública da loja (catálogo, busca e carrinho) e manda o cliente para o **checkout da Lemoon** na hora de pagar. Pagamento, antifraude, pedido e e-mails continuam na Lemoon.

Guia completo: https://www.uselemoon.com.br/desenvolvedores/guias/vitrine-externa

## Começar

> Teste primeiro no **sandbox**: crie a sua loja de testes em https://sandbox.uselemoon.com.br/criar-conta, clique em **Criar dados de exemplo** (produtos com foto, frete e gateway simulado) e use `NEXT_PUBLIC_LEMOON_API_URL=https://api.sandbox.uselemoon.com.br`.

1. No painel da loja (de preferência no **sandbox**), em **Minha loja virtual → Vitrine externa**, libere `http://localhost:3000` e, depois, o endereço de produção da vitrine.
2. Copie `.env.example` para `.env.local` e preencha a API, o slug da loja, o endereço da loja na Lemoon e o desta vitrine.
3. `npm install` e `npm run dev`. Abra http://localhost:3000.

## O que já vem pronto

| Arquivo | O que faz |
| --- | --- |
| `src/lib/lemoon.ts` | Cliente da API pública: configuração, busca, produto, carrinho e o endereço do checkout |
| `src/lib/cart.ts` | Guarda o id do carrinho no navegador (o carrinho mora na Lemoon) |
| `src/app/page.tsx` | Vitrine com busca e paginação (cache de 60 s) |
| `src/app/p/[id]/page.tsx` | Página do produto com a melhor oferta (buybox) |
| `src/app/carrinho/page.tsx` | Carrinho e o botão **Finalizar compra** |
| `src/app/entrar/page.tsx` | Login do cliente sem senha: código de 6 dígitos no e-mail usado nas compras |
| `src/app/minha-conta/page.tsx` | Área do cliente: pedidos, situação e link para a página do pedido na loja |
| `src/lib/session.ts` | Guarda a sessão do cliente (30 dias) neste navegador |

## Regras importantes

- **Preço, frete e desconto** vêm sempre do servidor da Lemoon. Nunca calcule o total para cobrar.
- **Cartão** não passa pela vitrine: o checkout é o da Lemoon.
- **Sem chave de API no navegador**: a API pública da loja não usa chave.
- **Login do cliente**: a sessão vai no cabeçalho `X-Customer-Token`. No sandbox, o código chega na caixa **Sandbox: testes → E-mails de teste** do painel (nenhum e-mail sai de lá).
- O navegador só consegue chamar a API se o endereço da vitrine estiver liberado no painel da loja. Chamadas feitas no servidor (componentes de servidor do Next) não dependem disso.
- **Checkout**: `https://{loja}/checkout?carrinho={id}&voltar={endereço desta vitrine}`. Depois da compra, a página do pedido mostra **Voltar para a loja**, se o endereço de volta estiver liberado.

## Pagamento de teste (sandbox)

Com o gateway simulado do sandbox, nenhuma conta em gateway é necessária:

- **Pix:** o QR Code é de mentira e o pedido fica pago sozinho cerca de 15 segundos depois.
- **Cartão com qualquer número:** aprovado (qualquer nome, validade futura e CVV de 3 dígitos).
- **Cartão terminado em `0002`:** recusado pelo banco. **Terminado em `0036`:** recusado por falta de limite.

## Licença

MIT. Veja [LICENSE](LICENSE).
