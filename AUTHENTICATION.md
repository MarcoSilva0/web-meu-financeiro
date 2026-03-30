# Sistema de Autenticação

Este documento descreve o sistema de autenticação implementado na aplicação.

## Estrutura

### Componentes Principais

1. **AuthContext** (`src/contexts/auth-context.tsx`)
   - Gerencia o estado de autenticação globalmente
   - Fornece hooks `useAuth()` para acessar estado e funções
   - Inicializa o usuário ao carregar a aplicação

2. **AuthAPI** (`src/utils/auth-api.ts`)
   - Comunicação com a API de autenticação
   - Gerencia tokens (localStorage)
   - Implementa: login, registro, logout, verificação de sessão

3. **AuthGuard** (`src/routes/components/auth-guard.tsx`)
   - Componente que protege rotas privadas
   - Redireciona usuários não autenticados para `/sign-in`
   - Mostra carregamento enquanto verifica autenticação

4. **Páginas**
   - `src/pages/sign-in.tsx` - Login
   - `src/pages/register.tsx` - Registro
   - Todas as demais rotas do dashboard estão protegidas

### Views de Autenticação

- **SignInView** (`src/sections/auth/sign-in-view.tsx`)
  - Formulário de login
  - Validação de email e senha
  - Links para registro

- **RegisterView** (`src/sections/auth/register-view.tsx`)
  - Formulário de registro
  - Validação de nome, email e senhas
  - Confirmação de senha

## Fluxo de Autenticação

### Login
1. Usuário acessa `/sign-in`
2. Preenche email e senha
3. `SignInView` chama `login()` do contexto
4. `AuthAPI` faz requisição POST `/auth/login`
5. API retorna tokens e dados do usuário
6. Tokens são salvos em localStorage
7. Usuário é redirecionado para `/`

### Registro
1. Usuário acessa `/register`
2. Preenche nome, email e senha
3. `RegisterView` valida os dados
4. Chama `register()` do contexto
5. `AuthAPI` faz requisição POST `/auth/register`
6. Após sucesso, usuário é logado automaticamente
7. Redirecionado para `/`

### Logout
1. Usuário clica em "Sair" no menu de conta
2. `AccountPopover` chama `logout()` do contexto
3. `AuthAPI` faz requisição POST `/auth/logout`
4. Tokens são removidos do localStorage
5. Usuário é redirecionado para `/sign-in`

### Proteção de Rotas
1. Todas as rotas do dashboard estão envolvidas em `<AuthGuard>`
2. Se usuário não é autenticado, é redirecionado para `/sign-in`
3. Enquanto verifica autenticação, mostra um loading

## Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_URL=http://localhost:3001/api
```

Veja `.env.example` para referência.

## Estrutura de Tokens

A API retorna:
```json
{
  "accessToken": "JWT token",
  "refreshToken": "JWT token para renovação",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": {
    "id": 1,
    "name": "Nome do Usuário",
    "email": "user@example.com"
  }
}
```

Tokens são armazenados em localStorage e enviados em todas as requisições autenticadas.

## Hooks Disponíveis

```typescript
import { useAuth } from 'src/contexts/auth-context';

// Dentro de um componente
const { 
  user,           // Dados do usuário autenticado ou null
  isLoading,      // Booleano indicando se há requisição em andamento
  isAuthenticated, // Booleano indicando se usuário está autenticado
  login,          // Função async para login
  register,       // Função async para registro
  logout,         // Função async para logout
  checkAuth       // Função async para verificar autenticação
} = useAuth();
```

## Tratamento de Erros

Todos os formulários exibem mensagens de erro:
- Email ou senha inválidos
- Email já registrado
- Senhas não correspondem
- Campos obrigatórios vazios

## Próximos Passos

Para funcionalidade completa, você pode:

1. **Implementar Refresh Token**
   - Adicionar interceptor para renovar token automaticamente
   - Implementar retry de requisições com token expirado

2. **Recuperação de Senha**
   - Criar endpoint `/auth/forgot-password`
   - Implementar página de reset de senha

3. **Autenticação Social**
   - Adicionar OAuth Google, GitHub, etc.
   - Implementar botões de login social

4. **Two-Factor Authentication**
   - Adicionar verificação adicional
   - Implementar interface de 2FA

5. **Persistência de Dados**
   - Considerar usar sessionStorage para tokens temporários
   - Implementar logout automático após inatividade
