import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessagePayload } from '../../types';
import Button from '../common/Button';
import { format } from 'date-fns';

interface ChatBoxProps {
    messages: ChatMessagePayload[];
    currentUserId: string;
    onSendMessage: (message: string) => void;
}

const ChatBox: React.FC<ChatBoxProps> = ({ messages, currentUserId, onSendMessage }) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim()) {
            onSendMessage(input.trim());
            setInput('');
        }
    };

    return (
        <div className="glass-card flex flex-col h-full max-h-[400px]">
            <div className="p-3 border-b border-surface-700/50 bg-surface-800/50 rounded-t-2xl font-bold flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary-400">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                Lounge Chat
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 scroll-smooth">
                {messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-surface-500 italic text-sm">
                        No messages yet. Say hello!
                    </div>
                ) : (
                    messages.map((msg, index) => {
                        const isMe = msg.userId === currentUserId;
                        // Add spacing between different users' messages
                        const isFirstInGroup = index === 0 || messages[index - 1].userId !== msg.userId;

                        return (
                            <div
                                key={`${msg.userId}-${msg.timestamp}-${index}`}
                                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} ${isFirstInGroup ? 'mt-2' : 'mt-0.5'}`}
                            >
                                {isFirstInGroup && (
                                    <span className="text-xs text-surface-500 mb-1 px-1">
                                        {isMe ? 'You' : msg.userName} • {format(msg.timestamp, 'HH:mm')}
                                    </span>
                                )}
                                <div
                                    className={`px-3 py-2 rounded-2xl max-w-[85%] text-sm break-words ${isMe
                                        ? 'bg-primary-600 text-white rounded-tr-sm'
                                        : 'bg-surface-700 text-surface-100 rounded-tl-sm'
                                        }`}
                                >
                                    {msg.message}
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSubmit} className="p-3 border-t border-surface-700/50 flex gap-2 bg-surface-900/50 rounded-b-2xl">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    className="input-field flex-1 py-2 text-sm bg-surface-800"
                    maxLength={200}
                />
                <Button type="submit" variant="primary" className="py-2 px-4 h-auto" disabled={!input.trim()}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13"></line>
                        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                </Button>
            </form>
        </div>
    );
};

export default ChatBox;
