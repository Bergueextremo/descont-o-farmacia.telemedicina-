# Sistema de Código de Acesso - Documentação Completa

## 📋 Visão Geral

Este sistema implementa um fluxo de cadastro seguro com validação de código de acesso, integração com a API do Clube Certo e interface de sucesso personalizada.

## 🏗️ Arquitetura

### Frontend (React + TypeScript)
- **Formulário de Cadastro**: Inclui campo de código de acesso obrigatório
- **Tela de Sucesso**: Exibida após cadastro bem-sucedido
- **Validações**: CPF, email, campos obrigatórios
- **Integração**: Comunicação com Supabase Edge Function

### Backend (Supabase)
- **Edge Function**: `register-user` com validação de código
- **Banco de Dados**: Tabela `access_codes` para gerenciar códigos
- **Segurança**: Secrets para credenciais da API

### API Externa
- **Clube Certo**: Cadastro de associados via API

## 🚀 Configuração Inicial

### 1. Configurar Banco de Dados

Execute o script SQL no Supabase SQL Editor:

```sql
-- Execute o arquivo: setup-access-codes.sql
```

### 2. Configurar Secrets do Supabase

No dashboard do Supabase, vá para **Settings** > **Edge Functions** e adicione:

```bash
CLUBE_CERTO_CNPJ=40227013000112
CLUBE_CERTO_PASSWORD=medicvision@2985
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key_aqui
```

### 3. Deploy da Edge Function

```bash
supabase functions deploy register-user
```

## 📊 Estrutura do Banco de Dados

### Tabela: `access_codes`

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `code` | TEXT (PK) | Código de acesso único |
| `expiration_date` | TIMESTAMPTZ | Data de expiração |
| `is_active` | BOOLEAN | Se o código está ativo |
| `description` | TEXT | Descrição do código |
| `created_at` | TIMESTAMPTZ | Data de criação |
| `updated_at` | TIMESTAMPTZ | Data de atualização |

## 🔄 Fluxo de Funcionamento

### 1. Usuário Acessa o Formulário
- Preenche o código de acesso
- Preenche dados pessoais
- Clica em "Finalizar Cadastro"

### 2. Validação do Código (Passo A)
- Edge Function consulta tabela `access_codes`
- Verifica se código existe, está ativo e não expirou
- Se inválido: retorna erro

### 3. Autenticação Clube Certo (Passo B)
- Obtém token de acesso da API
- Usa credenciais dos secrets

### 4. Cadastro do Usuário (Passo C)
- Envia dados para API do Clube Certo
- Retorna sucesso ou erro

### 5. Interface de Sucesso
- Esconde formulário
- Mostra tela de sucesso
- Botão para acessar plataforma

## 🛠️ Gerenciamento de Códigos

### Adicionar Novo Código

```sql
INSERT INTO access_codes (code, expiration_date, description) VALUES
('NOVO2024', NOW() + INTERVAL '6 months', 'Código promocional 2024');
```

### Desativar Código

```sql
UPDATE access_codes 
SET is_active = false 
WHERE code = 'CODIGO_A_DESATIVAR';
```

### Verificar Códigos Ativos

```sql
SELECT code, expiration_date, description 
FROM access_codes 
WHERE is_active = true 
AND expiration_date > NOW()
ORDER BY expiration_date;
```

## 🔧 Manutenção

### Logs da Edge Function
- Acesse: Dashboard Supabase > Edge Functions > register-user > Logs
- Monitore erros e sucessos

### Códigos de Exemplo Incluídos
- `SAUDE2024` - Válido por 1 ano
- `GRATIS30` - Válido por 6 meses
- `TESTE123` - Válido por 1 mês
- `PROMO50` - Válido por 3 meses
- `VIP2024` - Válido por 1 ano

### Teste do Sistema
1. Use um dos códigos de exemplo
2. Preencha o formulário com dados válidos
3. Verifique se a tela de sucesso aparece
4. Teste o botão "Acessar Plataforma Agora"

## 🚨 Tratamento de Erros

### Erros Comuns
- **Código inválido**: "Código de acesso inválido ou expirado"
- **CPF inválido**: "CPF inválido. Verifique os números"
- **Campos obrigatórios**: "Todos os campos são obrigatórios"
- **Erro de API**: "Erro de comunicação com o sistema"

### Debug
- Verifique logs da Edge Function
- Confirme se secrets estão configurados
- Teste códigos no banco de dados

## 🔒 Segurança

- Credenciais em Supabase Secrets
- Validação de código antes de qualquer operação
- Logs sem exposição de dados sensíveis
- CORS configurado adequadamente

## 📱 Interface do Usuário

### Formulário de Cadastro
- Campo de código de acesso no topo
- Validação em tempo real
- Formatação automática de CPF e telefone
- Feedback visual de erros

### Tela de Sucesso
- Ícone de confirmação
- Mensagem personalizada
- Lista de benefícios
- Botão para acessar plataforma
- Informações de segurança

## 🎯 Próximos Passos

1. **Deploy da Edge Function**
2. **Configurar secrets no Supabase**
3. **Executar script SQL**
4. **Testar com códigos de exemplo**
5. **Personalizar códigos conforme necessário**

---

**Sistema pronto para uso em produção!** 🚀 