import React, { useState } from 'react';
import { Card } from './Card';
import type { Narrative, DisinfoSearchResult } from '../types';
import { searchDisinformation } from '../services/geminiService';
import { SearchIcon } from './icons';

const mockNarratives: Narrative[] = [
    { id: '1', hashtag: '#KenyaUnderAttack', topic: 'Foreign Interference', sentiment: 'Negative', velocity: 95, source: 'X / Twitter' },
    { id: '2', hashtag: '#ElectionFraud2024', topic: 'Political Destabilization', sentiment: 'Negative', velocity: 88, source: 'Facebook' },
    { id: '3', hashtag: '#MiracleCureKE', topic: 'Health Misinformation', sentiment: 'Negative', velocity: 72, source: 'TikTok' },
    { id: '4', hashtag: '#InvestInKenya', topic: 'Economic Manipulation', sentiment: 'Positive', velocity: 65, source: 'X / Twitter' },
];

export const KTruth: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchResult, setSearchResult] = useState<DisinfoSearchResult | null>(null);

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;
        setIsSearching(true);
        setSearchResult(null);
        const result = await searchDisinformation(searchQuery);
        setSearchResult(result);
        setIsSearching(false);
    };

    const getSummaryColor = (summary: string) => {
        if (summary.includes('Disinformation')) return 'text-brand-red';
        if (summary.includes('Factual')) return 'text-brand-green';
        return 'text-brand-amber';
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">K-TRUTH - Digital Disinformation Intelligence</h2>

            <Card title="Disinformation Fact-Checker" icon={<SearchIcon />}>
                <div className="flex flex-col sm:flex-row gap-2">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !isSearching && handleSearch()}
                        placeholder="Enter a claim, hashtag, or URL to analyze..."
                        className="flex-grow bg-gray-900 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-brand-cyan focus:border-brand-cyan"
                    />
                    <button
                        onClick={handleSearch}
                        disabled={isSearching || !searchQuery.trim()}
                        className="px-6 py-2 bg-brand-cyan text-gray-900 font-bold rounded-md disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-cyan-400 transition-colors"
                    >
                        {isSearching ? 'Analyzing...' : 'Analyze'}
                    </button>
                </div>
                {isSearching && (
                    <div className="mt-6 text-center">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-cyan"></div>
                        <p className="text-gray-400 mt-2">Connecting to live intelligence sources...</p>
                    </div>
                )}
                {searchResult && (
                    <div className="mt-6 space-y-4 p-4 bg-gray-900 rounded-lg border border-gray-700">
                         <div>
                            <p className="text-gray-400 text-sm">Verdict</p>
                            <p className={`font-bold text-xl ${getSummaryColor(searchResult.summary)}`}>{searchResult.summary}</p>
                        </div>
                        <div>
                            <p className="text-gray-400 text-sm">Analysis</p>
                            <p className="text-gray-300 whitespace-pre-wrap">{searchResult.analysis}</p>
                        </div>
                        {searchResult.sources && searchResult.sources.length > 0 && (
                            <div>
                                <p className="text-gray-400 text-sm">Sources Found</p>
                                <ul className="list-disc list-inside mt-2 space-y-1">
                                    {searchResult.sources.map((source, index) => (
                                        <li key={index}>
                                            <a 
                                               href={source.uri} 
                                               target="_blank" 
                                               rel="noopener noreferrer"
                                               className="text-brand-cyan hover:underline text-sm"
                                            >
                                                {source.title || source.uri}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card title="Narrative Spread Visualization">
                        <div className="relative w-full h-96 bg-gray-900/50 rounded-lg flex items-center justify-center p-4">
                            <p className="text-gray-500 z-0">Simulated Network Graph</p>
                            {/* Simplified static visualization */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-red-500/50 rounded-full flex items-center justify-center text-center text-xs font-bold text-white p-2">Central Node: #KenyaUnderAttack</div>
                            <div className="absolute top-1/4 left-1/4 w-12 h-12 bg-cyan-500/50 rounded-full flex items-center justify-center text-center text-xs p-1">Bot Cluster A</div>
                            <div className="absolute bottom-1/4 right-1/4 w-12 h-12 bg-cyan-500/50 rounded-full flex items-center justify-center text-center text-xs p-1">Bot Cluster B</div>
                            <div className="absolute top-1/3 right-1/4 w-16 h-16 bg-amber-500/50 rounded-full flex items-center justify-center text-center text-xs p-1">Influencer Accounts</div>
                            <div className="absolute bottom-1/4 left-1/3 w-10 h-10 bg-green-500/50 rounded-full flex items-center justify-center text-center text-xs p-1">Media</div>
                        </div>
                    </Card>
                </div>
                <div>
                    <Card title="Trending Malicious Narratives">
                        <ul className="space-y-4">
                            {mockNarratives.map(narrative => (
                                <li key={narrative.id} className="border-b border-gray-700 pb-2 last:border-b-0">
                                    <p className="font-bold text-brand-cyan">{narrative.hashtag}</p>
                                    <p className="text-sm">Topic: {narrative.topic}</p>
                                    <div className="flex justify-between items-center text-xs mt-1">
                                        <span className={`font-semibold ${narrative.sentiment === 'Negative' ? 'text-red-400' : 'text-green-400'}`}>{narrative.sentiment}</span>
                                        <span className="text-gray-400">Source: {narrative.source}</span>
                                    </div>
                                    <div className="mt-2">
                                        <span className="text-xs text-gray-400">Spread Velocity</span>
                                        <div className="w-full bg-gray-700 rounded-full h-1.5">
                                            <div className="bg-brand-cyan h-1.5 rounded-full" style={{ width: `${narrative.velocity}%` }}></div>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </Card>
                </div>
            </div>
        </div>
    );
};