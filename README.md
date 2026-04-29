# Saúde Nas Cidades

Projeto desenvolvido por [Arca Bergue](https://arcabergue.vercel.app/).

## Tecnologias Utilizadas

Este projeto foi construído com:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## Como rodar o projeto localmente

1. Clone o repositório
2. Instale as dependências:
```sh
npm install
```
3. Inicie o servidor de desenvolvimento:
```sh
npm run dev
```

## Deploy

O projeto pode ser buildado para produção usando:
```sh
npm run build
```

# Progoma Saúde

## Configuração da API do Clube Certo

### Secrets do Supabase

Para que a Edge Function funcione corretamente, você precisa configurar os seguintes secrets no seu projeto Supabase:

1. Acesse o dashboard do Supabase
2. Vá para **Settings** > **Edge Functions**
3. Adicione os seguintes secrets:

```bash
CLUBE_CERTO_CNPJ=40227013000112
CLUBE_CERTO_PASSWORD=medicvision@2985
```

### Deploy da Edge Function

Para fazer o deploy da Edge Function:

```bash
supabase functions deploy register-user
```

### Teste da API

A Edge Function está configurada para:
- Receber dados do formulário de cadastro
- Autenticar com a API do Clube Certo
- Cadastrar o associado
- Retornar resposta de sucesso ou erro

## Desenvolvimento

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
