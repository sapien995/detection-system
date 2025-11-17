import React, { useState, Fragment } from 'react';
import { Card } from './Card';
import type { Threat, ThreatActor, IpReputationResult } from '../types';
import { getIpReputation, summarizeThreat } from '../services/geminiService';
import { ServerIcon, LightBulbIcon, UserGroupIcon, SearchIcon, MapIcon, ChartBarIcon, FingerPrintIcon } from './icons';

const mockInitialThreats: Threat[] = [
    { id: '1', source: '198.51.100.12', type: 'Phishing', riskScore: 85, timestamp: '2024-10-27T10:00:00Z', details: 'Phishing attempt targeting financial institutions with fake login pages.' },
    { id: '2', source: 'DarkFeed.io', type: 'Dark Web Chatter', riskScore: 92, timestamp: '2024-10-27T09:55:00Z', details: 'Mention of Kenyan government server exploits being sold.' },
    { id: '3', source: 'x.com/suspicious_user', type: 'Social Media Threat', riskScore: 60, timestamp: '2024-10-27T09:50:00Z', details: 'Organized campaign to spread malware link disguised as breaking news.' },
    { id: '4', source: 'malware-repo.net/emotet_v3.exe', type: 'Malware', riskScore: 95, timestamp: '2024-10-27T09:45:00Z', details: 'New variant of Emotet banking trojan detected.' },
    { id: '5', source: '123.123.123.123', type: 'Phishing', riskScore: 75, timestamp: '2024-10-27T09:40:00Z', details: 'Fake login page for a major ISP detected, harvesting credentials.' },
];

const mockThreatActors: ThreatActor[] = [
    { name: 'APT-C-35 (Gorgon Group)', origin: 'Regional State Actor', motivation: 'Espionage, Political Destabilization', ttp: ['Spear-phishing', 'Custom Malware', 'Watering Hole'], recentActivity: 'Targeting government portals with new spear-phishing campaign.', confidenceScore: 92 },
    { name: 'Shadow Syndicate', origin: 'Eastern Europe', motivation: 'Financial Gain', ttp: ['Ransomware (LockBit 3.0)', 'Data Exfiltration', 'Initial Access Brokering'], recentActivity: 'Actively deploying LockBit 3.0 against Kenyan financial institutions.', confidenceScore: 95 },
    { name: 'Digital Vultures', origin: 'Unknown', motivation: 'Hacktivism', ttp: ['DDoS Attacks', 'Website Defacement', 'Data Leaks'], recentActivity: 'Claimed responsibility for recent DDoS attacks on media websites.', confidenceScore: 85 },
];

const RiskScore: React.FC<{ score: number }> = ({ score }) => {
    const getColor = () => {
        if (score > 90) return 'bg-red-500 text-red-100';
        if (score > 70) return 'bg-yellow-500 text-yellow-100';
        return 'bg-green-500 text-green-100';
    };
    return <span className={`px-2 py-1 text-xs font-bold rounded ${getColor()}`}>{score}</span>;
};

const KenyaCyberBarometer: React.FC = () => {
    const riskLevel = 82;
    const getBarometerColor = () => {
        if (riskLevel > 80) return 'text-brand-red';
        if (riskLevel > 60) return 'text-brand-amber';
        return 'text-brand-green';
    };

    return (
        <Card title="Kenya Cyber Barometer - National Threat Index">
            <div className="flex items-center justify-center gap-6 p-4">
                <div className={`text-6xl font-bold ${getBarometerColor()}`}>{riskLevel}</div>
                <div className="flex-1">
                    <p className={`text-xl font-semibold ${getBarometerColor()}`}>HIGH</p>
                    <p className="text-sm text-gray-400">Increased chatter and targeted activity detected across critical sectors. Heightened vigilance recommended.</p>
                </div>
            </div>
        </Card>
    );
};

const ThreatOriginHeatmap: React.FC = () => (
    <Card title="Threat Origin Heatmap" icon={<MapIcon />}>
        <div className="relative w-full h-64 bg-gray-900/50 rounded-lg flex items-center justify-center p-4 overflow-hidden">
            <p className="text-gray-600 z-0">Simulated Global Attack Sources</p>
            {/* Mock attack points */}
            <div className="absolute w-3 h-3 bg-red-500 rounded-full animate-pulse" style={{ top: '35%', left: '50%' }}></div>
            <div className="absolute w-2 h-2 bg-red-500 rounded-full animate-pulse" style={{ top: '45%', left: '55%', animationDelay: '0.2s' }}></div>
            <div className="absolute w-2 h-2 bg-yellow-500 rounded-full animate-pulse" style={{ top: '60%', left: '40%', animationDelay: '0.4s' }}></div>
            <div className="absolute w-4 h-4 bg-red-600 rounded-full animate-pulse shadow-lg shadow-red-500/50" style={{ top: '20%', left: '80%' }}></div>
            <div className="absolute w-2 h-2 bg-yellow-500 rounded-full animate-pulse" style={{ top: '75%', left: '15%', animationDelay: '0.6s' }}></div>
        </div>
    </Card>
);

const ThreatTrendTimeline: React.FC = () => {
    const trendData = [
        { day: 'Mon', value: 45 }, { day: 'Tue', value: 60 }, { day: 'Wed', value: 55 },
        { day: 'Thu', value: 80 }, { day: 'Fri', value: 75 }, { day: 'Sat', value: 95 },
        { day: 'Sun', value: 70 },
    ];
    return (
        <Card title="7-Day Threat Trend" icon={<ChartBarIcon />}>
            <div className="flex justify-around items-end h-48 pt-4 pb-2">
                {trendData.map(data => (
                    <div key={data.day} className="flex flex-col items-center w-[12%] h-full justify-end">
                         <div className="relative group w-full flex items-end h-full">
                            <div className="w-full bg-brand-red rounded-t-sm transition-all duration-300 group-hover:bg-red-400" style={{ height: `${data.value}%` }}>
                                 <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-xs font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity">{data.value}</span>
                            </div>
                         </div>
                        <span className="text-xs text-gray-400 mt-2">{data.day}</span>
                    </div>
                ))}
            </div>
        </Card>
    );
};

const IocTracker: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'Hashes' | 'IPs' | 'Domains'>('Hashes');
    const iocs = {
        Hashes: ['a1b2c3d4...', 'e5f6g7h8...', 'i9j0k1l2...', 'm3n4o5p6...'],
        IPs: ['198.51.100.12', '203.0.113.45', '192.0.2.88', '198.18.0.1'],
        Domains: ['malicious-site.co', 'phish-central.net', 'bad-actor.org', 'trojan-host.ru'],
    };

    return (
        <Card title="New Indicators of Compromise" icon={<FingerPrintIcon />}>
            <div>
                <div className="border-b border-gray-700">
                    <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                        {(Object.keys(iocs) as Array<keyof typeof iocs>).map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`${
                                    activeTab === tab
                                        ? 'border-brand-cyan text-brand-cyan'
                                        : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
                                } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm`}
                            >
                                {tab}
                            </button>
                        ))}
                    </nav>
                </div>
                <div className="mt-4 h-32 overflow-y-auto">
                    <ul className="space-y-2 font-mono text-sm text-gray-300">
                        {iocs[activeTab].map(ioc => <li key={ioc} className="truncate">{ioc}</li>)}
                    </ul>
                </div>
            </div>
        </Card>
    );
};


export const Kensafe: React.FC = () => {
    const [threats, setThreats] = useState<Threat[]>(mockInitialThreats);
    const [expandedThreatId, setExpandedThreatId] = useState<string | null>(null);
    const [isSummarizing, setIsSummarizing] = useState(false);
    
    const [ipQuery, setIpQuery] = useState('');
    const [isCheckingIp, setIsCheckingIp] = useState(false);
    const [ipResult, setIpResult] = useState<IpReputationResult | null>(null);

    const handleToggleSummary = async (threat: Threat) => {
        if (expandedThreatId === threat.id) {
            setExpandedThreatId(null);
        } else {
            setExpandedThreatId(threat.id);
            if (!threat.summary) {
                setIsSummarizing(true);
                const result = await summarizeThreat(threat);
                setThreats(prevThreats => prevThreats.map(t =>
                    t.id === threat.id ? { ...t, summary: result.summary } : t
                ));
                setIsSummarizing(false);
            }
        }
    };
    
    const handleIpCheck = async () => {
        if (!ipQuery.trim()) return;
        setIsCheckingIp(true);
        setIpResult(null);
        const result = await getIpReputation(ipQuery);
        setIpResult(result);
        setIsCheckingIp(false);
    };

    const getIpRiskColor = (riskLevel: string) => {
        switch (riskLevel) {
            case 'Critical': return 'text-red-500';
            case 'High': return 'text-brand-red';
            case 'Medium': return 'text-brand-amber';
            case 'Low': return 'text-brand-green';
            case 'Benign': return 'text-brand-cyan';
            default: return 'text-gray-400';
        }
    }

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">KENSAFE - Threat Intelligence Platform</h2>
            <KenyaCyberBarometer />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Column */}
                <div className="lg:col-span-2 space-y-6">
                    <Card title="Live Threat Feed">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-400">
                                <thead className="text-xs text-gray-300 uppercase bg-gray-700/50">
                                    <tr>
                                        <th scope="col" className="px-4 py-3">Risk</th>
                                        <th scope="col" className="px-4 py-3">Source</th>
                                        <th scope="col" className="px-4 py-3">Type</th>
                                        <th scope="col" className="px-4 py-3">Time</th>
                                        <th scope="col" className="px-4 py-3">Analyze</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {threats.map(threat => (
                                        <Fragment key={threat.id}>
                                            <tr className="border-b border-gray-700 hover:bg-gray-700/50">
                                                <td className="px-4 py-4"><RiskScore score={threat.riskScore} /></td>
                                                <td className="px-4 py-4 font-mono text-sm break-all">{threat.source}</td>
                                                <td className="px-4 py-4">{threat.type}</td>
                                                <td className="px-4 py-4 whitespace-nowrap">{new Date(threat.timestamp).toLocaleTimeString()}</td>
                                                <td className="px-4 py-4">
                                                    <button onClick={() => handleToggleSummary(threat)} className="text-gray-400 hover:text-brand-cyan">
                                                        <LightBulbIcon className="w-5 h-5" />
                                                    </button>
                                                </td>
                                            </tr>
                                            {expandedThreatId === threat.id && (
                                                <tr className="bg-gray-800/50">
                                                    <td colSpan={5} className="p-4">
                                                        {isSummarizing && !threat.summary && <p className="text-center text-gray-400">Generating AI summary...</p>}
                                                        {threat.summary && (
                                                           <div>
                                                               <h4 className="font-bold text-white mb-2">AI-Generated Summary</h4>
                                                               <p className="text-sm text-gray-300 whitespace-pre-wrap">{threat.summary}</p>
                                                           </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            )}
                                        </Fragment>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <ThreatOriginHeatmap />
                         <ThreatTrendTimeline />
                    </div>
                </div>

                {/* Side Column */}
                <div className="lg:col-span-1 space-y-6">
                    <IocTracker />
                    <Card title="Threat Actor Insights" icon={<UserGroupIcon />}>
                        <ul className="space-y-4">
                            {mockThreatActors.map(actor => (
                                <li key={actor.name} className="border-b border-gray-700 pb-3 last:border-0">
                                    <p className="font-bold text-white">{actor.name} <span className="text-xs text-gray-400 font-normal">({actor.origin})</span></p>
                                    <p className="text-sm text-gray-400 mt-1">Motivation: {actor.motivation}</p>
                                    <p className="text-sm text-gray-300 mt-1"><strong className="font-semibold">Recent Activity:</strong> {actor.recentActivity}</p>
                                    <div className="mt-2">
                                        <span className="text-xs text-gray-400">Confidence: {actor.confidenceScore}%</span>
                                        <div className="w-full bg-gray-700 rounded-full h-1.5 mt-1">
                                            <div className="bg-brand-cyan h-1.5 rounded-full" style={{ width: `${actor.confidenceScore}%` }}></div>
                                        </div>
                                    </div>
                                    <div className="mt-2 flex flex-wrap gap-1">
                                        {actor.ttp.map(t => <span key={t} className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded-full">{t}</span>)}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </Card>
                    <Card title="IP/Domain Reputation" icon={<ServerIcon />}>
                        <div className="flex gap-2">
                            <input type="text" value={ipQuery} onChange={(e) => setIpQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !isCheckingIp && handleIpCheck()} placeholder="e.g., 198.51.100.12" className="flex-grow bg-gray-900 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-brand-cyan focus:border-brand-cyan" />
                            <button onClick={handleIpCheck} disabled={isCheckingIp || !ipQuery.trim()} className="p-2 bg-brand-cyan text-gray-900 font-bold rounded-md disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-cyan-400 transition-colors"><SearchIcon className="w-5 h-5" /></button>
                        </div>
                         {isCheckingIp && <p className="text-center text-sm mt-4">Analyzing...</p>}
                         {ipResult && (
                            <div className="mt-4 space-y-2 text-sm border-t border-gray-700 pt-4">
                                <p><strong className="text-gray-400 w-24 inline-block">Risk Level:</strong> <span className={`font-bold ${getIpRiskColor(ipResult.riskLevel)}`}>{ipResult.riskLevel}</span></p>
                                <p><strong className="text-gray-400 w-24 inline-block">Owner:</strong> {ipResult.owner}</p>
                                <p><strong className="text-gray-400 w-24 inline-block">Country:</strong> {ipResult.country}</p>
                                <div>
                                    <strong className="text-gray-400 block mb-1">Known Threats:</strong>
                                    <ul className="list-disc list-inside pl-2">
                                        {ipResult.knownThreats.map((t, i) => <li key={i}>{t}</li>)}
                                    </ul>
                                </div>
                                <p className="mt-2"><strong className="text-gray-400 w-24 inline-block">Action:</strong> {ipResult.recommendation}</p>
                            </div>
                         )}
                    </Card>
                </div>
            </div>
        </div>
    );
};