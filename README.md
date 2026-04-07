# Aguiar Movies — Frontend

Interface web para descoberta e discussão de filmes e séries. Consome a API REST do backend Django, integra dados do TMDB e oferece funcionalidades sociais como favoritos, watchlist, reviews e fórum.

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | Angular 21 (standalone components, signals) |
| UI | PrimeNG 19 · Aura dark theme |
| Estilos | Tailwind CSS 4 (zinc palette) |
| Ícones | PrimeIcons |
| HTTP | Angular HttpClient + interceptor JWT |
| Containerização | Docker + Nginx |

## Funcionalidades

- Listagem de filmes e séries populares com filtro por gênero e scroll infinito
- Busca global com debounce automático (filmes, séries, pessoas)
- Detalhe de filme/série — backdrop hero, elenco carrossel, trailer YouTube
- Favoritos e Watchlist por usuário
- Reviews com nota — criar e editar diretamente na página de detalhe
- Fórum de discussões por conteúdo — posts e comentários com edição/exclusão própria
- Notificações em tempo real via popover no navbar
- Autenticação JWT (login · cadastro · refresh automático de token)

## Pré-requisitos

- Node.js 20+
- npm 10+
- Backend [aguiar-mv-api](https://github.com/dfilho13/aguiar-mv-api) rodando

## Instalação local

```bash
# 1. Clone o repositório
git clone https://github.com/dfilho13/aguiar-mv-angular.git
cd aguiar-mv-angular

# 2. Copie e ajuste as variáveis de ambiente
cp .env.example .env

# 3. Instale as dependências
npm install

# 4. Inicie o servidor de desenvolvimento
npm start
```

Acesse em `http://localhost:4200`.

## Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste:

| Variável | Descrição | Padrão |
|---|---|---|
| `API_URL` | URL base da API backend (sem barra final) | `http://localhost:8000` |

> A variável é injetada em runtime pelo `docker-entrypoint.sh` via `window.__env`, portanto o build Docker não precisa ser refeito ao trocar a URL da API.

## Scripts disponíveis

```bash
npm start          # servidor de desenvolvimento (porta 4200)
npm run build      # build de produção → dist/
npm run watch      # build incremental para desenvolvimento
npm test           # testes unitários
```

## Docker

```bash
# Build e start com Docker Compose
docker compose up --build

# A aplicação ficará disponível em http://localhost:4200
```

O `compose.yaml` lê as variáveis do arquivo `.env` local e as repassa ao container.

## Estrutura do projeto

```
src/
├── app/
│   ├── core/               # Guards, interceptors, utils, config de API
│   ├── domain/             # Interfaces, models, enums
│   ├── features/           # Módulos por funcionalidade
│   │   ├── auth/           # Login, registro, AuthService
│   │   ├── movies/         # Listagem e detalhe de filmes
│   │   ├── tv/             # Listagem e detalhe de séries
│   │   ├── person/         # Detalhe de pessoa/ator
│   │   ├── search/         # Busca global
│   │   ├── favorites/      # Favoritos do usuário
│   │   ├── watchlist/      # Watchlist do usuário
│   │   ├── reviews/        # Avaliações
│   │   ├── forum/          # Posts e comentários
│   │   └── notifications/  # Notificações
│   └── shared/             # Componentes, diretivas e pipes reutilizáveis
├── environments/           # Configuração de ambiente Angular
└── styles.css              # Estilos globais e overrides PrimeNG
```

## Licença

MIT
