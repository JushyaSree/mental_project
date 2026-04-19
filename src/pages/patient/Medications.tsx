import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { Pill, Plus, Clock, AlertCircle, CheckCircle2, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

const Medications = () => {
  const { user } = useAuth();
  const meds = useMemo(() => storage.getPatientData(user!.id).medications, [user]);

  const activeMeds = meds.filter(m => m.status === 'active');
  const pastMeds = meds.filter(m => m.status !== 'active');

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Medication Tracker</h1>
          <p className="text-gray-500">Manage your prescriptions and track your adherence.</p>
        </div>
        <div className="bg-teal-50 px-4 py-2 rounded-lg border border-teal-100 text-teal-700 text-sm font-medium">
          Compliance Rate: <span className="font-bold">85%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <div className="w-2 h-6 bg-teal-500 rounded-full"></div>
              Active Prescriptions
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {activeMeds.length > 0 ? (
                activeMeds.map(med => (
                  <div key={med.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="bg-teal-100 p-3 rounded-xl text-teal-600">
                        <Pill className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{med.name}</h3>
                        <p className="text-sm text-gray-500">{med.dosage} • {med.frequency}</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2 text-gray-500">
                        <Clock className="w-4 h-4" />
                        <span>{med.duration}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-500">
                        <Calendar className="w-4 h-4" />
                        <span>Started {new Date(med.startDate).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-teal-100 text-teal-700 text-xs font-bold rounded-full uppercase">
                        {med.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white p-12 rounded-2xl border-2 border-dashed border-gray-200 text-center">
                  <Pill className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium">No active medications found.</p>
                  <p className="text-sm text-gray-400">Your doctor will add prescriptions here.</p>
                </div>
              )}
            </div>
          </section>

          {pastMeds.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-2 h-6 bg-gray-400 rounded-full"></div>
                Past Medications
              </h2>
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Medicine</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Dosage</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">End Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pastMeds.map(med => (
                      <tr key={med.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-900">{med.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{med.dosage}</td>
                        <td className="px-6 py-4">
                          <span className={`text-xs font-bold uppercase ${med.status === 'completed' ? 'text-teal-600' : 'text-red-600'}`}>
                            {med.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">May 12, 2024</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>

        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Instructions</h3>
            <div className="space-y-6">
              {activeMeds.map(med => (
                <div key={med.id} className="space-y-2">
                  <p className="text-sm font-bold text-gray-900">{med.name}</p>
                  <div className="p-4 bg-blue-50 rounded-xl text-sm text-blue-700 leading-relaxed">
                    {med.instructions || "Take as directed by your physician."}
                  </div>
                </div>
              ))}
              {activeMeds.length === 0 && (
                <p className="text-sm text-gray-500 italic">Select a medication to view specific instructions.</p>
              )}
            </div>
          </div>

          <div className="bg-teal-600 p-6 rounded-2xl shadow-lg text-white">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-6 h-6" />
              <h3 className="text-lg font-bold">Important Note</h3>
            </div>
            <p className="text-sm opacity-90 leading-relaxed">
              Never stop taking prescribed medication without consulting your doctor first. If you experience severe side effects, contact emergency services or your physician immediately.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Medications;
