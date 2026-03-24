import React from 'react';
import type { ReactNode } from 'react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    footer?: ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-950/80 backdrop-blur-sm p-4 animate-fade-in">
            <div
                className="glass-card w-full max-w-md overflow-hidden flex flex-col animate-slide-up shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center p-5 border-b border-surface-700/50">
                    <h3 className="text-xl font-bold text-surface-50 m-0 leading-none">{title}</h3>
                    <button
                        onClick={onClose}
                        className="text-surface-400 hover:text-surface-100 transition-colors w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-800"
                        aria-label="Close modal"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>

                <div className="p-5 overflow-y-auto max-h-[70vh]">
                    {children}
                </div>

                {footer && (
                    <div className="p-5 border-t border-surface-700/50 bg-surface-900/30">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Modal;
