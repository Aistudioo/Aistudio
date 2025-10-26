
import React from 'react';

const Loader: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center justify-center p-8 text-center bg-white/50 rounded-lg shadow-md">
    <div className="w-12 h-12 border-4 border-t-transparent border-brand-primary rounded-full animate-spin"></div>
    <p className="mt-4 text-lg font-semibold text-slate-700">{message}</p>
    <p className="text-sm text-slate-500">Mohon tunggu sebentar...</p>
  </div>
);

export default Loader;
