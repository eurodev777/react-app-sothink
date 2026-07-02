import React, { useState } from 'react';
import { Lock, User, Shield, Briefcase, Eye, EyeOff, AlertCircle } from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (role: 'admin' | 'cliente', clientUsername?: string) => void;
  showToast: (message: string, type: 'success' | 'error') => void;
}

export default function LoginScreen({ onLoginSuccess, showToast }: LoginScreenProps) {
  const [role, setRole] = useState<'admin' | 'cliente'>('admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate sending to PHP endpoint
    // POST /login
    setTimeout(() => {
      setIsLoading(false);
      if (role === 'admin') {
        if (username.trim() === 'admin' && password === 'admin') {
          showToast('Login realizado como Administrador!', 'success');
          onLoginSuccess('admin');
        } else {
          setError('Usuário ou senha incorretos para Administrador (Dica: admin / admin)');
          showToast('Falha na autenticação.', 'error');
        }
      } else {
        // Client login
        if (username.trim() !== '' && password !== '') {
          showToast(`Portal do Cliente acessado com sucesso para: ${username}!`, 'success');
          onLoginSuccess('cliente', username.trim());
        } else {
          setError('Preencha as credenciais do cliente (Ex: cliente1 / senha123)');
          showToast('Preencha todos os campos.', 'error');
        }
      }
    }, 800);
  };

  const handleQuickFill = (selectedRole: 'admin' | 'cliente') => {
    setRole(selectedRole);
    if (selectedRole === 'admin') {
      setUsername('admin');
      setPassword('admin');
    } else {
      setUsername('cliente1');
      setPassword('senha123');
    }
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 transition-colors duration-300">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden relative" id="login-container-card">
        {/* Sothink Branding Glow */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-indigo-600"></div>

        <div className="p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8 text-center">
            <div className="h-14 w-14 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-black text-2xl tracking-tighter mb-3 shadow-md">
              S<span>.</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Sothink Marketing</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Sistemas & OS de Crescimento</p>
          </div>

          {/* Role selector */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => { setRole('admin'); setError(''); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                role === 'admin'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
              id="login-role-admin-btn"
            >
              <Shield size={16} />
              Admin
            </button>
            <button
              type="button"
              onClick={() => { setRole('cliente'); setError(''); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                role === 'cliente'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
              id="login-role-client-btn"
            >
              <Briefcase size={16} />
              Portal Cliente
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-5" method="POST" action="/login">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Usuário / Identificação
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User size={18} />
                </div>
                <input
                  type="text"
                  name="usuario"
                  required
                  placeholder={role === 'admin' ? "Digite 'admin'" : "Digite o login do cliente"}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                  id="login-username-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Senha de Acesso
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock size={18} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  name="senha"
                  required
                  placeholder={role === 'admin' ? "Digite 'admin'" : "Digite a senha do cliente"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                  id="login-password-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-3 rounded-xl text-xs flex items-start gap-2 border border-red-100 dark:border-red-900/30 animate-shake">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 font-semibold py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              id="login-submit-btn"
            >
              {isLoading ? (
                <div className="h-5 w-5 border-2 border-white dark:border-slate-950 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <span>Entrar no Sistema</span>
              )}
            </button>
          </form>

          {/* Quick-fill helpers for developers / testers */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
            <span className="text-xs text-slate-400 dark:text-slate-500">Credenciais rápidas de teste:</span>
            <div className="flex gap-2 justify-center mt-2.5">
              <button
                onClick={() => handleQuickFill('admin')}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1 rounded-full text-xs font-medium transition-all"
                id="quick-fill-admin-btn"
              >
                Admin (admin)
              </button>
              <button
                onClick={() => handleQuickFill('cliente')}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1 rounded-full text-xs font-medium transition-all"
                id="quick-fill-client-btn"
              >
                Cliente (cliente1)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
