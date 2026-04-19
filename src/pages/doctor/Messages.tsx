import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { MessageSquare, Send, User, Search, Clock, Check, CheckCheck } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { motion, AnimatePresence } from 'motion/react';
import { Message, Patient } from '../../types';

const DoctorMessages = () => {
  const { user } = useAuth();
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const patients = useMemo(() => {
    const all = storage.getDoctorPatients(user!.id);
    return all.filter(p => p.fullName.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [user, searchQuery]);

  const messages = useMemo(() => {
    if (!selectedPatientId) return [];
    return storage.getAll<Message>('MESSAGES').filter(m => 
      (m.senderId === user!.id && m.receiverId === selectedPatientId) ||
      (m.senderId === selectedPatientId && m.receiverId === user!.id)
    ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [user, selectedPatientId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedPatientId) return;

    const newMessage: Message = {
      id: uuidv4(),
      senderId: user!.id,
      receiverId: selectedPatientId,
      content: messageText,
      timestamp: new Date().toISOString(),
      read: false
    };

    storage.save('MESSAGES', newMessage);
    setMessageText('');
    // In a real app we'd use a listener, for now we rely on re-render or manual refresh
    // window.location.reload(); 
  };

  const selectedPatient = useMemo(() => 
    patients.find(p => p.id === selectedPatientId), 
    [patients, selectedPatientId]
  );

  return (
    <div className="h-[calc(100vh-160px)] flex bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Sidebar - Patient List */}
      <div className="w-80 border-r border-gray-100 flex flex-col bg-gray-50/50">
        <div className="p-4 border-b border-gray-100 bg-white">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Conversations</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search patients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {patients.length > 0 ? (
            patients.map(patient => (
              <button
                key={patient.id}
                onClick={() => setSelectedPatientId(patient.id)}
                className={`w-full p-4 flex items-center gap-3 transition-all hover:bg-white border-b border-gray-50 ${
                  selectedPatientId === patient.id ? 'bg-white border-l-4 border-l-teal-600 shadow-sm' : ''
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold">
                  {patient.fullName.charAt(0)}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-bold text-gray-900 truncate">{patient.fullName}</p>
                  <p className="text-xs text-gray-500 truncate">{patient.condition || 'General Patient'}</p>
                </div>
              </button>
            ))
          ) : (
            <div className="p-8 text-center text-gray-400">
              <p className="text-sm">No patients found.</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        {selectedPatient ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold">
                  {selectedPatient.fullName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">{selectedPatient.fullName}</h3>
                  <p className="text-xs text-teal-600 font-medium">Online</p>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30">
              {messages.length > 0 ? (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.senderId === user!.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] p-4 rounded-2xl text-sm shadow-sm ${
                        msg.senderId === user!.id
                          ? 'bg-teal-600 text-white rounded-tr-none'
                          : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                      }`}
                    >
                      <p className="leading-relaxed">{msg.content}</p>
                      <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                        msg.senderId === user!.id ? 'text-teal-100' : 'text-gray-400'
                      }`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {msg.senderId === user!.id && <CheckCheck className="w-3 h-3" />}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                    <MessageSquare className="w-8 h-8 opacity-20" />
                  </div>
                  <p className="text-sm">No messages yet. Start the conversation!</p>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-gray-100">
              <form onSubmit={handleSendMessage} className="flex gap-3">
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type your message here..."
                  className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-sm"
                />
                <button
                  type="submit"
                  disabled={!messageText.trim()}
                  className="bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white p-3 rounded-xl transition-all shadow-lg shadow-teal-600/20"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 space-y-4">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center">
              <MessageSquare className="w-10 h-10 opacity-10" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-gray-900">Your Inbox</h3>
              <p className="text-sm">Select a patient from the sidebar to start messaging.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorMessages;
