<div align="center">

# 🏆 Bolão PRO

**Bolão de futebol entre amigos: palpites, ranking ao vivo e resultados puxados automaticamente da Copa do Mundo 2026.**

![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB) ![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white) ![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?logo=tailwindcss&logoColor=white) ![Firebase](https://img.shields.io/badge/Firebase-FFCA28?logo=firebase&logoColor=black) ![Netlify](https://img.shields.io/badge/Netlify-00C7B7?logo=netlify&logoColor=white)

<img src="docs/tela.png" alt="Tela do Bolão PRO" width="85%">

</div>

---

## O que tem

- **Palpites com trava**: depois de confirmado, o palpite fica bloqueado e não dá para trocar. O prazo fecha sozinho na hora certa.
- **Ranking global** em tempo real e a lista "Em Alta" com os jogos mais movimentados.
- **Comprovante em PDF** dos seus palpites.
- **Copa do Mundo 2026**: o administrador importa as partidas e atualiza os resultados pela API do [football-data.org](https://www.football-data.org/), sem digitar placar.
- **Plano Plus**: assinatura paga por PIX, com aprovação pelo administrador. Assinantes podem palpitar até 1 minuto antes do jogo.
- **Painel do administrador**: cadastrar e apagar partidas, zerar placar, aprovar ou revogar assinantes, configurar preço e chave PIX.
- Login por telefone e senha.

## Como rodar

```bash
cp .env.example .env      # preencha com os dados do seu projeto Firebase
npm install
npm run dev
```

Para os resultados automáticos, publique no **Netlify**: a função `netlify/functions/football-proxy.js` faz a ponte com a API de futebol (que bloqueia chamadas direto do navegador). A chave da API é informada pelo administrador dentro do app.

## Estrutura

| Pasta | O que é |
|---|---|
| `src/App.jsx` | Todo o app (telas, palpites, ranking, admin) |
| `netlify/functions/` | Proxy para a API do football-data.org |

---

<div align="center"><sub>Feito por <a href="https://github.com/wellogtonf9-prog">Wellington Ferreira</a></sub></div>
