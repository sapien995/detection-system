
import React from 'react';
import { Card } from './Card';
import { ShieldIcon, UsersIcon, GlobeIcon, FileSearchIcon } from './icons';

export const Dashboard: React.FC = () => {
    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">System Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card title="Active Threats (KENSAFE)" icon={<ShieldIcon className="text-brand-red" />}>
                    <div className="text-4xl font-bold text-brand-red">12</div>
                    <p className="text-sm text-gray-400 mt-2">High-priority threats detected in the last 24 hours.</p>
                </Card>
                <Card title="Insider Risk (Monitor)" icon={<UsersIcon className="text-brand-amber" />}>
                    <div className="text-4xl font-bold text-brand-amber">3</div>
                    <p className="text-sm text-gray-400 mt-2">Users flagged with high-risk behavioral anomalies.</p>
                </Card>
                <Card title="Disinformation Campaigns (K-TRUTH)" icon={<GlobeIcon className="text-brand-cyan" />}>
                    <div className="text-4xl font-bold text-brand-cyan">5</div>
                    <p className="text-sm text-gray-400 mt-2">Active coordinated campaigns being tracked.</p>
                </Card>
                <Card title="Suspicious Files (STEGOHUNTER)" icon={<FileSearchIcon className="text-brand-green" />}>
                    <div className="text-4xl font-bold text-brand-green">28</div>
                    <p className="text-sm text-gray-400 mt-2">Files flagged for potential steganography today.</p>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <Card title="Priority Alert Feed">
                    <ul className="space-y-3">
                        <li className="flex items-start p-2 rounded-md hover:bg-gray-700/50">
                            <ShieldIcon className="w-5 h-5 mt-1 text-brand-red flex-shrink-0" />
                            <div className="ml-3">
                                <p className="font-semibold text-gray-200">[KENSAFE] Ransomware signature detected from IP 192.168.1.100</p>
                                <p className="text-xs text-gray-400">2 minutes ago</p>
                            </div>
                        </li>
                        <li className="flex items-start p-2 rounded-md hover:bg-gray-700/50">
                            <UsersIcon className="w-5 h-5 mt-1 text-brand-amber flex-shrink-0" />
                            <div className="ml-3">
                                <p className="font-semibold text-gray-200">[Insider] User 'j.doe' attempted large data exfiltration to external drive.</p>
                                <p className="text-xs text-gray-400">15 minutes ago</p>
                            </div>
                        </li>
                         <li className="flex items-start p-2 rounded-md hover:bg-gray-700/50">
                            <GlobeIcon className="w-5 h-5 mt-1 text-brand-cyan flex-shrink-0" />
                            <div className="ml-3">
                                <p className="font-semibold text-gray-200">[K-TRUTH] New bot network amplifying #KenyaCrisis narrative detected.</p>
                                <p className="text-xs text-gray-400">32 minutes ago</p>
                            </div>
                        </li>
                        <li className="flex items-start p-2 rounded-md hover:bg-gray-700/50">
                            <FileSearchIcon className="w-5 h-5 mt-1 text-brand-green flex-shrink-0" />
                            <div className="ml-3">
                                <p className="font-semibold text-gray-200">[STEGOHUNTER] Image file 'project_plan.png' flagged with 98% confidence of hidden data.</p>
                                <p className="text-xs text-gray-400">1 hour ago</p>
                            </div>
                        </li>
                    </ul>
                </Card>
                <Card title="System Status">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <span>Threat Data Ingestion</span>
                            <span className="text-brand-green font-semibold">Operational</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>AI Analysis Models</span>
                            <span className="text-brand-green font-semibold">Nominal</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>Alerting System</span>
                            <span className="text-brand-green font-semibold">Operational</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>Network Monitoring</span>
                            <span className="text-brand-green font-semibold">Healthy</span>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};
