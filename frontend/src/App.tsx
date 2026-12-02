import { useState } from 'react';
import Login from './components/Login';
import UserList from './components/UserList';
import { tokenStore } from './api';
import type { LoginResponse, User } from './types';

const USER_KEY = 'auth_user';

function loadSession(): User | null {
  const raw = localStorage.getItem(USER_KEY);
  return raw && tokenStore.get() ? (JSON.parse(raw) as User) : null;
}

export default function App() {
  const [user, setUser] = useState<User | null>(loadSession);

  const handleLogin = ({ token, user }: LoginResponse) => {
    tokenStore.set(token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setUser(user);
  };

  const handleLogout = () => {
    tokenStore.clear();
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  return user ? <UserList currentUser={user} onLogout={handleLogout} /> : <Login onLogin={handleLogin} />;
}
