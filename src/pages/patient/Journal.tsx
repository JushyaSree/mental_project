import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { BookOpen, Plus, Search, Trash2, Edit3, Calendar, Clock } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { motion, AnimatePresence } from 'motion/react';

const Journal = () => {
  const { user } = useAuth();
  const journals = useMemo(() => storage.getPatientData(user!.id).journals, [user]);
  
  const [isAdding, setIsAdding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({ title: '', content: '' });

  const filteredJournals = journals
    .filter(j => j.title.toLowerCase().includes(searchQuery.toLowerCase()) || j.content.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const entry = {
      id: uuidv4(),
      patientId: user!.id,
      date: new Date().toISOString(),
      ...formData
    };
    storage.save('JOURNALS', entry);
    setFormData({ title: '', content: '' });
    setIsAdding(false);
    window.location.reload(); 
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      storage.delete('JOURNALS', id);
      window.location.reload(); 
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Digital Journal</h1>
          <p className="text-gray-500">A safe space to express your thoughts and feelings.</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-teal-600/20"
        >
          <Plus className="w-5 h-5" />
          New Entry
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search your entries..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 shadow-sm"
        />
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100"
          >
            <form onSubmit={handleSave} className="space-y-6">
              <input
                type="text"
                required
                placeholder="Entry Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full text-2xl font-bold border-none focus:ring-0 placeholder:text-gray-300"
              />
              <textarea
                required
                placeholder="Start writing your thoughts..."
                rows={8}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="w-full border-none focus:ring-0 text-gray-600 leading-relaxed placeholder:text-gray-300 resize-none"
              ></textarea>
              <div className="flex justify-end gap-4 pt-6 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-6 py-2 text-gray-500 font-bold hover:text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-2 rounded-xl font-bold transition-all shadow-md"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredJournals.length > 0 ? (
          filteredJournals.map(entry => (
            <motion.div
              layout
              key={entry.id}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-600 uppercase tracking-wider">
                  <Calendar className="w-3 h-3" />
                  {new Date(entry.date).toLocaleDateString()}
                  <span className="text-gray-300 mx-1">•</span>
                  <Clock className="w-3 h-3" />
                  {new Date(entry.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleDelete(entry.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{entry.title}</h3>
              <p className="text-gray-600 line-clamp-3 leading-relaxed">
                {entry.content}
              </p>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center text-gray-400">
            <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-10" />
            <p className="text-lg font-medium">No journal entries found.</p>
            <p className="text-sm">Start writing to capture your journey.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Journal;
