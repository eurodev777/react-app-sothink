import React, { useState } from 'react';
import { 
  Building2, Briefcase, FileText, BarChart3, MessageSquare, ClipboardCheck, 
  Send, ExternalLink, ShieldAlert, LogOut, CheckCircle 
} from 'lucide-react';
import { Client, Job, AtaReuniao } from '../types';
import ReportsModule from './ReportsModule';

interface ClientPortalProps {
  clientUser: { id: string; nomeFantasia: string; razaoSocial: string };
  jobs: Job[];
  atas: AtaReuniao[];
  onUpdateJob: (job: Job) => void;
  onLogout: () => void;
  showToast: (message: string, type: 'success' | 'error') => void;
}

export default function ClientPortal({ 
  clientUser, 
  jobs, 
  atas, 
  onUpdateJob, 
  onLogout, 
  showToast 
}: ClientPortalProps) {
  const [activeTab, setActiveTab] = useState<'jobs' | 'atas' | 'relatorios'>('jobs');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [newCommentText, setNewCommentText] = useState('');

  // Filter ONLY jobs from this client that have client access enabled
  const allowedJobs = jobs.filter(
    (j) => j.clientId === clientUser.id && j.permitirAcessoCliente
  );

  // Filter ONLY minutes of this client
  const allowedAtas = atas.filter((a) => a.clientId === clientUser.id);

  const handleSendComment = (e: React.FormEvent, jobId: string) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const targetJob = jobs.find((j) => j.id === jobId);
    if (!targetJob) return;

    const newComment = {
      id: 'cmt_cli_' + Date.now(),
      autor: `Cliente (${clientUser.nomeFantasia})`,
      texto: newCommentText,
      dataHora: new Date().toLocaleString('pt-BR')
    };

    const updatedJob: Job = {
      ...targetJob,
      comentarios: [...targetJob.comentarios, newComment],
      historico: [
        {
          id: 'log_cli_' + Date.now(),
          texto: `Novo feedback enviado pelo Cliente através do Portal do Cliente.`,
          dataHora: new Date().toLocaleString('pt-BR')
        },
        ...targetJob.historico
      ]
    };

    onUpdateJob(updatedJob);
    // Sync the selected job state if open
    setSelectedJob(updatedJob);
    setNewCommentText('');
    showToast('Feedback enviado com sucesso ao time Sothink!', 'success');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors duration-300" id="client-portal-wrapper">
      {/* Top navbar */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-4 px-6 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-lg shadow-sm">
              S
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>Portal do Cliente</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              </h1>
              <p className="text-xs text-slate-400 font-semibold">{clientUser.nomeFantasia} ({clientUser.razaoSocial})</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => { setActiveTab('jobs'); setSelectedJob(null); }}
              className={`px-4 py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'jobs' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Briefcase size={14} />
              Meus Jobs
            </button>
            <button
              onClick={() => { setActiveTab('atas'); setSelectedJob(null); }}
              className={`px-4 py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'atas' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <FileText size={14} />
              Minhas Atas
            </button>
            <button
              onClick={() => { setActiveTab('relatorios'); setSelectedJob(null); }}
              className={`px-4 py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'relatorios' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <BarChart3 size={14} />
              Desempenho
            </button>
          </nav>

          {/* Logout */}
          <button
            onClick={onLogout}
            className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1.5 cursor-pointer"
            id="client-portal-logout"
          >
            <LogOut size={14} />
            <span>Sair do Painel</span>
          </button>
        </div>
      </header>

      {/* Main content body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        
        {/* TAB 1: MEUS JOBS */}
        {activeTab === 'jobs' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* List column */}
            <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-md">Campanhas e Produções Ativas</h3>
              
              {allowedJobs.length === 0 ? (
                <div className="text-center py-12 text-slate-400 dark:text-slate-500">
                  <Briefcase size={28} className="mx-auto mb-2 opacity-60" />
                  <p className="text-xs">Nenhum job compartilhado com você no momento.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {allowedJobs.map((job) => (
                    <button
                      key={job.id}
                      onClick={() => setSelectedJob(job)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                        selectedJob?.id === job.id
                          ? 'border-amber-500 bg-amber-500/5'
                          : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 hover:border-slate-200'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Sothink Produção</span>
                        <span className="text-[8px] font-bold bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded-full">{job.status}</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1.5">{job.titulo}</h4>
                      <p className="text-[10px] text-slate-500 mt-2 font-mono">Entrega: {job.dataEntrega || 'A alinhar'}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Read-only interactive detail view */}
            <div className="lg:col-span-2">
              {selectedJob ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6" id="client-job-detail-panel">
                  
                  {/* Title & Stage */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 gap-2">
                    <div>
                      <span className="text-[9px] font-bold text-amber-500 uppercase tracking-widest bg-amber-500/10 px-2.5 py-1 rounded-full">Atendimento Sothink</span>
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-3.5">{selectedJob.titulo}</h2>
                    </div>
                    
                    <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                      <span className="text-[9px] text-slate-400 uppercase block font-bold">Progresso / Fase</span>
                      <span className="font-bold text-amber-500">{selectedJob.status}</span>
                    </div>
                  </div>

                  {/* Briefing */}
                  {selectedJob.briefing && (
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Briefing Compartilhado</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800 whitespace-pre-wrap leading-relaxed">
                        {selectedJob.briefing}
                      </p>
                    </div>
                  )}

                  {/* Checklist (View only) */}
                  {selectedJob.checklist.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Etapas de Trabalho</h4>
                      <div className="space-y-2">
                        {selectedJob.checklist.map((item) => (
                          <div key={item.id} className="flex items-center gap-2.5 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 text-xs">
                            {item.concluido ? (
                              <CheckCircle size={16} className="text-emerald-500 shrink-0" />
                            ) : (
                              <span className="h-4 w-4 rounded-full border border-slate-300 dark:border-slate-700 shrink-0"></span>
                            )}
                            <span className={item.concluido ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300 font-semibold'}>
                              {item.texto}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Discussion with Agency */}
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                      <MessageSquare size={14} />
                      <span>Fale com o Atendimento da Sothink</span>
                    </h4>

                    {/* Comments list */}
                    <div className="space-y-3 mb-4 max-h-[180px] overflow-y-auto pr-1">
                      {selectedJob.comentarios.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">Nenhum comentário enviado. Envie seu feedback abaixo!</p>
                      ) : (
                        selectedJob.comentarios.map((cmt) => (
                          <div key={cmt.id} className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-bold text-slate-800 dark:text-white">{cmt.autor}</span>
                              <span className="text-[9px] text-slate-400 font-mono">{cmt.dataHora}</span>
                            </div>
                            <p className="text-slate-600 dark:text-slate-300">{cmt.texto}</p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Send feedback form */}
                    <form onSubmit={(e) => handleSendComment(e, selectedJob.id)} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Escreva sua observação, solicitação ou feedback..."
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-xs text-slate-900 dark:text-white"
                        id="client-comment-input"
                      />
                      <button
                        type="submit"
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-5 rounded-xl flex items-center justify-center gap-1.5 text-xs shrink-0 cursor-pointer"
                        id="client-send-comment-btn"
                      >
                        <Send size={12} />
                        <span>Enviar</span>
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-100/50 dark:bg-slate-900/30 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-12 text-center text-slate-400">
                  <Building2 size={36} className="mx-auto mb-3 opacity-60" />
                  <p className="text-xs">Selecione uma campanha ou job ativo ao lado para abrir as informações, anexos e enviar feedbacks diretos.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MINHAS ATAS DE REUNIAO */}
        {activeTab === 'atas' && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="font-bold text-slate-900 dark:text-white text-md mb-6">Suas Atas de Reunião com a Sothink</h3>
            
            {allowedAtas.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-12">Nenhuma reunião de alinhamento registrada ainda.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {allowedAtas.map((ata) => (
                  <div key={ata.id} className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-900">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{ata.data}</span>
                      <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-full font-bold">{ata.tipo}</span>
                    </div>

                    <div className="text-xs space-y-2">
                      <p className="font-bold text-slate-800 dark:text-slate-200">Objetivo: <span className="font-normal">{ata.objetivo}</span></p>
                      {ata.assuntosDiscutidos && <p className="text-slate-500"><span className="font-semibold text-slate-700 dark:text-slate-300">Pautas:</span> {ata.assuntosDiscutidos}</p>}
                      {ata.decisoesTomadas && <p className="text-slate-500"><span className="font-semibold text-slate-700 dark:text-slate-300">Decisões:</span> {ata.decisoesTomadas}</p>}
                    </div>

                    {ata.acoes.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-900 space-y-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Ações Acordadas</span>
                        <div className="space-y-1">
                          {ata.acoes.map((act) => (
                            <div key={act.id} className="flex justify-between text-[11px] text-slate-600 dark:text-slate-400">
                              <span>• {act.tarefa}</span>
                              <span className="font-semibold text-amber-500">{act.status}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: RELATORIOS DE DESEMPENHO */}
        {activeTab === 'relatorios' && (
          <ReportsModule 
            clients={[]} 
            jobs={jobs} 
            atas={atas} 
            isClientPortal={true} 
            clientCompanyId={clientUser.id} 
          />
        )}

      </main>
    </div>
  );
}
