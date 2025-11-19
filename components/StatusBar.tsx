
import React from 'react';
import { AppStatus } from '../types';
import { ActivityIcon } from './Icons';

interface StatusBarProps {
  message: string;
  status: AppStatus;
}

export const StatusBar: React.FC<StatusBarProps> = ({ message, status }) => {
  return (
    <div className="flex items-center flex-grow min-w-0">
        {status === AppStatus.ANALYZING && <ActivityIcon className="w-5 h-5 mr-3 text-blue-400 animate-pulse flex-shrink-0" />}
      <p key={message} className="text-sm text-gray-300 truncate font-mono animate-fade-in-fast">{message}</p>
    </div>
  );
};