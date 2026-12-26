# UniHub

Aplicação web que junta num só sítio os eventos da comunidade académica.
Projeto final de SIR 2026/2027, grupo G09: Pedro Araújo (representante), Guilherme Maciel e Simão Figueiredo.

- **Protótipo:** https://unihub-7yff.onrender.com
- **Documentação da API:** `/api-docs`, no mesmo endereço

## O que já faz

- Lista de eventos com calendário da semana (os dias com eventos têm uma bola) e filtros por categoria e local, por data ou popularidade
- Página de cada evento, com data, local, preço e organização
- Contas com três papéis: estudante, organizador e administração
- Marcar e retirar interesse, com o contador a mudar ao vivo (Socket.IO)
- Inscrição nos eventos que a exigem, mostrando antes os dados que são partilhados
- Criar, editar e apagar eventos, só para organizadores validados
- Aviso ao vivo quando sai um evento novo
- Validação de organizadores pela administração

## Contas de demonstração

A password é `unihub-demo` nas três. São contas só para testar.

| Papel | Email |
| --- | --- |
| Estudante | `estudante@unihub.test` |
| Organizador | `organizador@unihub.test` |
| Administração | `admin@unihub.test` |

## Limitações conhecidas

- Os eventos são de exemplo.
- Não há recuperação de password nem confirmação do email.
- O cartaz é um endereço de imagem; não dá para carregar ficheiros.
- As notificações só aparecem com a aplicação aberta.
- Ainda não há comentários nem avaliações dos eventos.
- Não há limite de tentativas de login.
- O filtro por dia usa a hora UTC, que no inverno é a de Portugal.

## Tecnologias

Node.js, Express, MongoDB (Mongoose), Socket.IO, JWT e HTML, CSS e JavaScript sem framework.

```text
backend/
  server.js      arranque, base de dados e Socket.IO
  app.js         configuração do Express
  models/        formato dos dados
  routes/        endereços da API e quem pode usar cada um
  middleware/    sessão, permissões e erros
  controllers/   lógica de cada pedido
  scripts/       dados de demonstração
  docs/          documentação Swagger
  tests/         testes automáticos
frontend/        páginas, estilos e JavaScript
docs/            requisitos e registo de uso de IA
```

## Correr no computador

Precisas do Node.js 20 ou superior e de uma base de dados MongoDB.

```sh
cd backend
npm install
cp .env.example .env     # e preenche os valores
npm run dev
```

Abre http://localhost:3000. Os testes correm com `npm test`.

## Deploy

1. No MongoDB Atlas, criar um cluster gratuito e um utilizador da base de dados. Em Network Access, permitir `0.0.0.0/0`, para o Render conseguir ligar.
2. No Render, escolher New > Blueprint e este repositório. O `render.yaml` trata da configuração.
3. Quando o Render pedir, colar o endereço do Atlas em `MONGODB_URI`, com `/unihub` antes do `?`.
