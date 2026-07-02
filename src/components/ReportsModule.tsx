import { BarChart3, Users, FileCheck2, ClipboardCheck, Percent, Flame, CalendarClock, TrendingUp } from 'lucide-react';
import { Client, Job, AtaReuniao } from '../types';

interface ReportsModuleProps {
  clients: Client[];
  jobs: Job[];
  atas: AtaReuniao[];
  isClientPortal?: boolean;
  clientCompanyId?: string;
}

export default function ReportsModule({ 
  clients, 
  jobs, 
  atas, 
  isClientPortal = false, 
  clientCompanyId 
}: ReportsModuleProps) {
  // Filter data based on role
  const activeJobs = isClientPortal && clientCompanyId
    ? jobs.filter(j => j.clientId === clientCompanyId)
    : jobs;

  const activeAtas = isClientPortal && clientCompanyId
    ? atas.filter(a => a.clientId === clientCompanyId)
    : atas;

  const activeClientsCount = isClientPortal
    ? 1
    : clients.length;

  // Calculando Métricas
  const totalJobs = activeJobs.length;
  const completedJobs = activeJobs.filter(j => j.status === 'Concluído').length;
  const deliveryRate = totalJobs > 0 ? Math.round((completedJobs / totalJobs) * 100) : 0;
  const inProductionJobs = activeJobs.filter(j => j.status === 'Em andamento' || j.status === 'Revisão').length;

  // Jobs por estágio
  const stagesCount = {
    'Backlog': activeJobs.filter(j => j.status === 'Backlog').length,
    'A Fazer': activeJobs.filter(j => j.status === 'A Fazer').length,
    'Em andamento': activeJobs.filter(j => j.status === 'Em andamento').length,
    'Aguardando Cliente': activeJobs.filter(j => j.status === 'Aguardando Cliente').length,
    'Revisão': activeJobs.filter(j => j.status === 'Revisão').length,
    'Concluído': activeJobs.filter(j => j.status === 'Concluído').length,
  };

  // Jobs por prioridade
  const prioritiesCount = {
    'Baixa': activeJobs.filter(j => j.prioridade === 'Baixa').length,
    'Média': activeJobs.filter(j => j.prioridade === 'Média').length,
    'Alta': activeJobs.filter(j => j.prioridade === 'Alta').length,
    'Crítica': activeJobs.filter(j => j.prioridade === 'Crítica').length,
  };

  const priorityColors = {
    'Baixa': 'bg-slate-400 dark:bg-slate-600',
    'Média': 'bg-amber-400 dark:bg-amber-500',
    'Alta': 'bg-orange-500',
    'Crítica': 'bg-red-500',
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4" id="reports-module-container">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <BarChart3 className="text-amber-500" size={32} />
          <span>{isClientPortal ? 'Seus Indicativos de Crescimento' : 'Indicativos e Relatórios Sothink'}</span>
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {isClientPortal 
            ? 'Acompanhamento em tempo real de suas metas de marketing, entregas e reuniões com a Sothink' 
            : 'Métricas agregadas de performance, volume de produção, gargalos e andamento de campanhas'
          }
        </p>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {/* KPI 1 */}
        {!isClientPortal && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-5">
            <div className="p-4 rounded-xl bg-amber-500/10 text-amber-500">
              <Users size={24} />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Clientes Parceiros</span>
              <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">{activeClientsCount}</span>
            </div>
          </div>
        )}

        {/* KPI 2 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-5">
          <div className="p-4 rounded-xl bg-indigo-500/10 text-indigo-500">
            <FileCheck2 size={24} />
          </div>
          <div>
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Atas de Reunião</span>
            <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">{activeAtas.length}</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-5">
          <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-500">
            <ClipboardCheck size={24} />
          </div>
          <div>
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Jobs Ativos</span>
            <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">{totalJobs}</span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-5">
          <div className="p-4 rounded-xl bg-rose-500/10 text-rose-500">
            <Percent size={24} />
          </div>
          <div>
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Taxa de Entrega</span>
            <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">{deliveryRate}%</span>
          </div>
        </div>
      </div>

      {/* METRIC VISUALIZATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Column 1: Stage Distribution (Visual Bar Chart) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp size={18} className="text-amber-500" />
              <span>Jobs Ativos por Estágio de Produção</span>
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Fases do Kanban</span>
          </div>

          <div className="space-y-5">
            {Object.entries(stagesCount).map(([stage, count]) => {
              const maxCount = Math.max(...Object.values(stagesCount), 1);
              const percentage = Math.round((count / maxCount) * 100);
              return (
                <div key={stage} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{stage}</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{count} {count === 1 ? 'job' : 'jobs'}</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800/60 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-amber-500 dark:bg-amber-400 rounded-full transition-all duration-1000" 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Column 2: Priorities & Production Breakdown */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6">
          
          {/* Priorities distribution */}
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Flame size={18} className="text-red-500 animate-pulse" />
                <span>Nível de Criticidade (Prioridade)</span>
              </h3>
            </div>

            <div className="space-y-4">
              {Object.entries(prioritiesCount).map(([priority, count]) => {
                const total = totalJobs > 0 ? totalJobs : 1;
                const sharePercent = Math.round((count / total) * 100);
                return (
                  <div key={priority} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className={`h-3 w-3 rounded-full ${priorityColors[priority as keyof typeof priorityColors]}`}></div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{priority}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono font-bold">
                      <span className="text-slate-900 dark:text-white">{count}</span>
                      <span className="text-slate-400">({sharePercent}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Operational highlight box */}
          <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <CalendarClock size={14} className="text-indigo-500" />
              <span>Gargalos Operacionais</span>
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Atualmente existem <span className="font-bold text-slate-800 dark:text-white">{stagesCount['Aguardando Cliente']} jobs</span> na coluna <span className="italic">"Aguardando Cliente"</span>. Certifique-se de cobrar feedbacks para desobstruir a produção de sua equipe.
            </p>
          </div>

        </div>
      </div>

      {/* Strategic Recommendation */}
      <div className="mt-8 bg-gradient-to-r from-amber-500/10 to-indigo-500/10 p-6 rounded-3xl border border-amber-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">🚀 Recomendação Estratégica Sothink</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
            Sua taxa de conclusão de campanhas está operando de forma saudável. Priorize a entrega dos jobs em andamento marcados com prioridade Alta ou Crítica para garantir consistência operacional aos parceiros comerciais.
          </p>
        </div>
      </div>
    </div>
  );
}
