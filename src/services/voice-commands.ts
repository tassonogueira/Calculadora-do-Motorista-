// src/services/voice-commands.ts
// Processamento local de comandos de voz para motoristas.
// Parser determinístico (sem API externa): reconhece iniciar/encerrar
// jornada, avaliar uma corrida ("corrida de 30 reais por 10 km") e
// consultas simples de custo. Retorna null quando não reconhece.

import type { DriverContext, VoiceCommandResult } from "../models/voice-analysis";

const parseNumber = (raw: string): number =>
  parseFloat(raw.replace(/\./g, "").replace(",", "."));

const formatBRL = (value: number): string =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const processVoiceCommand = async (
  userInput: string,
  ctx?: DriverContext
): Promise<VoiceCommandResult | null> => {
  const txt = userInput.toLowerCase().trim();
  if (!txt) return null;

  // --- Jornada: iniciar / encerrar ---
  if (
    txt.includes("iniciar jornada") ||
    txt.includes("começar jornada") ||
    txt.includes("comecar jornada") ||
    txt.includes("iniciar agora")
  ) {
    return { type: "status", action: "start", refinedTranscript: "Iniciar Jornada" };
  }

  if (
    txt.includes("encerrar jornada") ||
    txt.includes("parar jornada") ||
    txt.includes("encerrar agora")
  ) {
    return { type: "status", action: "stop", refinedTranscript: "Encerrar Jornada" };
  }

  // --- Corrida: "corrida de 30 reais por 10 km", "25,50 por 8 quilômetros" ---
  const rideMatch = txt.match(
    /(\d+(?:[.,]\d+)?)\s*(?:reais|r\$)?\s*(?:por|para|\/)\s*(\d+(?:[.,]\d+)?)\s*(?:km|quilômetros|quilometros|quilômetro|quilometro)/
  );
  if (rideMatch) {
    const value = parseNumber(rideMatch[1]);
    const distance = parseNumber(rideMatch[2]);
    if (value > 0 && distance > 0) {
      return {
        type: "ride",
        value,
        distance,
        refinedTranscript: `Corrida de ${formatBRL(value)} por ${distance} km`,
      };
    }
  }

  // --- Consulta: custo por km ---
  if (
    ctx &&
    (txt.includes("custo por km") ||
      txt.includes("custo do km") ||
      txt.includes("quanto custa rodar"))
  ) {
    return {
      type: "query",
      refinedTranscript: userInput,
      assistantResponse: `Seu custo variável estimado é de ${formatBRL(ctx.variableCostPerKm)} por km com o ${ctx.carName} (${ctx.consumptionKmPerL} km/l, combustível a ${formatBRL(ctx.fuelPrice)}).`,
    };
  }

  // --- Atalhos genéricos de jornada ---
  if (txt.includes("iniciar")) {
    return { type: "status", action: "start", refinedTranscript: userInput };
  }
  if (txt.includes("parar") || txt.includes("encerrar")) {
    return { type: "status", action: "stop", refinedTranscript: userInput };
  }

  return null;
};
