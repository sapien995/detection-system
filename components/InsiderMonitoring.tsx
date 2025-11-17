import React from 'react';
import { Card } from './Card';
import type { MonitoredUser } from '../types';
import { UsersIcon, ExclamationTriangleIcon, DatabaseIcon } from './icons';


const mockUsers: MonitoredUser[] = [
    { id: '1', name: 'John Doe', department: 'Finance', riskScore: 95, lastActivity: '02:30 AM', anomaly: 'Large data transfer to USB drive outside of work hours.', privilegeMisuseAlerts: 3, dataExfiltrationVolume: '5.2 GB' },
    { id: '2', name: 'Jane Smith', department: 'IT', riskScore: 82, lastActivity: '11:45 PM', anomaly: 'Multiple failed login attempts to critical server.', privilegeMisuseAlerts: 12, dataExfiltrationVolume: '15 MB' },
    { id: '3', name: 'Peter Jones', department: 'HR', riskScore: 65, lastActivity: '09:15 AM', anomaly: 'Accessed confidential files outside of their role.', privilegeMisuseAlerts: 5, dataExfiltrationVolume: '250 MB' },
    { id: '4', name: 'Mary Anne', department: 'R&D', riskScore: 40, lastActivity: '10:30 AM', anomaly: 'Minor policy violation - unusual login location.', privilegeMisuseAlerts: 1, dataExfiltrationVolume: '1.1 GB' },
    { id: '5', name: 'Chris Green', department: 'IT', riskScore: 25, lastActivity: '02:00 PM', anomaly: 'No anomalies detected.', privilegeMisuseAlerts: 0, dataExfiltrationVolume: '512 KB' },
];

const RiskScoreBar: React.FC<{ score: number }> = ({ score }) => {
    const getBarColor = () => {
        if (score > 90) return 'bg-red-500';
        if (score > 70) return 'bg-yellow-500';
        if (score > 50) return 'bg-yellow-600';
        return 'bg-green-500';
    };
    return (
        <div className="w-full bg-gray-700 rounded-full h-2.5">
            <div className={`${getBarColor()} h-2.5 rounded-full`} style={{ width: `${score}%` }}></div>
        </div>
    );
};

export const InsiderMonitoring: React.FC = () => {
    const highRiskUsers = mockUsers.filter(u => u.riskScore > 80).length;
    const totalPrivilegeAlerts = mockUsers.reduce((sum, user) => sum + user.privilegeMisuseAlerts, 0);

    // A simplified sort for mock data to find the user with the highest exfiltration volume
    const topExfiltrationUser = [...mockUsers].sort((a, b) => {
        const aVal = parseFloat(a.dataExfiltrationVolume);
        const bVal = parseFloat(b.dataExfiltrationVolume);
        const aUnit = a.dataExfiltrationVolume.split(' ')[1];
        const bUnit = b.dataExfiltrationVolume.split(' ')[1];
        if (aUnit === bUnit) return bVal - aVal;
        if (aUnit === 'GB') return -1;
        if (bUnit === 'GB') return 1;
        if (aUnit === 'MB') return -1;
        if (bUnit === 'MB') return 1;
        return 0;
    })[0];


    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">Insider Threat Monitoring</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card title="High-Risk Users" icon={<UsersIcon className="text-brand-red" />}>
                    <div className="text-4xl font-bold text-brand-red">{highRiskUsers}</div>
                    <p className="text-sm text-gray-400 mt-2">Users with behavior score over 80.</p>
                </Card>
                <Card title="Privilege Misuse Alerts" icon={<ExclamationTriangleIcon className="text-brand-amber" />}>
                    <div className="text-4xl font-bold text-brand-amber">{totalPrivilegeAlerts}</div>
                    <p className="text-sm text-gray-400 mt-2">Total alerts in the last 24 hours.</p>
                </Card>
                <Card title="Top Data Exfiltration" icon={<DatabaseIcon className="text-brand-cyan" />}>
                    <div className="text-3xl font-bold text-brand-cyan">{topExfiltrationUser.dataExfiltrationVolume}</div>
                    <p className="text-sm text-gray-400 mt-2">By {topExfiltrationUser.name}.</p>
                </Card>
            </div>

            <Card title="User Risk Profiles">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-400">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-700/50">
                            <tr>
                                <th scope="col" className="px-6 py-3">User</th>
                                <th scope="col" className="px-6 py-3">Department</th>
                                <th scope="col" className="px-6 py-3 w-1/5">Behavior Score</th>
                                <th scope="col" className="px-6 py-3">Privilege Alerts</th>
                                <th scope="col" className="px-6 py-3">Data Exfiltration</th>
                                <th scope="col" className="px-6 py-3">Flagged Anomaly</th>
                            </tr>
                        </thead>
                        <tbody>
                            {mockUsers.sort((a, b) => b.riskScore - a.riskScore).map(user => (
                                <tr key={user.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="px-6 py-4 font-medium text-white">{user.name}</td>
                                    <td className="px-6 py-4">{user.department}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            <span className="text-white w-8">{user.riskScore}</span>
                                            <RiskScoreBar score={user.riskScore} />
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {user.privilegeMisuseAlerts > 0 ? (
                                             <span className="font-bold text-brand-amber">{user.privilegeMisuseAlerts}</span>
                                        ) : (
                                            <span className="text-gray-500">0</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={parseFloat(user.dataExfiltrationVolume) > 1 && user.dataExfiltrationVolume.includes('GB') ? 'text-brand-cyan font-semibold' : ''}>
                                            {user.dataExfiltrationVolume}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-300">{user.anomaly}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};