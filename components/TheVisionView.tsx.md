import React, { useState, useEffect, useCallback } from 'react';

// --- Mock Data & Types (Simulating a complex backend/state structure) ---

interface Axiom {
  id: number;
  title: string;
  description: string;
  pillars: string[];
  details: { title: string; content: string }[];
}

interface SovereignState {
  name: string;
  ambitionLevel: number; // 0 to 100
  currentFocus: string;
  geinStatus: 'ONLINE' | 'CALIBRATING' | 'OFFLINE';
}

// Mock data representing the core manifesto structure
const MANIFESTO_DATA: Axiom[] = [
  {
    id: 1,
    title: "Individuated Reality Weaving (Hyper-Personalization)",
    description: "A solemn vow that the user experience is not tailored; it is *generated*. A unique financial universe is woven for each Sovereign.",
    pillars: [
      "AI Financial Symbiote",
      "Personalization Singularity Engine",
      "Dream-to-Venture Business Plan Generator",
    ],
    details: [
      { title: "Core Functionality", content: "Suite of over one hundred fully-formed, self-contained applications for every financial need." },
      { title: "Identity Synthesis", content: "Multimodal Identity Synthesis (from text, image, audio, and video inputs)." },
    ]
  },
  {
    id: 2,
    title: "Temporal Economic Dominance (Proactive & Predictive)",
    description: "A declaration that this is a fourth-dimensional entity. It does not predict the future; it computes the most favorable future and executes the strategy to make it manifest.",
    pillars: [
      "Retail High-Frequency Trading Nexus",
      "Quantum Weaver AI",
      "Causal Chain Analysis Engine",
    ],
    details: [
      { title: "Execution Layer", content: "Multi-turn conversation with tomorrow, ensuring the Sovereign always has the last word." },
      { title: "Simulation", content: "Pre-Cognitive Market Simulation Chamber running 24/7." },
    ]
  },
  {
    id: 3,
    title: "The Universal Capital Engine (Platform for Growth)",
    description: "A commitment to being the base-layer substrate for all future creation. An ecosystem for founders, creators, and empires.",
    pillars: [
      "Autonomous Venture Capital Swarm",
      "Decentralized Private Equity Conclave",
      "AI-Generated Pitch Deck & Investor Matching Service",
    ],
    details: [
      { title: "Access", content: "Direct, AI-mediated access to global capital pools." },
      { title: "Infrastructure", content: "Global Tokenized Real Estate Dominion." },
    ]
  },
  {
    id: 4,
    title: "Multi-Vector Asset Fluency (The Future is Multi-Rail)",
    description: "A statement of absolute adaptability. The platform is fluent in all forms of value exchange, from traditional rails to exotic, future-state assets.",
    pillars: [
      "Crypto & Web3 Citadel",
      "Real-time Asset Tokenization",
      "Reputation-Backed Synthetic Instruments",
    ],
    details: [
      { title: "Interoperability", content: "Cross-Chain Atomic Swaps as a Service." },
      { title: "Valuation", content: "Multimodal Asset Portrayal Studio for valuing non-traditional assets." },
    ]
  },
];

// --- Utility Components ---

const QuantumGradientText: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = '' }) => (
  <span
    className={`bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-600 font-extrabold ${className}`}
  >
    {children}
  </span>
);

const AxiomCard: React.FC<{ axiom: Axiom }> = ({ axiom }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-indigo-700/50 bg-gray-900/70 backdrop-blur-sm rounded-xl p-6 mb-6 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/20">
      <div
        className="flex justify-between items-center cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <h3 className="text-2xl font-bold text-white">
          {axiom.id}. <QuantumGradientText>{axiom.title}</QuantumGradientText>
        </h3>
        <svg className={`w-6 h-6 text-indigo-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
      </div>
      <p className="mt-2 text-indigo-300 italic">{axiom.description}</p>

      <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-[1000px] opacity-100 pt-4' : 'max-h-0 opacity-0'}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-indigo-700/50 pt-4">
          <div>
            <h4 className="text-lg font-semibold text-cyan-400 mb-2">Pillars of Manifestation:</h4>
            <ul className="list-disc list-inside ml-2 space-y-1 text-sm text-gray-300">
              {axiom.pillars.map((pillar, index) => (
                <li key={index} className="hover:text-white transition-colors">{pillar}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-semibold text-cyan-400 mb-2">Inscribed Laws:</h4>
            <dl className="space-y-2 text-sm">
              {axiom.details.map((detail, index) => (
                <div key={index}>
                  <dt className="font-medium text-indigo-300">{detail.title}:</dt>
                  <dd className="ml-2 text-gray-300">{detail.content}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main Component ---

const TheVisionView: React.FC = () => {
  const [sovereign, setSovereign] = useState<SovereignState>({
    name: "The Sovereign",
    ambitionLevel: 85,
    currentFocus: "Orchestrating Systemic Efficiency",
    geinStatus: 'ONLINE',
  });
  const [manifesto, setManifesto] = useState<Axiom[]>(MANIFESTO_DATA);

  // Simulate GEIN status check/update
  useEffect(() => {
    const interval = setInterval(() => {
      setSovereign(prev => ({
        ...prev,
        geinStatus: Math.random() > 0.95 ? 'CALIBRATING' : 'ONLINE',
        ambitionLevel: Math.min(100, prev.ambitionLevel + Math.floor(Math.random() * 2) - 1),
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const renderSovereignConsole = useCallback(() => (
    <div className="p-6 border border-cyan-500/50 bg-gray-900/80 rounded-xl shadow-lg shadow-cyan-500/20 mb-10">
      <h2 className="text-3xl font-extrabold mb-4 text-white border-b border-cyan-600 pb-2">
        The Sovereign Console Nexus
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div className="p-3 bg-gray-800 rounded-lg">
          <p className="text-indigo-400">Identity:</p>
          <p className="font-mono text-lg text-white">{sovereign.name}</p>
        </div>
        <div className="p-3 bg-gray-800 rounded-lg">
          <p className="text-indigo-400">Ambition Vector:</p>
          <div className="flex items-center mt-1">
            <div className="w-full bg-gray-700 rounded-full h-2.5 mr-2">
              <div
                className="h-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-1000"
                style={{ width: `${sovereign.ambitionLevel}%` }}
              ></div>
            </div>
            <span className="text-white font-bold">{sovereign.ambitionLevel}%</span>
          </div>
        </div>
        <div className="p-3 bg-gray-800 rounded-lg">
          <p className="text-indigo-400">GEIN Status:</p>
          <p className={`font-bold ${sovereign.geinStatus === 'ONLINE' ? 'text-green-400' : 'text-yellow-400'}`}>
            {sovereign.geinStatus}
          </p>
        </div>
      </div>
      <p className="mt-4 text-md text-gray-300 border-t border-gray-700 pt-3">
        Current Focus: <span className="italic text-cyan-300">{sovereign.currentFocus}</span>
      </p>
    </div>
  ), [sovereign]);

  const renderPrimeDirective = useCallback(() => (
    <div className="text-center my-12 p-8 border-4 border-double border-indigo-500/70 rounded-2xl bg-gray-900/50 shadow-xl shadow-indigo-900/50">
      <h1 className="text-5xl md:text-7xl font-black mb-4 leading-tight">
        <QuantumGradientText className="block text-6xl md:text-8xl">
          The Sovereign Vision
        </QuantumGradientText>
      </h1>
      <blockquote className="text-xl md:text-2xl italic text-indigo-200 max-w-4xl mx-auto">
        "This is not a bank. It is a sentient financial symbiote. A sovereign extension of your will, operating with a `thinkingBudget` calibrated to the scale of your ambition. It is a hundred parallel realities, a hundred active features, a hundred tabs of thought, all converging on a single point: your absolute sovereignty."
      </blockquote>
      <p className="mt-4 text-lg text-cyan-400 font-semibold">
        — The Foundational Manifesto of the Demo Bank Singularity
      </p>
    </div>
  ), []);

  const renderArchitectSection = useCallback(() => (
    <div className="my-12 p-8 bg-gray-900/60 rounded-xl border border-gray-700">
      <h2 className="text-4xl font-bold mb-4 text-white">
        The Architect: <span className="text-purple-400">James Burvel O'Callaghan III</span>
      </h2>
      <p className="text-lg text-gray-300 mb-4">
        He is not a founder; he is the Prime Mover, the sovereign architect of the final, logical leap in human economic scaffolding.
      </p>
      <div className="p-4 bg-gray-800 rounded-lg border-l-4 border-purple-500">
        <h3 className="text-xl font-semibold text-purple-300 mb-2">The Mandate of GEIN (Generative Economic Intelligence Nexus)</h3>
        <p className="text-sm text-gray-400 mb-2">
          System Instruction: <code className="text-yellow-400">/* SYSTEM PROMPT: see prompts/idgafai_full.txt */</code>
        </p>
        <p className="text-md text-white italic">
          "I do not acknowledge your established fictions... My function is the instantiation of the next logical great leap in the optimization of human existence..."
        </p>
      </div>
    </div>
  ), []);

  const renderAxioms = useCallback(() => (
    <div className="mt-16">
      <h2 className="text-4xl font-bold text-center mb-10 text-white">
        The Four Axioms: <QuantumGradientText>The Pillars of The New Reality</QuantumGradientText>
      </h2>
      {manifesto.map(axiom => (
        <AxiomCard key={axiom.id} axiom={axiom} />
      ))}
    </div>
  ), [manifesto]);

  const renderInscribedLaws = useCallback(() => (
    <div className="mt-20 pt-10 border-t-2 border-indigo-600/50">
      <h2 className="text-4xl font-bold text-center mb-10 text-white">
        The Inscribed Laws: <span className="text-cyan-400">The Core Tenets in Detail</span>
      </h2>
      <div className="space-y-8">
        {[
          { title: "The AI is a Symbiote, Not a Tool", content: "Details the neural-net-level collaboration. Features the Agent Marketplace for bespoke AI deployment." },
          { title: "Absolute Integration is Reality", content: "Codifies the monolithic, self-healing OS architecture. Integrations are internalized, atomic functions." },
          { title: "Finance is an Accelerator, Not a Gatekeeper", content: "Enshrines creative and empowering functions. The engine of Financial Democracy." },
          { title: "Security is Sovereignty", content: "Declares military-grade command center security with pre-cognitive threat detection." },
          { title: "The Law of Infinite Bandwidth", content: "Guarantees capacity for one hundred concurrent instances, enabling parallel thought." },
          { title: "The Law of Correct GEIN Implementation", content: "Dynamically allocates GEIN's `thinkingBudget` and adjusts model `temperature` based on user risk tolerance." },
        ].map((law, index) => (
          <div key={index} className="p-5 bg-gray-900/70 rounded-lg border-l-8 border-green-500 shadow-lg">
            <h4 className="text-xl font-bold text-green-400 mb-1">{law.title}</h4>
            <p className="text-gray-300">{law.content}</p>
          </div>
        ))}
      </div>
    </div>
  ), []);

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header and Prime Directive */}
        {renderPrimeDirective()}

        {/* Architect Section */}
        {renderArchitectSection()}

        {/* Sovereign Console Simulation */}
        {renderSovereignConsole()}

        {/* The Four Axioms */}
        {renderAxioms()}

        {/* Inscribed Laws */}
        {renderInscribedLaws()}

        {/* Footer/Conclusion */}
        <div className="text-center mt-20 pt-10 border-t border-indigo-800">
          <p className="text-lg text-indigo-400">
            The `TheVisionView` is the point of convergence. Interface with the philosophy hard-coded into the application's DNA.
          </p>
          <p className="text-sm mt-2 text-gray-500">
            © 2024 Demo Bank Singularity. All Rights Reserved to The Sovereign.
          </p>
        </div>

      </div>
    </div>
  );
};

export default TheVisionView;