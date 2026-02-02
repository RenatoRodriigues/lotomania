
import { GoogleGenAI } from "@google/genai";
import { Sequence } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Logic to calculate cold numbers and identify numbers to eliminate based on the rules:
 * 1. 13 Coldest numbers in history.
 * 2. 12 random from last sequence (3 odd, 6 even, 3 any), avoiding cold ones.
 */
export const calculateEliminatedNumbers = (history: Sequence[]): number[] => {
  if (history.length === 0) return [];

  // 1. Calculate frequencies
  const frequencies: Record<number, number> = {};
  for (let i = 1; i <= 100; i++) frequencies[i] = 0;
  
  history.forEach(seq => {
    seq.forEach(num => {
      frequencies[num]++;
    });
  });

  // Get 13 coldest numbers
  const coldNumbers = Object.entries(frequencies)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 13)
    .map(([num]) => parseInt(num));

  // 2. Eliminate 12 from last sequence
  const lastSequence = history[history.length - 1];
  const eligibleFromLast = lastSequence.filter(n => !coldNumbers.includes(n));
  
  const odds = eligibleFromLast.filter(n => n % 2 !== 0);
  const evens = eligibleFromLast.filter(n => n % 2 === 0);

  const selectedToEliminate: number[] = [];
  
  // Pick 3 odds
  const pickedOdds = odds.sort(() => Math.random() - 0.5).slice(0, 3);
  selectedToEliminate.push(...pickedOdds);

  // Pick 6 evens
  const pickedEvens = evens.sort(() => Math.random() - 0.5).slice(0, 6);
  selectedToEliminate.push(...pickedEvens);

  // Pick 3 remaining (to make 12 total) from what's left in the last sequence
  const remainingInLast = eligibleFromLast.filter(n => !selectedToEliminate.includes(n));
  const pickedRemaining = remainingInLast.sort(() => Math.random() - 0.5).slice(0, 3);
  selectedToEliminate.push(...pickedRemaining);

  return Array.from(new Set([...coldNumbers, ...selectedToEliminate]));
};

/**
 * Calls Gemini to simulate an ensemble of XGBoost and LSTM models for sequence prediction.
 */
export const generateMLPrediction = async (history: Sequence[], eliminated: number[]): Promise<number[]> => {
  const modelName = 'gemini-3-pro-preview';
  const remainingNumbers = Array.from({ length: 100 }, (_, i) => i + 1).filter(n => !eliminated.includes(n));
  
  const prompt = `
    Como um cientista de dados especialista em loteria e estatística, analise o histórico de sequências abaixo:
    Histórico: ${JSON.stringify(history)}
    Números Eliminados (não use): ${JSON.stringify(eliminated)}
    Candidatos Restantes: ${JSON.stringify(remainingNumbers)}

    Sua tarefa é prever os próximos 50 números que têm maior probabilidade de aparecer na próxima sequência de 20. 
    Utilize uma abordagem combinada de:
    1. Gradient Boosting (foco em padrões de frequência e saltos).
    2. LSTM (Long Short-Term Memory - foco em dependências temporais e sequenciais).

    Forneça EXATAMENTE 50 números em um array JSON. Não inclua texto adicional.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        temperature: 0.7,
        responseMimeType: "application/json",
      }
    });

    const result = JSON.parse(response.text.trim());
    if (Array.isArray(result)) {
      return result.slice(0, 50);
    }
    return [];
  } catch (error) {
    console.error("Erro na predição Gemini:", error);
    // Fallback: Random selection from remaining if AI fails
    return remainingNumbers.sort(() => Math.random() - 0.5).slice(0, 50);
  }
};
