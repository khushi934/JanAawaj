import React, { createContext, useState, useEffect } from 'react';

export const ComplaintContext = createContext();

export const ComplaintProvider = ({ children }) => {
  const [complaints, setComplaints] = useState(() => {
    const saved = localStorage.getItem('janawaaz_complaints');
    if (saved) {
      return JSON.parse(saved);
    }
    return [
      {
        id: 'JA-1001',
        text: 'The street light is not working in sector 4.',
        category: 'Electricity',
        status: 'Pending',
        location: { lat: 28.7041, lng: 77.1025 },
        date: new Date(Date.now() - 86400000).toISOString(),
        language: 'en-IN'
      },
      {
        id: 'JA-1002',
        text: 'पानी का पाइप टूट गया है और सड़क पर पानी भर रहा है।',
        category: 'Water',
        status: 'In Progress',
        location: { lat: 28.5355, lng: 77.3910 },
        date: new Date(Date.now() - 172800000).toISOString(),
        language: 'hi-IN'
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('janawaaz_complaints', JSON.stringify(complaints));
  }, [complaints]);

  const addComplaint = (complaint) => {
    const newComplaint = {
      ...complaint,
      id: `JA-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString(),
      status: 'Pending'
    };
    setComplaints([newComplaint, ...complaints]);
    return newComplaint;
  };

  const updateStatus = (id, newStatus) => {
    setComplaints(complaints.map(c => 
      c.id === id ? { ...c, status: newStatus } : c
    ));
  };

  return (
    <ComplaintContext.Provider value={{ complaints, addComplaint, updateStatus }}>
      {children}
    </ComplaintContext.Provider>
  );
};
