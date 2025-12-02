import React, { useState, useCallback, useMemo } from 'react';

// --- TYPE DEFINITIONS ---

type Severity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational';

interface Vulnerability {
  id: string;
  line: number;
  endLine?: number;
  severity: Severity;
  title: string;
  description: string;
  vulnerableCodeSnippet: string;
  suggestedFix: string;
  cwe?: string;
}

interface AuditReport {
  summary: {
    score: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    informational: number;
  };
  vulnerabilities: Vulnerability[];
  timestamp: string;
}

type AuditStatus = 'idle' | 'loading' | 'success' | 'error';

// --- SVG ICONS ---

const AlertTriangleIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path>
    <path d="M12 9v4"></path><path d="M12 17h.01"></path>
  </svg>
);

const CheckCircleIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  </svg>
);

const InfoIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="16" x2="12" y2="12"></line>
        <line x1="12" y1="8" x2="12.01" y2="8"></line>
    </svg>
);

const CodeIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="16 18 22 12 16 6"></polyline>
        <polyline points="8 6 2 12 8 18"></polyline>
    </svg>
);

const ShieldIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
    </svg>
);


// --- MOCK AI AUDIT API ---

const mockApiAudit = (code: string): Promise<AuditReport> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (code.trim().length < 50) {
        reject(new Error("Contract code is too short to provide a meaningful analysis. Please provide a more complete contract."));
        return;
      }

      // Simulate finding vulnerabilities based on keywords
      const vulnerabilities: Vulnerability[] = [];

      if (code.includes('.call.value')) {
        vulnerabilities.push({
          id: 'vuln-1',
          line: code.split('\n').findIndex(line => line.includes('.call.value')) + 1,
          severity: 'Critical',
          title: 'Reentrancy Vulnerability',
          description: 'The use of `.call.value()` without proper checks can lead to reentrancy attacks. An attacker could repeatedly call a function before the first invocation is finished, potentially draining funds.',
          vulnerableCodeSnippet: 'recipient.call.value(amount)("");',
          suggestedFix: 'Use the Checks-Effects-Interactions pattern. Update state variables before making external calls. Consider using a reentrancy guard modifier.',
          cwe: 'CWE-841'
        });
      }

      if (code.match(/msg.sender.transfer\(/)) {
        vulnerabilities.push({
          id: 'vuln-2',
          line: code.split('\n').findIndex(line => line.includes('msg.sender.transfer(')) + 1,
          severity: 'Medium',
          title: 'Use of `transfer()`',
          description: 'The `transfer()` function has a hardcoded gas limit of 2300, which can cause transactions to fail in certain scenarios, such as when the recipient is a contract with a fallback function that requires more gas.',
          vulnerableCodeSnippet: 'msg.sender.transfer(amount);',
          suggestedFix: 'Prefer using `.call.value()` with a reentrancy guard: `(bool sent, ) = msg.sender.call{value: amount}(""); require(sent, "Failed to send Ether");`',
          cwe: 'CWE-682'
        });
      }

      if (code.match(/\+\s*1/)) {
        vulnerabilities.push({
          id: 'vuln-3',
          line: code.split('\n').findIndex(line => line.match(/\+\s*1/)) + 1,
          severity: 'High',
          title: 'Potential Integer Overflow',
          description: 'Using standard arithmetic operations `+`, `-`, `*`, `/` on integer types can lead to overflow or underflow if not handled carefully. This can result in unexpected behavior and security vulnerabilities.',
          vulnerableCodeSnippet: 'counter = counter + 1;',
          suggestedFix: 'Use a safe math library (e.g., OpenZeppelin\'s SafeMath) or Solidity version 0.8.0+ which has built-in overflow/underflow checks.',
          cwe: 'CWE-190'
        });
      }
      
      if (code.includes('tx.origin')) {
        vulnerabilities.push({
          id: 'vuln-4',
          line: code.split('\n').findIndex(line => line.includes('tx.origin')) + 1,
          severity: 'High',
          title: 'Authorization through tx.origin',
          description: 'Using `tx.origin` for authorization is unsafe. If a user is phished into calling a malicious contract, that contract can then call your contract, and `tx.origin` will be the user\'s address, bypassing `msg.sender` checks.',
          vulnerableCodeSnippet: 'require(tx.origin == owner);',
          suggestedFix: 'Always use `msg.sender` for authorization checks instead of `tx.origin`.',
          cwe: 'CWE-834'
        });
      }

      if (code.includes('pragma solidity ^0.')) {
        vulnerabilities.push({
          id: 'vuln-5',
          line: code.split('\n').findIndex(line => line.includes('pragma solidity')) + 1,
          severity: 'Low',
          title: 'Floating Pragma Version',
          description: 'Using a floating pragma `^` can lead to contracts being deployed with different compiler versions, some of which may have undiscovered bugs. This can affect the contract\'s behavior and security.',
          vulnerableCodeSnippet: 'pragma solidity ^0.7.0;',
          suggestedFix: 'Lock the pragma to a specific compiler version (e.g., `pragma solidity 0.8.19;`) to ensure consistent and predictable behavior.',
          cwe: 'CWE-682'
        });
      }

      const summary = {
        critical: vulnerabilities.filter(v => v.severity === 'Critical').length,
        high: vulnerabilities.filter(v => v.severity === 'High').length,
        medium: vulnerabilities.filter(v => v.severity === 'Medium').length,
        low: vulnerabilities.filter(v => v.severity === 'Low').length,
        informational: vulnerabilities.filter(v => v.severity === 'Informational').length,
        score: 0,
      };
      const totalVulnerabilities = vulnerabilities.length;
      const weightedScore = (summary.critical * 10) + (summary.high * 5) + (summary.medium * 2) + (summary.low * 1);
      summary.score = Math.max(0, 100 - weightedScore);


      resolve({
        summary,
        vulnerabilities,
        timestamp: new Date().toISOString(),
      });
    }, 2500); // Simulate network delay
  });
};

const DEFAULT_SOLIDITY_CODE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.7.0;

contract VulnerableBank {
    mapping(address => uint) public balances;
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }

    function withdraw(uint amount) public {
        require(balances[msg.sender] >= amount, "Insufficient balance");

        // Vulnerability: Reentrancy
        (bool success, ) = msg.sender.call.value(amount)("");
        require(success, "Transfer failed.");

        balances[msg.sender] -= amount;
    }

    function transferOwnership(address newOwner) public {
        // Vulnerability: Authorization through tx.origin
        require(tx.origin == owner, "Not the owner");
        owner = newOwner;
    }

    function getBalance() public view returns (uint) {
        return address(this).balance;
    }
}
`;

// --- HELPER COMPONENTS ---

const SeverityBadge = ({ severity }: { severity: Severity }) => {
    const severityStyles: Record<Severity, { bg: string; text: string; icon: React.ReactNode }> = {
        Critical: { bg: 'bg-red-900', text: 'text-red-300', icon: <AlertTriangleIcon className="h-4 w-4" /> },
        High: { bg: 'bg-orange-900', text: 'text-orange-300', icon: <AlertTriangleIcon className="h-4 w-4" /> },
        Medium: { bg: 'bg-yellow-900', text: 'text-yellow-300', icon: <AlertTriangleIcon className="h-4 w-4" /> },
        Low: { bg: 'bg-blue-900', text: 'text-blue-300', icon: <InfoIcon className="h-4 w-4" /> },
        Informational: { bg: 'bg-gray-700', text: 'text-gray-300', icon: <InfoIcon className="h-4 w-4" /> },
    };

    const style = severityStyles[severity];

    return (
        <span className={`inline-flex items-center gap-x-1.5 rounded-md px-2 py-1 text-xs font-medium ${style.bg} ${style.text}`}>
            {style.icon}
            {severity}
        </span>
    );
};

const CodeBlock = ({ code, language = 'solidity', highlightLines }: { code: string; language?: string; highlightLines?: { from: number; to: number, color: string } }) => {
    const lines = code.split('\n');
    return (
        <div className="bg-gray-900 rounded-md p-4 text-sm font-mono relative overflow-x-auto">
            <pre>
                <code>
                    {lines.map((line, index) => {
                        const isHighlighted = highlightLines && (index + 1 >= highlightLines.from && index + 1 <= highlightLines.to);
                        return (
                            <div key={index} className={`block whitespace-pre ${isHighlighted ? highlightLines.color : ''}`}>
                                <span className="text-gray-500 select-none mr-4 w-8 inline-block text-right">{index + 1}</span>
                                <span>{line}</span>
                            </div>
                        );
                    })}
                </code>
            </pre>
        </div>
    );
};

const AccordionItem = ({ vulnerability, codeLines }: { vulnerability: Vulnerability; codeLines: string[] }) => {
    const [isOpen, setIsOpen] = useState(false);

    const getCodeSnippet = () => {
        const start = Math.max(0, vulnerability.line - 3);
        const end = Math.min(codeLines.length, (vulnerability.endLine || vulnerability.line) + 2);
        return codeLines.slice(start, end).join('\n');
    }

    return (
        <div className="border border-gray-700 rounded-lg mb-2">
            <button
                className="w-full flex justify-between items-center p-4 text-left"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
            >
                <div className="flex items-center gap-4">
                    <SeverityBadge severity={vulnerability.severity} />
                    <span className="font-medium text-gray-200">{vulnerability.title}</span>
                    <span className="text-gray-400">L{vulnerability.line}</span>
                </div>
                <svg
                    className={`w-5 h-5 text-gray-400 transform transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && (
                <div className="p-4 border-t border-gray-700 bg-gray-900/50">
                    <p className="text-gray-300 mb-4">{vulnerability.description}</p>
                    
                    <h4 className="font-semibold text-gray-200 mb-2 mt-4">Vulnerable Code</h4>
                    <CodeBlock 
                        code={getCodeSnippet()} 
                        highlightLines={{ from: vulnerability.line, to: vulnerability.endLine || vulnerability.line, color: 'bg-red-900/30' }}
                    />

                    <h4 className="font-semibold text-gray-200 mb-2 mt-4">Suggested Fix</h4>
                    <CodeBlock code={vulnerability.suggestedFix} language="solidity" />

                    {vulnerability.cwe && (
                        <p className="text-xs text-gray-500 mt-4">
                            Reference: <a href={`https://cwe.mitre.org/data/definitions/${vulnerability.cwe.split('-')[1]}.html`} target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-400">
                                {vulnerability.cwe}
                            </a>
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};


// --- MAIN COMPONENT ---

export default function SmartContractAuditor() {
    const [code, setCode] = useState<string>(DEFAULT_SOLIDITY_CODE);
    const [language, setLanguage] = useState<string>('solidity');
    const [status, setStatus] = useState<AuditStatus>('idle');
    const [auditReport, setAuditReport] = useState<AuditReport | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'editor' | 'report'>('editor');

    const codeLines = useMemo(() => code.split('\n'), [code]);

    const handleAudit = useCallback(async () => {
        setStatus('loading');
        setError(null);
        setAuditReport(null);
        try {
            const report = await mockApiAudit(code);
            setAuditReport(report);
            setStatus('success');
            setActiveTab('report');
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
            setStatus('error');
        }
    }, [code]);

    const renderSummaryCard = (label: string, value: number, color: string) => (
        <div className="bg-gray-800 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-400">{label}</p>
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
        </div>
    );

    return (
        <div className="bg-gray-900 text-white p-4 sm:p-6 lg:p-8 rounded-xl shadow-2xl border border-gray-700 w-full max-w-7xl mx-auto font-sans">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-100 flex items-center gap-3">
                        <ShieldIcon className="w-8 h-8 text-blue-400" />
                        AI Smart Contract Auditor
                    </h1>
                    <p className="text-gray-400 mt-1">Analyze your Solidity contracts for common vulnerabilities.</p>
                </div>
                <div className="flex items-center gap-2 mt-4 sm:mt-0">
                    <span className="text-sm text-gray-400">Language:</span>
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="bg-gray-800 border border-gray-600 rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                        <option value="solidity">Solidity</option>
                        <option value="vyper" disabled>Vyper (soon)</option>
                        <option value="cairo" disabled>Cairo (soon)</option>
                    </select>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-700 mb-6">
                <button
                    onClick={() => setActiveTab('editor')}
                    className={`px-4 py-2 text-sm font-medium ${activeTab === 'editor' ? 'border-b-2 border-blue-500 text-white' : 'text-gray-400 hover:bg-gray-800'}`}
                >
                    Code Editor
                </button>
                <button
                    onClick={() => setActiveTab('report')}
                    disabled={!auditReport}
                    className={`px-4 py-2 text-sm font-medium ${activeTab === 'report' ? 'border-b-2 border-blue-500 text-white' : 'text-gray-400'} disabled:text-gray-600 disabled:cursor-not-allowed`}
                >
                    Audit Report
                </button>
            </div>

            {/* Content Area */}
            <div className="min-h-[600px]">
                {activeTab === 'editor' && (
                    <div>
                        <div className="relative">
                            <div className="absolute top-0 left-0 p-2 text-xs text-gray-500 select-none font-mono">
                                {codeLines.map((_, i) => <div key={i}>{i + 1}</div>)}
                            </div>
                            <textarea
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                placeholder="Paste your Solidity code here..."
                                className="w-full h-[500px] p-2 pl-12 bg-gray-950 border border-gray-700 rounded-md font-mono text-sm leading-normal focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y"
                                spellCheck="false"
                            />
                            {/* For a production app, replace textarea with Monaco Editor or CodeMirror for syntax highlighting */}
                        </div>
                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={handleAudit}
                                disabled={status === 'loading'}
                                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 disabled:text-gray-400 disabled:cursor-wait text-white font-bold py-2 px-6 rounded-lg flex items-center gap-2 transition-colors"
                            >
                                {status === 'loading' ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Analyzing...
                                    </>
                                ) : (
                                    <>
                                        <CodeIcon className="w-5 h-5" />
                                        Audit Contract
                                    </>
                                )}
                            </button>
                        </div>
                        {status === 'error' && error && (
                            <div className="mt-4 p-4 bg-red-900/50 border border-red-700 text-red-300 rounded-lg">
                                <strong>Error:</strong> {error}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'report' && auditReport && (
                    <div className="animate-fade-in">
                        <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700 mb-6">
                            <h2 className="text-xl font-semibold mb-4">Audit Summary</h2>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                                <div className="bg-gray-800 p-4 rounded-lg text-center col-span-2 md:col-span-1">
                                    <p className="text-sm text-gray-400">Security Score</p>
                                    <p className={`text-4xl font-bold ${auditReport.summary.score > 80 ? 'text-green-400' : auditReport.summary.score > 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                                        {auditReport.summary.score}
                                        <span className="text-2xl text-gray-400">/100</span>
                                    </p>
                                </div>
                                {renderSummaryCard('Critical', auditReport.summary.critical, 'text-red-400')}
                                {renderSummaryCard('High', auditReport.summary.high, 'text-orange-400')}
                                {renderSummaryCard('Medium', auditReport.summary.medium, 'text-yellow-400')}
                                {renderSummaryCard('Low', auditReport.summary.low, 'text-blue-400')}
                                {renderSummaryCard('Info', auditReport.summary.informational, 'text-gray-400')}
                            </div>
                            <p className="text-xs text-gray-500 mt-4 text-right">
                                Analysis completed on: {new Date(auditReport.timestamp).toLocaleString()}
                            </p>
                        </div>

                        <h3 className="text-lg font-semibold mb-4">Vulnerabilities Found</h3>
                        {auditReport.vulnerabilities.length > 0 ? (
                            <div>
                                {auditReport.vulnerabilities.map(vuln => (
                                    <AccordionItem key={vuln.id} vulnerability={vuln} codeLines={codeLines} />
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center text-center p-10 bg-gray-800/50 border-2 border-dashed border-gray-700 rounded-lg">
                                <CheckCircleIcon className="w-16 h-16 text-green-500 mb-4" />
                                <h4 className="text-xl font-semibold text-gray-200">No Vulnerabilities Found</h4>
                                <p className="text-gray-400 mt-2">Our AI analysis did not detect any common vulnerabilities in the provided code.</p>
                                <p className="text-xs text-gray-500 mt-2">Disclaimer: This is an automated check and not a substitute for a professional manual audit.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
            <style jsx global>{`
                .animate-fade-in {
                    animation: fadeIn 0.5s ease-in-out;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}