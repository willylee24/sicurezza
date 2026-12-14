import { useState, useEffect, useCallback } from 'react';

// Types
interface Answer {
  value: 'si' | 'no' | 'parziale' | null;
  note: string;
}

interface FormData {
  struttura: string;
  data: string;
  visitatore: string;
  oraInizio: string;
  ruolo: string;
  oraFine: string;
  esitoComplessivo: 'conforme' | 'parzialmente_conforme' | 'non_conforme' | null;
  azioniUrgenti: string;
  responsabileAzioni: string;
  dataFollowUp: string;
  firma: string;
  noteFinali: string;
}

interface Section {
  id: string;
  title: string;
  icon: string;
  color: string;
  questions: string[];
}

// Data
const sections: Section[] = [
  {
    id: 'vie-fuga',
    title: 'Vie di Fuga ed Evacuazione',
    icon: 'fa-door-open',
    color: 'blue',
    questions: [
      'Le porte di emergenza sono libere da qualsiasi ostruzione (carrelli, mobili, scatoloni, pallet, ecc.)?',
      'Le porte antipanico si aprono facilmente e risultano prive di blocchi o impedimenti?',
      'I corridoi e le scale di emergenza sono completamente sgombri?',
      'La segnaletica delle uscite di emergenza è ben visibile e adeguatamente illuminata?',
      "L'illuminazione di emergenza risulta funzionante?"
    ]
  },
  {
    id: 'antincendio',
    title: 'Impianti Antincendio',
    icon: 'fa-fire-extinguisher',
    color: 'red',
    questions: [
      'Gli estintori sono presenti nelle posizioni previste, facilmente accessibili e non ostruiti?',
      'I sigilli e i manometri degli estintori risultano integri e in regola?',
      'Gli idranti e i naspi sono facilmente accessibili e privi di ostacoli?',
      'Gli armadi antincendio sono liberi e non vengono utilizzati come deposito?',
      'Le centrali antincendio risultano prive di segnalazioni di guasto e di allarmi disattivati?',
      'Le porte tagliafuoco si chiudono correttamente e non sono bloccate aperte con cunei o altri oggetti?'
    ]
  },
  {
    id: 'rischi-elettrici',
    title: 'Rischi Elettrici',
    icon: 'fa-bolt',
    color: 'yellow',
    questions: [
      'I quadri elettrici sono chiusi, integri e facilmente accessibili?',
      'Lo spazio davanti ai quadri elettrici è libero da materiali o altri ostacoli?',
      'Sono assenti prese multiple sovraccariche e collegamenti elettrici improvvisati?',
      'I cavi elettrici visibili sono integri, senza parti danneggiate o scoperte?',
      'I locali tecnici sono puliti e privi di materiali infiammabili?'
    ]
  },
  {
    id: 'locali-tecnici',
    title: 'Locali Tecnici e Impianti',
    icon: 'fa-gears',
    color: 'purple',
    questions: [
      'Le sale macchine, i locali HVAC e le centrali termiche sono ordinati e privi di depositi impropri?',
      'Sono assenti perdite visibili o percepibili di gas, acqua o carburanti?',
      'La ventilazione dei locali tecnici risulta corretta e priva di ostruzioni?',
      'I filtri degli impianti di climatizzazione risultano puliti, con particolare attenzione al periodo estivo?'
    ]
  },
  {
    id: 'housekeeping',
    title: 'Housekeeping e Magazzini',
    icon: 'fa-broom',
    color: 'green',
    questions: [
      'I depositi sono ordinati e privi di accumuli eccessivi di cartone o altri materiali combustibili?',
      'I prodotti chimici sono conservati correttamente e nei locali o spazi appositi?',
      'I corridoi di servizio sono liberi da materiali lasciati temporaneamente o stabilmente?',
      'I carrelli delle pulizie sono posizionati in modo da non ostruire le uscite?'
    ]
  },
  {
    id: 'cucina',
    title: 'Cucina',
    icon: 'fa-utensils',
    color: 'orange',
    questions: [
      'Le cappe e i relativi filtri risultano puliti e privi di accumuli significativi?',
      'Sono presenti e accessibili estintori idonei per incendi che coinvolgono oli e grassi?',
      'Le valvole di intercettazione del gas sono facilmente accessibili?',
      "Le aree vicine alle apparecchiature sono prive di accumuli di grasso?"
    ]
  },
  {
    id: 'esterno',
    title: "Esterno dell'Hotel",
    icon: 'fa-tree',
    color: 'emerald',
    questions: [
      'Le vie di accesso destinate ai Vigili del Fuoco sono libere e facilmente percorribili?',
      'I punti di raccolta sono chiaramente identificati e facilmente riconoscibili?',
      'Le aree esterne sono prive di rifiuti, accumuli o materiali infiammabili?'
    ]
  },
  {
    id: 'organizzativi',
    title: 'Aspetti Organizzativi',
    icon: 'fa-clipboard-list',
    color: 'indigo',
    questions: [
      'Il Manager in Duty presente conosce le procedure di emergenza applicabili alla struttura?',
      'I responsabili presenti, anche durante i periodi di ferie, sanno come gestire un\'evacuazione?',
      'I numeri di emergenza e i contatti necessari sono aggiornati e facilmente reperibili?',
      'Il registro dei controlli risulta aggiornato?',
      'Le attività delle ditte esterne che lavorano in hotel sono adeguatamente controllate e coordinate?'
    ]
  },
  {
    id: 'calore',
    title: 'Focus Ondate di Calore',
    icon: 'fa-temperature-high',
    color: 'rose',
    questions: [
      'I quadri elettrici, in particolare quelli situati in copertura o in aree esposte al caldo, presentano condizioni normali e nessun segno di surriscaldamento?',
      'Gli impianti di climatizzazione risultano correttamente funzionanti?',
      'I locali tecnici sono privi di accumuli significativi di polvere?',
      'Le apparecchiature elettriche non necessarie risultano spente e non vengono lasciate inutilmente in funzione?',
      'Durante il sopralluogo sono assenti odori di bruciato o altre anomalie riconducibili agli impianti?',
      'Nei periodi di caldo intenso viene garantita una maggiore frequenza dei controlli nei locali tecnici e nelle aree con elevato assorbimento elettrico?'
    ]
  }
];

// Calculate total questions
const totalQuestions = sections.reduce((acc, s) => acc + s.questions.length, 0);

// Helper to get question global index
function getGlobalIndex(sectionIdx: number, questionIdx: number): number {
  let count = 0;
  for (let i = 0; i < sectionIdx; i++) {
    count += sections[i].questions.length;
  }
  return count + questionIdx;
}

// Main App
export default function App() {
  const [formData, setFormData] = useState<FormData>(() => {
    const saved = localStorage.getItem('checklist_form');
    if (saved) return JSON.parse(saved);
    return {
      struttura: '',
      data: new Date().toISOString().split('T')[0],
      visitatore: '',
      oraInizio: new Date().toTimeString().slice(0, 5),
      ruolo: '',
      oraFine: '',
      esitoComplessivo: null,
      azioniUrgenti: '',
      responsabileAzioni: '',
      dataFollowUp: '',
      firma: '',
      noteFinali: ''
    };
  });

  const [answers, setAnswers] = useState<Record<string, Answer>>(() => {
    const saved = localStorage.getItem('checklist_answers');
    if (saved) return JSON.parse(saved);
    const initial: Record<string, Answer> = {};
    let globalIdx = 1;
    sections.forEach(section => {
      section.questions.forEach(() => {
        initial[String(globalIdx)] = { value: null, note: '' };
        globalIdx++;
      });
    });
    return initial;
  });

  const [activeSection, setActiveSection] = useState(0);
  const [showNav, setShowNav] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  // Auto-save
  useEffect(() => {
    localStorage.setItem('checklist_form', JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    localStorage.setItem('checklist_answers', JSON.stringify(answers));
  }, [answers]);

  // Calculate progress
  const answeredCount = Object.values(answers).filter(a => a.value !== null).length;
  const progress = Math.round((answeredCount / totalQuestions) * 100);

  // Section completion
  const getSectionProgress = useCallback((sectionIdx: number) => {
    const section = sections[sectionIdx];
    let answered = 0;
    let globalIdx = getGlobalIndex(sectionIdx, 0) + 1;
    section.questions.forEach(() => {
      if (answers[String(globalIdx)]?.value !== null) answered++;
      globalIdx++;
    });
    return { answered, total: section.questions.length, complete: answered === section.questions.length };
  }, [answers]);

  // Handlers
  const setAnswer = (questionKey: string, value: 'si' | 'no' | 'parziale') => {
    setAnswers(prev => ({
      ...prev,
      [questionKey]: { ...prev[questionKey], value: prev[questionKey]?.value === value ? null : value }
    }));
  };

  const setNote = (questionKey: string, note: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionKey]: { ...prev[questionKey], note }
    }));
  };

  const resetAll = () => {
    if (confirm('Sei sicuro di voler resettare tutta la checklist? Tutti i dati verranno persi.')) {
      localStorage.removeItem('checklist_form');
      localStorage.removeItem('checklist_answers');
      window.location.reload();
    }
  };

  const printReport = () => {
    window.print();
  };

  // Color mapping
  const colorMap: Record<string, { bg: string; text: string; border: string; light: string }> = {
    blue: { bg: 'bg-blue-600', text: 'text-blue-600', border: 'border-blue-200', light: 'bg-blue-50' },
    red: { bg: 'bg-red-600', text: 'text-red-600', border: 'border-red-200', light: 'bg-red-50' },
    yellow: { bg: 'bg-yellow-500', text: 'text-yellow-600', border: 'border-yellow-200', light: 'bg-yellow-50' },
    purple: { bg: 'bg-purple-600', text: 'text-purple-600', border: 'border-purple-200', light: 'bg-purple-50' },
    green: { bg: 'bg-green-600', text: 'text-green-600', border: 'border-green-200', light: 'bg-green-50' },
    orange: { bg: 'bg-orange-500', text: 'text-orange-600', border: 'border-orange-200', light: 'bg-orange-50' },
    emerald: { bg: 'bg-emerald-600', text: 'text-emerald-600', border: 'border-emerald-200', light: 'bg-emerald-50' },
    indigo: { bg: 'bg-indigo-600', text: 'text-indigo-600', border: 'border-indigo-200', light: 'bg-indigo-50' },
    rose: { bg: 'bg-rose-500', text: 'text-rose-600', border: 'border-rose-200', light: 'bg-rose-50' }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-800 to-blue-600 text-white sticky top-0 z-50 shadow-lg no-print">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <i className="fas fa-shield-halved text-lg"></i>
              </div>
              <div>
                <h1 className="text-lg font-bold leading-tight">Checklist Sopralluogo</h1>
                <p className="text-blue-200 text-xs">Sicurezza e Prevenzione</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowNav(!showNav)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                title="Navigazione sezioni"
              >
                <i className="fas fa-list"></i>
              </button>
              <button
                onClick={resetAll}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                title="Reset"
              >
                <i className="fas fa-rotate-left"></i>
              </button>
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-blue-200">Progresso compilazione</span>
              <span className="font-bold">{answeredCount}/{totalQuestions} ({progress}%)</span>
            </div>
            <div className="progress-bar">
              <div 
                className={`progress-fill ${progress === 100 ? 'bg-green-400' : 'bg-white'}`}
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Panel */}
      {showNav && (
        <div className="fixed inset-0 z-40 bg-black/50 no-print" onClick={() => setShowNav(false)}>
          <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-gray-100 sticky top-0 bg-white z-10">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-800">Sezioni</h3>
                <button onClick={() => setShowNav(false)} className="p-2 rounded-lg hover:bg-gray-100">
                  <i className="fas fa-times text-gray-500"></i>
                </button>
              </div>
            </div>
            <div className="p-3 space-y-1">
              {sections.map((section, idx) => {
                const sp = getSectionProgress(idx);
                return (
                  <button
                    key={section.id}
                    onClick={() => { setActiveSection(idx); setShowNav(false); setShowSummary(false); }}
                    className={`nav-item w-full text-left ${activeSection === idx && !showSummary ? 'nav-item-active' : 'nav-item-inactive'} ${sp.complete ? 'nav-item-complete' : ''}`}
                  >
                    <i className={`fas ${section.icon} w-5 text-center ${sp.complete ? 'text-green-500' : ''}`}></i>
                    <span className="flex-1 truncate">{section.title}</span>
                    <span className="text-xs opacity-70">{sp.answered}/{sp.total}</span>
                  </button>
                );
              })}
              <button
                onClick={() => { setShowSummary(true); setShowNav(false); }}
                className={`nav-item w-full text-left ${showSummary ? 'nav-item-active' : 'nav-item-inactive'}`}
              >
                <i className="fas fa-flag-checkered w-5 text-center"></i>
                <span className="flex-1">Riepilogo</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 pb-24">
        {!showSummary ? (
          <>
            {/* Form Header Section */}
            <div className="section-card mb-6 p-5">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <i className="fas fa-building text-blue-600"></i>
                Dati del Sopralluogo
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Struttura / Hotel</label>
                  <input
                    type="text"
                    value={formData.struttura}
                    onChange={e => setFormData({ ...formData, struttura: e.target.value })}
                    placeholder="Nome della struttura"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Data</label>
                  <input
                    type="date"
                    value={formData.data}
                    onChange={e => setFormData({ ...formData, data: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Effettua la visita</label>
                  <input
                    type="text"
                    value={formData.visitatore}
                    onChange={e => setFormData({ ...formData, visitatore: e.target.value })}
                    placeholder="Nome e cognome"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Ruolo / Funzione</label>
                  <input
                    type="text"
                    value={formData.ruolo}
                    onChange={e => setFormData({ ...formData, ruolo: e.target.value })}
                    placeholder="es. Responsabile Sicurezza"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Ora inizio</label>
                  <input
                    type="time"
                    value={formData.oraInizio}
                    onChange={e => setFormData({ ...formData, oraInizio: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Ora fine</label>
                  <input
                    type="time"
                    value={formData.oraFine}
                    onChange={e => setFormData({ ...formData, oraFine: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  />
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6">
              <p className="text-sm text-blue-800">
                <i className="fas fa-info-circle mr-2"></i>
                <strong>Istruzioni:</strong> Percorrere fisicamente le aree della struttura e rispondere in base a quanto osservato. 
                Per ogni voce selezionare <strong>Sì</strong>, <strong>No</strong> o <strong>Parziale</strong> e utilizzare il campo note per anomalie, ubicazione, azioni richieste o altre osservazioni.
              </p>
            </div>

            {/* Section Navigation Pills */}
            <div className="flex overflow-x-auto gap-2 mb-6 pb-2 no-print scrollbar-hide">
              {sections.map((section, idx) => {
                const sp = getSectionProgress(idx);
                const colors = colorMap[section.color];
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(idx)}
                    className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium border transition-all ${
                      activeSection === idx 
                        ? `${colors.bg} text-white border-transparent shadow-md` 
                        : `bg-white ${colors.text} ${colors.border} hover:shadow-sm`
                    }`}
                  >
                    <i className={`fas ${section.icon} text-xs`}></i>
                    <span className="whitespace-nowrap">{section.title}</span>
                    {sp.complete && <i className="fas fa-check text-xs"></i>}
                  </button>
                );
              })}
            </div>

            {/* Current Section */}
            {(() => {
              const section = sections[activeSection];
              const colors = colorMap[section.color];
              const startIdx = getGlobalIndex(activeSection, 0) + 1;
              const sp = getSectionProgress(activeSection);

              return (
                <div className="section-card">
                  {/* Section Header */}
                  <div className={`${colors.light} px-5 py-4 border-b ${colors.border}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 ${colors.bg} rounded-lg flex items-center justify-center text-white`}>
                          <i className={`fas ${section.icon}`}></i>
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">{section.title}</h3>
                          <p className="text-xs text-gray-500">{sp.answered} di {sp.total} completati</p>
                        </div>
                      </div>
                      {sp.complete && (
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
                          <i className="fas fa-check mr-1"></i>Completato
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Questions */}
                  <div className="divide-y divide-gray-100">
                    {section.questions.map((question, qIdx) => {
                      const globalIdx = startIdx + qIdx;
                      const key = String(globalIdx);
                      const answer = answers[key];

                      return (
                        <div key={key} className="p-5">
                          <div className="flex items-start gap-3 mb-3">
                            <span className={`flex-shrink-0 w-7 h-7 ${colors.bg} text-white rounded-full flex items-center justify-center text-xs font-bold`}>
                              {globalIdx}
                            </span>
                            <p className="text-gray-800 font-medium leading-relaxed pt-0.5">{question}</p>
                          </div>
                          
                          <div className="ml-10">
                            <div className="flex flex-wrap gap-2 mb-3">
                              <button
                                onClick={() => setAnswer(key, 'si')}
                                className={`radio-btn radio-btn-yes ${answer?.value === 'si' ? 'active' : ''}`}
                              >
                                <i className="fas fa-check mr-2"></i>Sì
                              </button>
                              <button
                                onClick={() => setAnswer(key, 'no')}
                                className={`radio-btn radio-btn-no ${answer?.value === 'no' ? 'active' : ''}`}
                              >
                                <i className="fas fa-times mr-2"></i>No
                              </button>
                              <button
                                onClick={() => setAnswer(key, 'parziale')}
                                className={`radio-btn radio-btn-partial ${answer?.value === 'parziale' ? 'active' : ''}`}
                              >
                                <i className="fas fa-minus mr-2"></i>Parziale
                              </button>
                            </div>
                            <textarea
                              value={answer?.note || ''}
                              onChange={e => setNote(key, e.target.value)}
                              placeholder="Note, anomalie, ubicazione, azioni richieste..."
                              rows={2}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Section Navigation */}
                  <div className="px-5 py-4 border-t border-gray-100 flex justify-between no-print">
                    <button
                      onClick={() => setActiveSection(Math.max(0, activeSection - 1))}
                      disabled={activeSection === 0}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
                    >
                      <i className="fas fa-arrow-left"></i> Precedente
                    </button>
                    {activeSection < sections.length - 1 ? (
                      <button
                        onClick={() => setActiveSection(activeSection + 1)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white ${colors.bg} hover:opacity-90 transition`}
                      >
                        Successiva <i className="fas fa-arrow-right"></i>
                      </button>
                    ) : (
                      <button
                        onClick={() => setShowSummary(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-green-600 hover:bg-green-700 transition"
                      >
                        Riepilogo <i className="fas fa-flag-checkered"></i>
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </>
        ) : (
          /* Summary Section */
          <SummaryView
            formData={formData}
            setFormData={setFormData}
            answers={answers}
            sections={sections}
            colorMap={colorMap}
            getGlobalIndex={getGlobalIndex}
            onBack={() => setShowSummary(false)}
            onPrint={printReport}
          />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg no-print z-30">
        <div className="max-w-4xl mx-auto flex">
          <button
            onClick={() => { setShowSummary(false); }}
            className={`flex-1 flex flex-col items-center py-3 text-xs font-medium transition ${!showSummary ? 'text-blue-600' : 'text-gray-400'}`}
          >
            <i className="fas fa-clipboard-check text-lg mb-1"></i>
            Checklist
          </button>
          <button
            onClick={() => setShowNav(true)}
            className="flex-1 flex flex-col items-center py-3 text-xs font-medium text-gray-400 transition hover:text-gray-600"
          >
            <i className="fas fa-list text-lg mb-1"></i>
            Sezioni
          </button>
          <button
            onClick={() => setShowSummary(true)}
            className={`flex-1 flex flex-col items-center py-3 text-xs font-medium transition ${showSummary ? 'text-blue-600' : 'text-gray-400'}`}
          >
            <i className="fas fa-chart-bar text-lg mb-1"></i>
            Riepilogo
          </button>
          <button
            onClick={printReport}
            className="flex-1 flex flex-col items-center py-3 text-xs font-medium text-gray-400 transition hover:text-gray-600"
          >
            <i className="fas fa-print text-lg mb-1"></i>
            Stampa
          </button>
        </div>
      </nav>
    </div>
  );
}

// Summary Component
function SummaryView({ formData, setFormData, answers, sections, colorMap, getGlobalIndex, onBack, onPrint }: {
  formData: FormData;
  setFormData: (d: FormData) => void;
  answers: Record<string, Answer>;
  sections: Section[];
  colorMap: Record<string, { bg: string; text: string; border: string; light: string }>;
  getGlobalIndex: (s: number, q: number) => number;
  onBack: () => void;
  onPrint: () => void;
}) {
  // Stats
  let siCount = 0, noCount = 0, parzialeCount = 0, nonCompilati = 0;
  Object.values(answers).forEach(a => {
    if (a.value === 'si') siCount++;
    else if (a.value === 'no') noCount++;
    else if (a.value === 'parziale') parzialeCount++;
    else nonCompilati++;
  });

  return (
    <div>
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{siCount}</div>
          <div className="text-xs text-green-700 font-medium">Conformi</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{noCount}</div>
          <div className="text-xs text-red-700 font-medium">Non Conformi</div>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-amber-600">{parzialeCount}</div>
          <div className="text-xs text-amber-700 font-medium">Parziali</div>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-gray-600">{nonCompilati}</div>
          <div className="text-xs text-gray-700 font-medium">Da Compilare</div>
        </div>
      </div>

      {/* Overall Result */}
      <div className="section-card mb-6 p-5">
        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
          <i className="fas fa-flag-checkered text-blue-600"></i>
          Esito Complessivo
        </h3>
        <div className="flex flex-wrap gap-3">
          {([
            { value: 'conforme', label: 'Conforme', icon: 'fa-check-circle', color: 'green' },
            { value: 'parzialmente_conforme', label: 'Parz. Conforme', icon: 'fa-exclamation-circle', color: 'amber' },
            { value: 'non_conforme', label: 'Non Conforme', icon: 'fa-times-circle', color: 'red' }
          ] as const).map(option => (
            <button
              key={option.value}
              onClick={() => setFormData({ ...formData, esitoComplessivo: formData.esitoComplessivo === option.value ? null : option.value })}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 font-medium transition-all ${
                formData.esitoComplessivo === option.value
                  ? option.color === 'green' ? 'border-green-500 bg-green-50 text-green-700'
                    : option.color === 'amber' ? 'border-amber-500 bg-amber-50 text-amber-700'
                    : 'border-red-500 bg-red-50 text-red-700'
                  : 'border-gray-200 text-gray-500 hover:border-gray-300'
              }`}
            >
              <i className={`fas ${option.icon}`}></i>
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Actions Required */}
      <div className="section-card mb-6 p-5">
        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
          <i className="fas fa-exclamation-triangle text-amber-500"></i>
          Azioni e Follow-up
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Azioni urgenti richieste</label>
            <textarea
              value={formData.azioniUrgenti}
              onChange={e => setFormData({ ...formData, azioniUrgenti: e.target.value })}
              placeholder="Descrivere le azioni urgenti necessarie..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Responsabile azioni</label>
              <input
                type="text"
                value={formData.responsabileAzioni}
                onChange={e => setFormData({ ...formData, responsabileAzioni: e.target.value })}
                placeholder="Nome responsabile"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Data follow-up</label>
              <input
                type="date"
                value={formData.dataFollowUp}
                onChange={e => setFormData({ ...formData, dataFollowUp: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Firma</label>
            <input
              type="text"
              value={formData.firma}
              onChange={e => setFormData({ ...formData, firma: e.target.value })}
              placeholder="Firma di chi ha effettuato la visita"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Note finali / anomalie principali</label>
            <textarea
              value={formData.noteFinali}
              onChange={e => setFormData({ ...formData, noteFinali: e.target.value })}
              placeholder="Riepilogo delle anomalie principali riscontrate..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
            />
          </div>
        </div>
      </div>

      {/* Section-by-section summary */}
      <div className="section-card mb-6">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <i className="fas fa-list-check text-blue-600"></i>
            Dettaglio per Sezione
          </h3>
        </div>
        <div className="divide-y divide-gray-100">
          {sections.map((section, sIdx) => {
            const colors = colorMap[section.color];
            const startIdx = getGlobalIndex(sIdx, 0) + 1;
            let sSi = 0, sNo = 0, sParz = 0, sNull = 0;
            
            section.questions.forEach((_, qIdx) => {
              const a = answers[String(startIdx + qIdx)];
              if (a?.value === 'si') sSi++;
              else if (a?.value === 'no') sNo++;
              else if (a?.value === 'parziale') sParz++;
              else sNull++;
            });

            return (
              <div key={section.id} className="p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-8 h-8 ${colors.bg} rounded-lg flex items-center justify-center text-white text-sm`}>
                    <i className={`fas ${section.icon}`}></i>
                  </div>
                  <span className="font-medium text-gray-800 text-sm flex-1">{section.title}</span>
                </div>
                <div className="ml-11 flex flex-wrap gap-2 text-xs">
                  {sSi > 0 && <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">{sSi} Sì</span>}
                  {sNo > 0 && <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">{sNo} No</span>}
                  {sParz > 0 && <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">{sParz} Parziale</span>}
                  {sNull > 0 && <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{sNull} Da fare</span>}
                </div>
                {/* Show items with NO or PARZIALE */}
                {section.questions.map((q, qIdx) => {
                  const a = answers[String(startIdx + qIdx)];
                  if (a?.value === 'no' || a?.value === 'parziale') {
                    return (
                      <div key={qIdx} className="ml-11 mt-2 p-2 bg-gray-50 rounded-lg text-xs">
                        <span className={`font-medium ${a.value === 'no' ? 'text-red-600' : 'text-amber-600'}`}>
                          #{startIdx + qIdx} {a.value === 'no' ? '✗ NON CONFORME' : '⚠ PARZIALE'}:
                        </span>
                        <span className="text-gray-700 ml-1">{q}</span>
                        {a.note && <p className="text-gray-500 mt-1 italic">Note: {a.note}</p>}
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 no-print">
        <button
          onClick={onBack}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition"
        >
          <i className="fas fa-arrow-left"></i> Torna alla Checklist
        </button>
        <button
          onClick={onPrint}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition shadow-lg shadow-blue-200"
        >
          <i className="fas fa-print"></i> Stampa Report
        </button>
      </div>
    </div>
  );
}
