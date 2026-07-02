/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Users, FileText, ClipboardList, BarChart3, LogOut, Moon, Sun, 
  Home, Shield, Terminal, ArrowLeft, Trash2, KeyRound 
} from 'lucide-react';
import { Client, Job, AtaReuniao } from './types';
import LoginScreen from './components/LoginScreen';
import DashboardHome from './components/DashboardHome';
import CRMModule from './components/CRMModule';
import AtasModule from './components/AtasModule';
import JobsModule from './components/JobsModule';
import ReportsModule from './components/ReportsModule';
import ClientPortal from './components/ClientPortal';
import ThemeToggle from './components/ThemeToggle';
import PHPDevHelper from './components/PHPDevHelper';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem('sothink_theme') === 'dark';
  });

  // Authentication State
  const [userRole, setUserRole] = useState<'admin' | 'cliente' | null>(() => {
    const saved = localStorage.getItem('sothink_role');
    return (saved as 'admin' | 'cliente' | null) || null;
  });
  const [clientUsername, setClientUsername] = useState<string | null>(() => {
    return localStorage.getItem('sothink_client_username') || null;
  });

  // Navigation State
  const [activeTab, setActiveTab] = useState<'home' | 'crm' | 'atas' | 'jobs' | 'relatorios'>('home');

  // Database lists
  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('sothink_clients');
    if (saved) return JSON.parse(saved);
    // Starter seed for easy demo / client testing
    return [
      {
        id: 'cli_demopartner',
        razaoSocial: 'Sothink Client Partner Ltda',
        nomeFantasia: 'Parceiro Sothink Demo',
        cnpj: '12.345.678/0001-99',
        inscricaoEstadual: 'ISENTO',
        endereco: 'Av. Paulista',
        numero: '1500',
        bairro: 'Bela Vista',
        cidade: 'São Paulo',
        estado: 'SP',
        cep: '01311-200',
        telefone: '(11) 3214-5555',
        whatsapp: '(11) 99999-8888',
        email: 'contato@demosothink.com.br',
        site: 'demosothink.com.br',
        instagram: '@sothinkdemo',
        facebook: 'sothinkdemo',
        situacao: 'ATIVA',
        responsaveis: [
          {
            id: 'resp_demo1',
            nome: 'João Medeiros',
            cargo: 'Gerente de Contas',
            email: 'joao.medeiros@demosothink.com.br',
            telefone: '(11) 98888-7777',
            whatsapp: '(11) 98888-7777',
            dataAniversario: '1992-04-12'
          }
        ],
        username: 'cliente1',
        password: 'senha123',
        permitirAcesso: true
      }
    ];
  });

  const [atas, setAtas] = useState<AtaReuniao[]>(() => {
    const saved = localStorage.getItem('sothink_atas');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'ata_demo1',
        clientId: 'cli_demopartner',
        clientNome: 'Parceiro Sothink Demo',
        data: '2026-06-30',
        hora: '14:30',
        local: 'Google Meet',
        tipo: 'Online',
        responsavel: 'Assessor Comercial Sothink',
        participantesInternos: ['resp_demo1'],
        participantesExternos: 'Ana Silveira (Diretora)',
        objetivo: 'Alinhamento Inicial de Marketing e Planejamento Trimestral',
        assuntosDiscutidos: 'Debate de metas e canais de tração.',
        decisoesTomadas: 'Aprovação do canal Instagram Ads como prioritário.',
        pendencias: 'Aguardando o envio do logotipo vetorizado.',
        proximosPassos: 'Agendamento de nova pauta de criativos.',
        observacoes: 'Ata de homologação inicial.',
        acoes: [
          {
            id: 'act_demo1',
            tarefa: 'Enviar paleta de cores vetorizada',
            responsavel: 'João Medeiros',
            prazo: '2026-07-05',
            status: 'Pendente'
          }
        ],
        anexos: ['Guia_Sothink_Branding.pdf']
      }
    ];
  });

  const [jobs, setJobs] = useState<Job[]>(() => {
    const saved = localStorage.getItem('sothink_jobs');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'job_demo1',
        clientId: 'cli_demopartner',
        clientNome: 'Parceiro Sothink Demo',
        titulo: 'Campanha de Tráfego Pago Julho',
        briefing: 'Configuração de campanhas Meta Ads com foco em geração de leads qualificados.',
        descricao: 'Instalação do Pixel e criação de criativos voltados para conversão.',
        prioridade: 'Alta',
        status: 'Em andamento',
        dataCriacao: '29/06/2026',
        dataEntrega: '2026-07-15',
        responsavel: 'Operador de Tráfego',
        etiquetas: ['Tráfego', 'Estratégia'],
        checklist: [
          { id: 'chk_d1', texto: 'Instalar pixel de rastreio', concluido: true },
          { id: 'chk_d2', texto: 'Estruturar conjuntos de anúncios', concluido: false }
        ],
        comentarios: [
          {
            id: 'cmt_d1',
            autor: 'Assessor Sothink',
            texto: 'Pixel configurado com sucesso. Iniciando os primeiros criativos.',
            dataHora: '29/06/2026 16:15:30'
          }
        ],
        historico: [
          { id: 'h_d1', texto: 'Campanha de tráfego iniciada no Kanban.', dataHora: '29/06/2026 14:00:00' }
        ],
        anexos: [],
        permitirAcessoCliente: true,
        clienteUsername: 'cliente1',
        clientePassword: 'senha123'
      }
    ];
  });

  // Toasts Alert state
  const [toasts, setToasts] = useState<{ id: string; message: string; type: 'success' | 'error' }[]>([]);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('sothink_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('sothink_atas', JSON.stringify(atas));
  }, [atas]);

  useEffect(() => {
    localStorage.setItem('sothink_jobs', JSON.stringify(jobs));
  }, [jobs]);

  // Handle Theme switching
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('sothink_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('sothink_theme', 'light');
    }
  }, [isDark]);

  const showToast = (message: string, type: 'success' | 'error') => {
    const id = 'toast_' + Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleLoginSuccess = (role: 'admin' | 'cliente', usernameStr?: string) => {
    setUserRole(role);
    localStorage.setItem('sothink_role', role);
    if (role === 'cliente' && usernameStr) {
      setClientUsername(usernameStr);
      localStorage.setItem('sothink_client_username', usernameStr);
    }
    setActiveTab('home');
  };

  const handleLogout = () => {
    setUserRole(null);
    setClientUsername(null);
    localStorage.removeItem('sothink_role');
    localStorage.removeItem('sothink_client_username');
    setActiveTab('home');
    showToast('Sessão encerrada.', 'success');
  };

  const handleClearAllData = () => {
    if (window.confirm('Tem certeza que deseja apagar TODOS os dados do seu painel e iniciar do zero?')) {
      setClients([]);
      setAtas([]);
      setJobs([]);
      localStorage.removeItem('sothink_clients');
      localStorage.removeItem('sothink_atas');
      localStorage.removeItem('sothink_jobs');
      showToast('Todos os dados foram resetados com sucesso!', 'success');
    }
  };

  // Find client metadata for Portal do Cliente
  const loggedInClient = userRole === 'cliente' && clientUsername
    ? clients.find(c => c.username === clientUsername || c.responsaveis.some(r => r.email === clientUsername))
    : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans transition-colors duration-300">
      
      {/* Toast Alert popups */}
      <div className="fixed top-5 left-1/2 transform -translate-x-1/2 z-50 space-y-2 pointer-events-none w-full max-w-sm px-4">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 transition-all transform duration-300 pointer-events-auto border animate-slide-in ${
              toast.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800'
            }`}
          >
            <div className={`h-2.5 w-2.5 rounded-full ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
            <p className="text-xs font-semibold leading-snug">{toast.message}</p>
          </div>
        ))}
      </div>

      {/* RENDER LOGIC */}
      {!userRole ? (
        /* Login Screen */
        <LoginScreen onLoginSuccess={handleLoginSuccess} showToast={showToast} />
      ) : userRole === 'cliente' ? (
        /* Client Portal View */
        loggedInClient ? (
          <ClientPortal
            clientUser={loggedInClient}
            jobs={jobs}
            atas={atas}
            onUpdateJob={(updatedJob) => {
              setJobs(jobs.map(j => j.id === updatedJob.id ? updatedJob : j));
            }}
            onLogout={handleLogout}
            showToast={showToast}
          />
        ) : (
          <div className="min-h-screen flex items-center justify-center p-4 text-center flex-col">
            <KeyRound size={48} className="text-red-500 mb-3" />
            <h2 className="text-lg font-bold">Acesso Restrito / Não Localizado</h2>
            <p className="text-xs text-slate-400 max-w-sm mt-1">
              Esta conta de cliente não possui uma empresa correspondente ativa no CRM da Sothink.
            </p>
            <button onClick={handleLogout} className="mt-4 bg-slate-900 text-white text-xs px-4 py-2 rounded-xl">
              Voltar ao Login
            </button>
          </div>
        )
      ) : (
        /* ADMIN WORKSPACE */
        <div className="min-h-screen flex flex-col">
          {/* Header */}
          <header className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800/80 sticky top-0 z-40 px-6 py-4">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveTab('home')}
                  className="h-10 w-10 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-black text-xl shadow-xs"
                >
                  S
                </button>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-sm font-black text-slate-900 dark:text-white">Sothink Marketing OS</h2>
                    <span className="text-[9px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                      ADMIN
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-semibold">Sistema de Controle de Clientes & Jobs</p>
                </div>
              </div>

              {/* Central Quick navigation when not on home */}
              {activeTab !== 'home' && (
                <button
                  onClick={() => setActiveTab('home')}
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-xl transition-all cursor-pointer"
                >
                  <Home size={14} />
                  <span>Voltar ao Início (4 Botões)</span>
                </button>
              )}

              {/* Right tools (Theme, Clear database, logout) */}
              <div className="flex items-center gap-3">
                
                <button
                  onClick={handleClearAllData}
                  className="p-2.5 rounded-xl border border-red-500/10 hover:border-red-500 text-red-500 hover:bg-red-500/5 transition-all text-xs font-bold flex items-center justify-center cursor-pointer"
                  title="Apagar todos os dados locais"
                  id="reset-db-btn"
                >
                  <Trash2 size={16} />
                </button>

                <ThemeToggle isDark={isDark} onToggle={() => setIsDark(!isDark)} />

                <button
                  onClick={handleLogout}
                  className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1 bg-red-500/5 dark:bg-red-500/10 px-3.5 py-2 rounded-xl border border-red-500/20 cursor-pointer"
                  id="admin-logout-btn"
                >
                  <LogOut size={14} />
                  <span>Sair</span>
                </button>
              </div>

            </div>
          </header>

          {/* Module Content */}
          <main className="flex-grow">
            {activeTab === 'home' && (
              <DashboardHome 
                onSelectTab={setActiveTab} 
                clientCount={clients.length} 
                jobCount={jobs.length} 
                ataCount={atas.length} 
              />
            )}
            
            {activeTab === 'crm' && (
              <CRMModule
                clients={clients}
                onAddClient={(cli) => setClients([...clients, cli])}
                onUpdateClient={(updated) => setClients(clients.map(c => c.id === updated.id ? updated : c))}
                onDeleteClient={(id) => setClients(clients.filter(c => c.id !== id))}
                atas={atas}
                jobs={jobs}
                showToast={showToast}
              />
            )}

            {activeTab === 'atas' && (
              <AtasModule
                atas={atas}
                clients={clients}
                onAddAta={(ata) => setAtas([ata, ...atas])}
                onUpdateAta={(updated) => setAtas(atas.map(a => a.id === updated.id ? updated : a))}
                onDeleteAta={(id) => setAtas(atas.filter(a => a.id !== id))}
                showToast={showToast}
              />
            )}

            {activeTab === 'jobs' && (
              <JobsModule
                jobs={jobs}
                clients={clients}
                onAddJob={(job) => setJobs([...jobs, job])}
                onUpdateJob={(updated) => setJobs(jobs.map(j => j.id === updated.id ? updated : j))}
                onDeleteJob={(id) => setJobs(jobs.filter(j => j.id !== id))}
                showToast={showToast}
              />
            )}

            {activeTab === 'relatorios' && (
              <ReportsModule 
                clients={clients} 
                jobs={jobs} 
                atas={atas} 
              />
            )}
          </main>

          {/* PHP connection and tables helper */}
          <PHPDevHelper />
        </div>
      )}
    </div>
  );
}
