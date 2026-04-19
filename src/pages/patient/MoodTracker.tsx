import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { Smile, Moon, Pill, MessageSquare, Save, History } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { motion } from 'motion/react';

const MoodTracker = () => {
  const { user } = useAuth();
  const [score, setScore] = useState(5);
  const [emotions, setEmotions] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [sleepHours, setSleepHours] = useState(7);
  const [medTaken, setMedTaken] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const emotionOptions = [
    'Happy', 'Sad', 'Anxious', 'Calm', 'Angry', 'Excited', 
    'Tired', 'Stressed', 'Lonely', 'Productive', 'Bored'
  ];

  const handleEmotionToggle = (emotion: string) => {
    setEmotions(prev => 
      prev.includes(emotion) ? prev.filter(e => e !== emotion) : [...prev, emotion]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const log = {
      id: uuidv4(),
      patientId: user!.id,
      date: new Date().toISOString(),
      score,
      emotions,
      notes,
      sleepHours,
      medicationTaken: medTaken
    };
    storage.save('MOOD_LOGS', log);
    setIsSuccess(true);
    setTimeout(() => setIsSuccess(false), 3000);
    
    // Reset form
    setScore(5);
    setEmotions([]);
    setNotes('');
    setSleepHours(7);
    setMedTaken(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Daily Mood Tracker</h1>
        <p className="text-gray-500">Logging your mood daily helps you and your doctor track your progress.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-8">
            {isSuccess && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-teal-50 text-teal-700 p-4 rounded-xl text-center font-medium"
              >
                Mood logged successfully!
              </motion.div>
            )}

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-4">How would you rate your overall mood today? (1-10)</label>
              <div className="flex items-center gap-6">
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={score}
                  onChange={(e) => setScore(parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                />
                <span className="text-3xl font-bold text-teal-600 w-12">{score}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>Very Low</span>
                <span>Excellent</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-4">What emotions are you feeling?</label>
              <div className="flex flex-wrap gap-2">
                {emotionOptions.map(emotion => (
                  <button
                    key={emotion}
                    type="button"
                    onClick={() => handleEmotionToggle(emotion)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      emotions.includes(emotion)
                        ? 'bg-teal-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {emotion}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-4">
                  <Moon className="w-4 h-4 text-purple-500" />
                  Hours of Sleep
                </label>
                <input
                  type="number"
                  min="0"
                  max="24"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(parseFloat(e.target.value))}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-4">
                  <Pill className="w-4 h-4 text-teal-500" />
                  Medication Taken?
                </label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setMedTaken(true)}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-all ${
                      medTaken ? 'bg-teal-50 border-teal-600 text-teal-700' : 'bg-white border-gray-200 text-gray-500'
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setMedTaken(false)}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-all ${
                      !medTaken ? 'bg-red-50 border-red-600 text-red-700' : 'bg-white border-gray-200 text-gray-500'
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-4">
                <MessageSquare className="w-4 h-4 text-blue-500" />
                Additional Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                placeholder="How was your day? Any specific triggers or positive moments?"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-teal-600/20"
            >
              <Save className="w-5 h-5" />
              Save Daily Log
            </button>
          </form>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <History className="w-5 h-5 text-teal-600" />
              <h3 className="text-lg font-bold text-gray-900">Recent Logs</h3>
            </div>
            <div className="space-y-4">
              {storage.getPatientData(user!.id).moodLogs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5).map(log => (
                <div key={log.id} className="p-4 bg-gray-50 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-400 uppercase">
                      {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                    <span className={`text-sm font-bold ${log.score > 7 ? 'text-teal-600' : log.score > 4 ? 'text-blue-600' : 'text-orange-600'}`}>
                      Score: {log.score}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {log.emotions.slice(0, 3).map(e => (
                      <span key={e} className="text-[10px] bg-white px-2 py-0.5 rounded border border-gray-100 text-gray-500">{e}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-600 p-6 rounded-2xl shadow-lg text-white">
            <h3 className="text-lg font-bold mb-4">Pro Tip</h3>
            <p className="text-sm opacity-90 leading-relaxed">
              Consistency is key! Try to log your mood at the same time every day to see more accurate trends over time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoodTracker;
