
import React from 'react';

interface CardProps {
    title: string;
    children: React.ReactNode;
    className?: string;
    icon?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ title, children, className = '', icon }) => {
    return (
        <div className={`bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-4 sm:p-6 ${className}`}>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-200">{title}</h3>
                {icon && <div className="text-gray-400">{icon}</div>}
            </div>
            <div className="text-gray-300">
                {children}
            </div>
        </div>
    );
};
