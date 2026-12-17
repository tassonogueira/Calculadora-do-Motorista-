// src/models/voice-analysis.ts
// Tipos do módulo de comandos de voz do motorista.

/** Contexto do motorista usado para interpretar um comando de voz. */
export interface DriverContext {
  carName: string;
  consumptionKmPerL: number;
  fuelPrice: number;
  variableCostPerKm: number;
  fixedCostDaily: number;
  platform: string;
  category: string;
  taxPercent: number;
}

/** Resultado de um comando de voz interpretado localmente. */
export interface VoiceCommandResult {
  type: 'status' | 'ride' | 'query';
  refinedTranscript?: string;
  assistantResponse?: string;
  distance?: number;
  value?: number;
  destination?: string;
  action?: 'start' | 'stop';
}

/** Alias mantido para compatibilidade com o nome original do modelo. */
export type VoiceAnalysis = VoiceCommandResult;
