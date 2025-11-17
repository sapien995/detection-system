export type View = 'Dashboard' | 'KENSAFE' | 'Insider Monitoring' | 'K-TRUTH' | 'STEGOHUNTER';

export interface Threat {
    id: string;
    source: string;
    type: 'Phishing' | 'Malware' | 'Dark Web Chatter' | 'Social Media Threat';
    riskScore: number;
    timestamp: string;
    details: string;
    summary?: string;
}

export interface MonitoredUser {
    id: string;
    name: string;
    department: string;
    riskScore: number; // This is the User Behavior Score
    lastActivity: string;
    anomaly: string;
    privilegeMisuseAlerts: number;
    dataExfiltrationVolume: string;
}

export interface Narrative {
    id: string;
    hashtag: string;
    topic: string;
    sentiment: 'Negative' | 'Positive' | 'Neutral';
    velocity: number; // How fast it's spreading
    source: string;
}

export interface SuspiciousFile {
    id: string;
    name: string;
    size: string;
    type: string;
    timestamp: string;
    status: 'Analyzed' | 'Pending';
    result?: StegoAnalysisResult;
}

export interface StegoAnalysisResult {
    status: 'Suspicious' | 'Clear' | 'Error';
    confidence: number;
    analysis: string;
}

export interface GroundingSource {
    uri: string;
    title: string;
}

export interface DisinfoSearchResult {
    summary: string;
    analysis: string;

    sources: GroundingSource[];
}

export interface AnalysisHistoryItem {
    id: string;
    name: string;
    status: 'Suspicious' | 'Clear' | 'Error';
    timestamp: string;
}

export interface ThreatActor {
    name: string;
    origin: string;
    motivation: string;
    ttp: string[]; // Tactics, Techniques, and Procedures
    recentActivity: string;
    confidenceScore: number;
}

export interface IpReputationResult {
    riskLevel: 'Critical' | 'High' | 'Medium' | 'Low' | 'Benign';
    owner: string;
    country: string;
    knownThreats: string[];
    recommendation: string;
}