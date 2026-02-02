
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, ButtonType, Sequence } from './types';
import NumberButton from './components/NumberButton';
import Modal from './components/Modal';
import { calculateEliminatedNumbers, generateMLPrediction } from './services/predictionService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    history: [],
    currentSelection: [],
    prediction: [],
    eliminated: [],
    hits: 0,
    isPredicting: false,
    showClearModal: false,
  });

  // Numbers 01 to 100
  const numbers = Array.from({ length: 100 }, (_, i) => i + 1);

  // Auto-prediction logic
  useEffect(() => {
    const handlePrediction = async () => {
      if (state.history.length >= 10) {
        setState(prev => ({ ...prev, isPredicting: true }));
        const eliminated = calculateEliminatedNumbers(state.history);
        const prediction = await generateMLPrediction(state.history, eliminated);
        setState(prev => ({
          ...prev,
          eliminated,
          prediction,
          isPredicting: false
        }));
      } else {
        setState(prev => ({ ...prev, prediction: [], eliminated: [] }));
      }
    };

    handlePrediction();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.history.length]);

  const handleNumberClick = (n: number) => {
    // If it's already selected, remove it and adjust hits if necessary
    if (state.currentSelection.includes(n)) {
      const wasHit = state.prediction.includes(n);
      setState(prev => ({
        ...prev,
        currentSelection: prev.currentSelection.filter(num => num !== n),
        hits: wasHit ? Math.max(0, prev.hits - 1) : prev.hits
      }));
      return;
    }

    // Max 20 numbers
    if (state.currentSelection.length >= 20) return;

    // Check for hits
    const isHit = state.prediction.includes(n);

    setState(prev => ({
      ...prev,
      currentSelection: [...prev.currentSelection, n],
      hits: isHit ? prev.hits + 1 : prev.hits
    }));
  };

  const handleUndo = () => {
    if (state.currentSelection.length === 0) return;
    const lastNum = state.currentSelection[state.currentSelection.length - 1];
    const wasHit = state.prediction.includes(lastNum);

    setState(prev => ({
      ...prev,
      currentSelection: prev.currentSelection.slice(0, -1),
      hits: wasHit ? Math.max(0, prev.hits - 1) : prev.hits
    }));
  };

  const handleSave = () => {
    if (state.currentSelection.length < 20) {
      alert("Selecione 20 números para salvar a sequência.");
      return;
    }
    setState(prev => ({
      ...prev,
      history: [...prev.history, prev.currentSelection],
      currentSelection: [],
      hits: 0 // Resets hits counter as per user request
    }));
  };

  const handleClearHistory = () => {
    setState(prev => ({
      ...prev,
      history: [],
      currentSelection: [],
      prediction: [],
      eliminated: [],
      hits: 0,
      showClearModal: false
    }));
  };

  const getButtonType = (n: number): ButtonType => {
    if (state.currentSelection.includes(n)) return ButtonType.SELECTED;
    if (state.eliminated.includes(n)) return ButtonType.ELIMINATED;
    if (state.prediction.includes(n)) return ButtonType.PREDICTED;
    return ButtonType.DEFAULT;
  };

  return (
    <div className="min-h-screen p-8 flex flex-col items-center max-w-[1200px] mx-auto overflow-x-hidden">
      {/* Header */}
      <header className="w-full flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">
          PALPITES DO RODRIGUES
        </h1>
        
        <div className="flex items-center gap-4 bg-slate-800/50 p-4 rounded-2xl border border-slate-700 shadow-xl">
          <div className="flex flex-col items-center px-4 border-r border-slate-600">
            <span className="text-xs text-slate-400 uppercase font-semibold">Acertos</span>
            <span className="text-3xl font-black text-green-400">{state.hits}</span>
          </div>
          <div className="flex flex-col items-center px-4">
            <span className="text-xs text-slate-400 uppercase font-semibold">Sequências</span>
            <span className="text-3xl font-black text-blue-400">{state.history.length}</span>
          </div>
        </div>
      </header>

      {/* Main Grid Section */}
      <main className="relative flex flex-col lg:flex-row gap-12 items-start justify-center">
        
        {/* The Grid */}
        <div className="flex flex-col items-center">
          <div 
            className="grid grid-cols-5 sm:grid-cols-10 gap-[25px]"
          >
            {numbers.map((n) => (
              <NumberButton
                key={n}
                number={n}
                type={getButtonType(n)}
                onClick={handleNumberClick}
              />
            ))}
          </div>

          {/* Indicators Legend */}
          <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm font-medium">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-orange-500"></div>
              <span>Seleção (20)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-green-600"></div>
              <span>Previsão (50)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-red-600"></div>
              <span>Eliminados (25)</span>
            </div>
          </div>
        </div>

        {/* Sidebar Controls */}
        <aside className="w-full lg:w-[300px] flex flex-col gap-4">
          <div className="bg-slate-800/80 border border-slate-700 p-6 rounded-3xl shadow-2xl flex flex-col gap-4 sticky top-8">
            <h2 className="text-xl font-bold mb-2">Controles</h2>
            
            <button
              onClick={handleUndo}
              disabled={state.currentSelection.length === 0}
              className="w-full py-4 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 border-b-4 border-slate-900 active:border-b-0 active:translate-y-1"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
              Desfazer Último
            </button>

            <button
              onClick={handleSave}
              disabled={state.currentSelection.length < 20}
              className="w-full py-4 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 border-b-4 border-orange-800 active:border-b-0 active:translate-y-1"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Salvar Sequência
            </button>

            <button
              onClick={() => setState(prev => ({ ...prev, showClearModal: true }))}
              className="w-full py-4 bg-red-600/20 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/50 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              Apagar Histórico
            </button>

            <div className="mt-4 p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
              <p className="text-slate-400 mb-2">Status da Previsão:</p>
              {state.history.length < 10 ? (
                <div className="flex flex-col gap-1">
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 transition-all duration-500" 
                      style={{ width: `${(state.history.length / 10) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-[10px] text-blue-400 font-semibold italic">Aguardando 10 sequências para IA...</span>
                </div>
              ) : state.isPredicting ? (
                <span className="text-orange-400 flex items-center gap-2 animate-pulse">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processando XGBoost/LSTM...
                </span>
              ) : (
                <span className="text-green-400 font-bold flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-ping"></div>
                  IA Ativa e Operando
                </span>
              )}
            </div>
          </div>
          
          {/* History List Peek */}
          <div className="mt-4 max-h-[200px] overflow-y-auto px-2">
            <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Últimas Atividades</h3>
            {state.history.slice(-5).reverse().map((seq, idx) => (
              <div key={idx} className="mb-2 text-[10px] text-slate-500 font-mono bg-slate-800/30 p-2 rounded-lg border border-slate-700/50">
                SEQ #{state.history.length - idx}: {seq.map(n => n.toString().padStart(2, '0')).join(', ')}
              </div>
            ))}
          </div>
        </aside>
      </main>

      {/* Confirmation Modal */}
      {state.showClearModal && (
        <Modal
          title="Apagar Histórico?"
          message="Esta ação é irreversível. Todas as sequências salvas e estatísticas de acerto serão perdidas."
          onConfirm={handleClearHistory}
          onCancel={() => setState(prev => ({ ...prev, showClearModal: false }))}
        />
      )}

      {/* Footer Info */}
      <footer className="mt-20 text-slate-500 text-xs text-center border-t border-slate-800 pt-8 w-full">
        &copy; 2024 PALPITES DO RODRIGUES - Sistema Avançado de Predição Numérica.
        <br />
        <span className="mt-1 block italic">IA Ensemble: Gradient Boosting (XGBoost) + Long Short-Term Memory (LSTM)</span>
      </footer>
    </div>
  );
};

export default App;
