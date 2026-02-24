# Analytics Hub

Plataforma SaaS multi-tenant para análise de performance de anúncios e e-commerce.

## Stack

- **Framework**: Next.js 14 (App Router, TypeScript)
- **Banco de dados**: PostgreSQL via AWS RDS Aurora Serverless v2
- **ORM**: Prisma 7
- **Auth**: NextAuth.js v5
- **UI**: shadcn/ui + Tailwind CSS + Recharts
- **Infra**: AWS (App Runner, RDS, S3, SQS, Secrets Manager)

## Integrações (MVP)

| Plataforma | Tipo |
|-----------|------|
| Meta Ads | Anúncios |
| Google Ads | Anúncios |
| Google Analytics 4 | E-commerce |

## Setup Local

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
# Edite .env com suas credenciais
```

Variáveis obrigatórias:
- `DATABASE_URL` — connection string do PostgreSQL
- `AUTH_SECRET` — gere com `openssl rand -base64 32`
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`
- `META_APP_ID` / `META_APP_SECRET`
- `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`

### 3. Banco de dados

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Iniciar servidor

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000)

## RBAC — Níveis de acesso

| Papel | Tipo | Acesso |
|-------|------|--------|
| developer | Interno | Todas as contas + admin panel |
| manager | Interno | Todas as contas + admin panel |
| coordinator | Interno | Todas as contas |
| analyst | Interno | Todas as contas (leitura) |
| admin | Cliente | Conta própria + equipe |
| analyst | Cliente | Conta própria (leitura) |
| custom | Cliente | Permissões granulares |

## Segurança

- Tokens OAuth no **AWS Secrets Manager** (nunca no banco)
- JWT em **httpOnly cookies**
- Validação com **Zod** em todos os endpoints
- **Audit log** de ações sensíveis
- Isolamento por `account_id` em todas as queries

## Deploy (Docker + AWS App Runner)

```bash
docker build -t analytics-hub .
docker push YOUR_ECR_REPO/analytics-hub:latest
```
