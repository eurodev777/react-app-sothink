import { Users, FileText, ClipboardList, BarChart3, ArrowRight } from 'lucide-react';

interface DashboardHomeProps {
  onSelectTab: (tab: 'crm' | 'atas' | 'jobs' | 'relatorios') => void;
  clientCount: number;
  jobCount: number;
  ataCount: number;
}

export default function DashboardHome({ onSelectTab, clientCount, jobCount, ataCount }: DashboardHomeProps) {
  const modules = [
    {
      id: 'crm' as const,
      title: 'Cadastro de Cliente (CRM)',
      description: 'Registre novas empresas, gerencie contatos e consulte dados cadastrais de CNPJ automaticamente de forma rápida.',
      icon: Users,
      color: 'from-amber-500 to-orange-500',
      textColor: 'text-amber-500 dark:text-amber-400',
      badge: `${clientCount} cadastrados`,
    },
    {
      id: 'atas' as const,
      title: 'Ata de Reunião',
      description: 'Crie e organize atas de reuniões corporativas com participantes, pendências, checklists de ações imediatas e arquivos.',
      icon: FileText,
      color: 'from-blue-500 to-indigo-500',
      textColor: 'text-blue-500 dark:text-blue-400',
      badge: `${ataCount} registradas`,
    },
    {
      id: 'jobs' as const,
      title: 'Controle de Jobs (Kanban)',
      description: 'Gerencie todos os briefings e campanhas em um quadro Kanban estilo Trello com comentários e acesso do cliente.',
      icon: ClipboardList,
      color: 'from-emerald-500 to-teal-500',
      textColor: 'text-emerald-500 dark:text-emerald-400',
      badge: `${jobCount} ativos`,
    },
    {
      id: 'relatorios' as const,
      title: 'Indicativos e Relatórios',
      description: 'Visualize análises de desempenho, saúde financeira de campanhas, gráficos de entregas e dados estratégicos do time.',
      icon: BarChart3,
      color: 'from-violet-500 to-fuchsia-500',
      textColor: 'text-violet-500 dark:text-violet-400',
      badge: 'Visualizar Dashboard',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto py-8 px-4" id="dashboard-home-wrapper">
      {/* Welcome Banner */}
      <div className="mb-12 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full">
            Painel Administrativo
          </span>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white mt-3">
            Sothink Marketing OS
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-md">
            Bem-vindo ao centro de operações de sua agência. Escolha um dos módulos principais abaixo para começar.
          </p>
        </div>
      </div>

      {/* 4 HUGE BUTTONS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8" id="home-modules-grid">
        {modules.map((mod) => {
          const IconComponent = mod.icon;
          return (
            <button
              key={mod.id}
              onClick={() => onSelectTab(mod.id)}
              className="group text-left bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 cursor-pointer relative overflow-hidden flex flex-col justify-between h-[280px]"
              id={`home-btn-${mod.id}`}
            >
              {/* Background gradient hint */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-radial-gradient from-amber-500/10 to-transparent dark:from-amber-500/5 group-hover:scale-125 transition-transform duration-500 pointer-events-none"></div>

              <div>
                {/* Header of Card */}
                <div className="flex items-center justify-between mb-6">
                  <div className={`p-4 rounded-2xl bg-gradient-to-br ${mod.color} text-white shadow-md`}>
                    <IconComponent size={32} />
                  </div>
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                    {mod.badge}
                  </span>
                </div>

                {/* Body */}
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-amber-500 dark:group-hover:text-amber-400 transition-colors">
                  {mod.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed line-clamp-3">
                  {mod.description}
                </p>
              </div>

              {/* Action indicator */}
              <div className="mt-4 flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-300 group-hover:translate-x-2 transition-transform duration-300">
                <span>Acessar Módulo</span>
                <ArrowRight size={14} className={mod.textColor} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom helper */}
      <div className="mt-12 text-center p-6 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800/40">
        <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed max-w-2xl mx-auto">
          💡 Os dados inseridos no sistema são salvos localmente em seu navegador temporariamente para testes. Quando sua API em PHP estiver ativa, o sistema enviará requisições AJAX reais (POST, GET, PUT, DELETE) para o seu servidor.
        </p>
      </div>
    </div>
  );
}
