# Backend NeuralData (Node.js + Express + Resend)

Este backend recebe os dados do formulário do site e envia os leads para `neuraldata@outlook.com`.

## 1) Instalar dependências

No terminal, dentro da pasta `backend`:

```bash
npm install
```

## 2) Configurar variáveis de ambiente

Crie o arquivo `.env` e preencha:

```env
PORT=3001
RESEND_API_KEY=sua_chave_resend
LEAD_TO_EMAIL=neuraldata@outlook.com
FROM_EMAIL=onboarding@resend.dev
```

### Observação importante sobre `FROM_EMAIL`
Para produção, o ideal é usar um remetente de domínio verificado no Resend (ex.: `contato@seudominio.com`).
`onboarding@resend.dev` é útil para teste inicial.

## 3) Rodar localmente

```bash
npm run dev
```

Endpoints:
- `GET http://localhost:3001/api/health`
- `POST http://localhost:3001/api/lead`

## 4) Testes cURL (backend)

### Saúde
```bash
curl -i http://localhost:3001/api/health
```

### Sucesso
```bash
curl -i -X POST http://localhost:3001/api/lead -H "Content-Type: application/json" -d "{\"nome\":\"Teste\",\"email\":\"teste@empresa.com\",\"mensagem\":\"Olá\"}"
```

### Campos faltando
```bash
curl -i -X POST http://localhost:3001/api/lead -H "Content-Type: application/json" -d "{\"nome\":\"\",\"email\":\"\",\"mensagem\":\"\"}"
```

### E-mail inválido
```bash
curl -i -X POST http://localhost:3001/api/lead -H "Content-Type: application/json" -d "{\"nome\":\"Teste\",\"email\":\"invalido\",\"mensagem\":\"Olá\"}"
```

## 5) Deploy grátis (Render)

1. Suba o projeto no GitHub.
2. No Render: **New Web Service**.
3. Selecione o repositório e a pasta `backend`.
4. Configure:
   - Build command: `npm install`
   - Start command: `npm start`
5. Em Environment Variables, adicione:
   - `RESEND_API_KEY`
   - `LEAD_TO_EMAIL=neuraldata@outlook.com`
   - `FROM_EMAIL=onboarding@resend.dev` (ou seu domínio verificado)
6. Após deploy, você terá URL pública, por exemplo:
   - `https://neuraldata-api.onrender.com`

## 6) Frontend grátis (Netlify) + Google

- Frontend publicado em Netlify (URL pública ex.: `https://neuraldata.netlify.app`).
- No `index.html`, a variável `window.NEURALDATA_API_URL` deve apontar para a URL do backend.
- Arquivos para indexação já incluídos na raiz do site:
  - `robots.txt`
  - `sitemap.xml`
- No Google Search Console:
  1. Adicione a propriedade por URL prefix (`https://neuraldata.netlify.app`).
  2. Envie o sitemap: `https://neuraldata.netlify.app/sitemap.xml`.
  3. Solicite indexação da página principal.
