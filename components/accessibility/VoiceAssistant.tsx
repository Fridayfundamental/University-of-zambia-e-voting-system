
import React, { useState, useEffect, useRef } from 'react';
import { getGeminiResponse } from '../../services/geminiService';
import { BotIcon, MicIcon, SendIcon, XIcon } from '../icons';
// Fix: Use namespace import for react-router-dom to handle potential module resolution issues.
import * as ReactRouterDOM from 'react-router-dom';
import { api } from '../../services/api';

// Fix: Add type definitions for Web Speech API to resolve TypeScript errors.
interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  lang: string;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onstart: () => void;
  onend: () => void;
}

interface SpeechRecognitionStatic {
  new (): SpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition: SpeechRecognitionStatic;
    webkitSpeechRecognition: SpeechRecognitionStatic;
  }
}

interface Message {
  sender: 'user' | 'bot';
  text: string;
}

const SYSTEM_INSTRUCTION = `You are a helpful voice assistant for an e-voting application. Your capabilities are:
1.  Answer general questions about the application (e.g., "What is this app for?", "How do I vote?").
2.  Provide information about elections. You can list ongoing elections or get details for a specific one.
3.  Navigate the user to different pages. Available pages are: Login, Student Dashboard, Admin Dashboard, Manage Elections, and Election Results.
When asked to navigate, your response should be ONLY in the format: "NAVIGATE:/path". For example: "NAVIGATE:/student" or "NAVIGATE:/admin/manage-elections".
Do not add any other text to the navigation command.
For all other queries, provide a concise and helpful text response that will be spoken back to the user.`;

const VoiceAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const navigate = ReactRouterDOM.useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.lang = 'en-US';
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputValue(transcript);
        handleSendMessage(transcript);
      };
      recognitionRef.current = recognition;
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSendMessage = async (text: string) => {
    const userMessage = text.trim();
    if (!userMessage) return;

    setMessages((prev) => [...prev, { sender: 'user', text: userMessage }]);
    setInputValue('');

    let context = '';
    const elections = await api.getElections();
    context += `\nHere is a list of current elections: ${elections.map(e => e.title).join(', ')}.`;


    const responseText = await getGeminiResponse(userMessage + context, SYSTEM_INSTRUCTION);
    
    if (responseText.startsWith('NAVIGATE:')) {
      const path = responseText.replace('NAVIGATE:', '').trim();
      navigate(path);
      const navMessage = `Navigating you to ${path.split('/').pop() || 'the page'}.`;
      setMessages((prev) => [...prev, { sender: 'bot', text: navMessage }]);
      speak(navMessage);
      setIsOpen(false);
    } else {
      setMessages((prev) => [...prev, { sender: 'bot', text: responseText }]);
      speak(responseText);
    }
  };

  const toggleListen = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  if (!recognitionRef.current) return null;

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-8 right-8 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-50"
        aria-label="Open voice assistant"
      >
        <BotIcon className="w-8 h-8" />
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-8 w-96 h-[500px] bg-white dark:bg-slate-800 rounded-lg shadow-2xl flex flex-col z-50">
          <header className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-700">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Voice Assistant</h3>
            <button onClick={() => setIsOpen(false)} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200" aria-label="Close voice assistant">
              <XIcon className="w-6 h-6" />
            </button>
          </header>
          <div className="flex-1 p-4 overflow-y-auto">
            {messages.map((msg, index) => (
              <div key={index} className={`flex gap-2 my-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.sender === 'bot' && <BotIcon className="w-6 h-6 flex-shrink-0 text-blue-500" />}
                <div className={`rounded-lg px-3 py-2 max-w-xs ${msg.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
              placeholder={isListening ? 'Listening...' : 'Ask me anything...'}
              className="flex-1 p-2 border rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button onClick={toggleListen} className={`p-3 rounded-full ${isListening ? 'bg-red-500' : 'bg-blue-500'} text-white hover:opacity-90`}>
              <MicIcon className="w-6 h-6" />
            </button>
            <button onClick={() => handleSendMessage(inputValue)} className="p-3 rounded-full bg-green-500 text-white hover:opacity-90">
                <SendIcon className="w-6 h-6"/>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default VoiceAssistant;
