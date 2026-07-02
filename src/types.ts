/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Responsavel {
  id: string;
  nome: string;
  cargo: string;
  email: string;
  telefone: string;
  whatsapp: string;
  dataAniversario: string;
}

export interface Client {
  id: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  inscricaoEstadual: string;
  endereco: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
  telefone: string;
  whatsapp: string;
  email: string;
  site: string;
  instagram: string;
  facebook: string;
  situacao?: string;
  dataAbertura?: string;
  cnae?: string;
  responsaveis: Responsavel[];
  username?: string;
  password?: string;
  permitirAcesso: boolean;
}

export interface ActionItem {
  id: string;
  tarefa: string;
  responsavel: string;
  prazo: string;
  status: 'Pendente' | 'Em Andamento' | 'Concluído';
}

export interface AtaReuniao {
  id: string;
  clientId: string;
  clientNome?: string;
  data: string;
  hora: string;
  local: string;
  tipo: 'Presencial' | 'Online' | 'Híbrida';
  responsavel: string;
  participantesInternos: string[]; // ids dos responsaveis do cliente
  participantesExternos: string; // texto livre para convidados
  objetivo: string;
  assuntosDiscutidos: string;
  decisoesTomadas: string;
  pendencias: string;
  proximosPassos: string;
  observacoes: string;
  acoes: ActionItem[];
  anexos: string[]; // nomes dos arquivos
}

export interface ChecklistItem {
  id: string;
  texto: string;
  concluido: boolean;
}

export interface Comment {
  id: string;
  autor: string;
  avatar?: string;
  texto: string;
  dataHora: string;
}

export interface HistoryLog {
  id: string;
  texto: string;
  dataHora: string;
}

export type JobStatus = 'Backlog' | 'A Fazer' | 'Em andamento' | 'Aguardando Cliente' | 'Revisão' | 'Concluído';
export type JobPriority = 'Baixa' | 'Média' | 'Alta' | 'Crítica';

export interface Job {
  id: string;
  clientId: string;
  clientNome?: string;
  titulo: string;
  briefing: string;
  descricao: string;
  prioridade: JobPriority;
  status: JobStatus;
  dataCriacao: string;
  dataEntrega: string;
  responsavel: string;
  etiquetas: string[];
  checklist: ChecklistItem[];
  comentarios: Comment[];
  historico: HistoryLog[];
  anexos: string[];
  permitirAcessoCliente: boolean;
  clienteUsername?: string;
  clientePassword?: string;
}
