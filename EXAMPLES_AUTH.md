<!-- prettier-ignore-start -->
# Exemplos de Uso do Sistema de Autenticação

## Como usar o hook `useAuth` em seus componentes

### Exemplo 1: Obter informações do usuário

```tsx
import { useAuth } from 'src/contexts/auth-context';

export function UserProfile() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <p>Você não está autenticado</p>;
  }

  return (
    <div>
      <h1>Bem-vindo, {user?.name}</h1>
      <p>Email: {user?.email}</p>
      <p>ID: {user?.id}</p>
    </div>
  );
}
```

### Exemplo 2: Formulário de login customizado

```tsx
import { useState } from 'react';
import { useAuth } from 'src/contexts/auth-context';
import { useRouter } from 'src/routes/hooks';

export function CustomLoginForm() {
  const { login, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      await login(
        formData.get('email') as string,
        formData.get('password') as string
      );
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao fazer login');
    }
  };

  if (isAuthenticated) {
    return <p>Você já está autenticado!</p>;
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Senha" required />
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Entrando...' : 'Entrar'}
      </button>
    </form>
  );
}
```

### Exemplo 3: Componente que reage ao estado de autenticação

```tsx
import { useEffect } from 'react';
import { useAuth } from 'src/contexts/auth-context';

export function ProtectedContent() {
  const { user, isLoading, isAuthenticated, checkAuth } = useAuth();

  useEffect(() => {
    // Re-verificar autenticação a cada 5 minutos
    const interval = setInterval(checkAuth, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [checkAuth]);

  if (isLoading) {
    return <p>Carregando...</p>;
  }

  if (!isAuthenticated) {
    return <p>Acesso negado. Você precisa fazer login.</p>;
  }

  return (
    <div>
      <h2>Conteúdo protegido</h2>
      <p>Este conteúdo só é visível para {user?.name}</p>
    </div>
  );
}
```

### Exemplo 4: Logout com confirmação

```tsx
import { useState } from 'react';
import { useAuth } from 'src/contexts/auth-context';
import { useRouter } from 'src/routes/hooks';

export function LogoutButton() {
  const { logout, isLoading } = useAuth();
  const router = useRouter();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = async () => {
    await logout();
    setConfirmLogout(false);
    router.push('/sign-in');
  };

  if (confirmLogout) {
    return (
      <div>
        <p>Tem certeza que deseja sair?</p>
        <button onClick={handleLogout} disabled={isLoading}>
          {isLoading ? 'Saindo...' : 'Sim, sair'}
        </button>
        <button onClick={() => setConfirmLogout(false)}>Cancelar</button>
      </div>
    );
  }

  return (
    <button onClick={() => setConfirmLogout(true)}>
      Sair
    </button>
  );
}
```

### Exemplo 5: Condicionar renderização com AuthGuard

```tsx
import { useAuth } from 'src/contexts/auth-context';

export function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div>
      <header>
        <h1>Dashboard</h1>
        <div>
          <span>Bem-vindo, {user?.name}</span>
          <button onClick={logout}>Sair</button>
        </div>
      </header>
      
      <main>
        {/* Conteúdo principal do dashboard */}
      </main>
    </div>
  );
}
```

## Configuração da API

### Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
# API Configuration
VITE_API_URL=http://localhost:3001/api
```

### Formato de Resposta da API

A API deve retornar o seguinte formato para login e registro:

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": {
    "id": 1,
    "name": "João Silva",
    "email": "joao@example.com"
  }
}
```

## Endpoints Esperados

### Login
- **POST** `/auth/login`
- **Body**: `{ email: string, password: string }`
- **Response**: Ver formato acima

### Registro
- **POST** `/auth/register`
- **Body**: `{ name: string, email: string, password: string }`
- **Response**: Ver formato acima

### Usuário Atual
- **GET** `/auth/me`
- **Headers**: `Authorization: Bearer {accessToken}`
- **Response**: `{ user: { id: number, name: string, email: string } }`

### Logout
- **POST** `/auth/logout`
- **Headers**: `Authorization: Bearer {accessToken}`
- **Response**: `{ message: string }`

### Renovar Token
- **POST** `/auth/refresh`
- **Body**: `{ refreshToken: string }`
- **Response**: Ver formato de login acima

## Melhorias Futuras

### 1. Interceptor de Requisições com Refresh Token

```tsx
// Adicionar em src/utils/auth-api.ts

let refreshPromise: Promise<any> | null = null;

async function requestWithRefresh(url: string, options: RequestInit) {
  try {
    let response = await fetch(url, options);
    
    if (response.status === 401) {
      // Se o token expirou, tenta renovar
      if (!refreshPromise) {
        refreshPromise = authAPI.refreshToken()
          .finally(() => {
            refreshPromise = null;
          });
      }
      
      await refreshPromise;
      
      // Tenta novamente com novo token
      response = await fetch(url, options);
    }
    
    return response;
  } catch (error) {
    throw error;
  }
}
```

### 2. Persistência de Loading State

```tsx
// Adicionar em AuthContext para persistir estado entre recarregamentos

useEffect(() => {
  const savedState = localStorage.getItem('authState');
  if (savedState) {
    const state = JSON.parse(savedState);
    setUser(state.user);
    setIsAuthenticated(state.isAuthenticated);
  }
}, []);

useEffect(() => {
  localStorage.setItem('authState', JSON.stringify({
    user,
    isAuthenticated
  }));
}, [user, isAuthenticated]);
```

### 3. Logout por Inatividade

```tsx
// Adicionar em AuthContext

useEffect(() => {
  let logoutTimer: NodeJS.Timeout;
  const INACTIVITY_TIME = 30 * 60 * 1000; // 30 minutos

  const resetTimer = () => {
    clearTimeout(logoutTimer);
    logoutTimer = setTimeout(() => {
      logout();
      router.push('/sign-in');
    }, INACTIVITY_TIME);
  };

  window.addEventListener('mousemove', resetTimer);
  window.addEventListener('keypress', resetTimer);

  return () => {
    clearTimeout(logoutTimer);
    window.removeEventListener('mousemove', resetTimer);
    window.removeEventListener('keypress', resetTimer);
  };
}, []);
```

### 4. Two-Factor Authentication

```tsx
export interface LoginWith2FA {
  email: string;
  password: string;
  totp?: string; // Time-based one-time password
}

async function loginWith2FA(credentials: LoginWith2FA) {
  // Implementar lógica para suportar 2FA
}
```

<!-- prettier-ignore-end -->
