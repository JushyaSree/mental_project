import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { ClipboardCheck, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { motion } from 'motion/react';

const Assessments = () => {
  const { user } = useAuth();
  const [activeTest, setActiveTest] = useState<'depression' | 'anxiety' | 'stress' | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{ score: number; category: string } | null>(null);

  const tests = {
    depression: {
      title: 'PHQ-9 Depression Scale',
      description: 'A standardized tool used to monitor the severity of depression.',
      questions: [
        'Little interest or pleasure in doing things?',
        'Feeling down, depressed, or hopeless?',
        'Trouble falling or staying asleep, or sleeping too much?',
        'Feeling tired or having little energy?',
        'Poor appetite or overeating?',
        'Feeling bad about yourself — or that you are a failure?',
        'Trouble concentrating on things, such as reading?',
        'Moving or speaking so slowly that other people could have noticed?',
        'Thoughts that you would be better off dead, or of hurting yourself?'
      ]
    },
    anxiety: {
      title: 'GAD-7 Anxiety Scale',
      description: 'A brief measure for assessing generalized anxiety disorder.',
      questions: [
        'Feeling nervous, anxious, or on edge?',
        'Not being able to stop or control worrying?',
        'Worrying too much about different things?',
        'Trouble relaxing?',
        'Being so restless that it is hard to sit still?',
        'Becoming easily annoyed or irritable?',
        'Feeling afraid, as if something awful might happen?'
      ]
    },
    stress: {
      title: 'Perceived Stress Scale',
      description: 'The most widely used psychological instrument for measuring the perception of stress.',
      questions: [
        'How often have you been upset because of something that happened unexpectedly?',
        'How often have you felt that you were unable to control the important things in your life?',
        'How often have you felt nervous and stressed?',
        'How often have you felt confident about your ability to handle your personal problems?',
        'How often have you felt that things were going your way?',
        'How often have you found that you could not cope with all the things that you had to do?'
      ]
    }
  };

  const options = [
    { label: 'Not at all', value: 0 },
    { label: 'Several days', value: 1 },
    { label: 'More than half the days', value: 2 },
    { label: 'Nearly every day', value: 3 }
  ];

  const handleAnswer = (qIndex: number, value: number) => {
    setAnswers({ ...answers, [qIndex]: value });
  };

  const calculateResult = () => {
    const score = Object.values(answers).reduce((a, b) => (a as number) + (b as number), 0) as number;
    let category = '';

    if (activeTest === 'depression') {
      if (score <= 4) category = 'Minimal';
      else if (score <= 9) category = 'Mild';
      else if (score <= 14) category = 'Moderate';
      else if (score <= 19) category = 'Moderately Severe';
      else category = 'Severe';
    } else if (activeTest === 'anxiety') {
      if (score <= 4) category = 'Minimal';
      else if (score <= 9) category = 'Mild';
      else if (score <= 14) category = 'Moderate';
      else category = 'Severe';
    } else {
      if (score <= 13) category = 'Low Stress';
      else if (score <= 26) category = 'Moderate Stress';
      else category = 'High Stress';
    }

    const assessment = {
      id: uuidv4(),
      patientId: user!.id,
      date: new Date().toISOString(),
      type: activeTest!,
      score,
      category,
      answers
    };

    storage.save('ASSESSMENTS', assessment);
    setResult({ score, category });
  };

  const reset = () => {
    setActiveTest(null);
    setAnswers({});
    setResult(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mental Health Assessments</h1>
        <p className="text-gray-500">Standardized clinical tools to help monitor your mental wellness.</p>
      </div>

      {!activeTest ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(Object.keys(tests) as Array<keyof typeof tests>).map(key => (
            <div key={key} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full">
              <div className="bg-teal-50 w-12 h-12 rounded-xl flex items-center justify-center text-teal-600 mb-4">
                <ClipboardCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{tests[key].title}</h3>
              <p className="text-sm text-gray-500 flex-1 mb-6">{tests[key].description}</p>
              <button
                onClick={() => setActiveTest(key)}
                className="w-full bg-gray-50 hover:bg-teal-600 hover:text-white text-teal-600 font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                Start Assessment
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : result ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-12 rounded-2xl shadow-xl border border-gray-100 text-center space-y-6"
        >
          <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto text-teal-600">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Assessment Complete</h2>
            <p className="text-gray-500 mt-2">Your results have been saved and shared with your doctor.</p>
          </div>
          
          <div className="bg-gray-50 p-8 rounded-2xl max-w-sm mx-auto">
            <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">Result Category</p>
            <p className="text-4xl font-black text-teal-600">{result.category}</p>
            <p className="text-sm text-gray-500 mt-4">Total Score: <span className="font-bold">{result.score}</span></p>
          </div>

          <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl text-blue-700 text-sm max-w-lg mx-auto text-left">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>These results are indicative and should be discussed with your mental health professional for a formal diagnosis.</p>
          </div>

          <button
            onClick={reset}
            className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-8 py-3 rounded-xl transition-all"
          >
            Back to Assessments
          </button>
        </motion.div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-900">{tests[activeTest].title}</h2>
              <p className="text-sm text-gray-500">Please answer based on the last 2 weeks.</p>
            </div>
            <button onClick={reset} className="text-sm text-gray-400 hover:text-gray-600 font-medium">Cancel</button>
          </div>
          
          <div className="p-8 space-y-12">
            {tests[activeTest].questions.map((q, i) => (
              <div key={i} className="space-y-4">
                <p className="text-lg font-medium text-gray-900">{i + 1}. {q}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {options.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => handleAnswer(i, opt.value)}
                      className={`px-4 py-3 rounded-xl text-sm font-medium border transition-all text-left ${
                        answers[i] === opt.value
                          ? 'bg-teal-600 border-teal-600 text-white shadow-md'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-teal-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="pt-8 border-t border-gray-100">
              <button
                disabled={Object.keys(answers).length < tests[activeTest].questions.length}
                onClick={calculateResult}
                className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-teal-600/20"
              >
                Submit Assessment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assessments;
