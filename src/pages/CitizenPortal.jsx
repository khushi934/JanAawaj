import React, { useState, useEffect, useContext, useRef } from 'react';
import { Mic, MicOff, MapPin, CheckCircle, Languages, AlertCircle } from 'lucide-react';
import { ComplaintContext } from '../context/ComplaintContext';
import './CitizenPortal.css';

const LANGUAGES = [
  { code: 'hi-IN', label: 'Hindi (हिंदी)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'mr-IN', label: 'Marathi (मराठी)' },
  { code: 'ta-IN', label: 'Tamil (தமிழ்)' },
  { code: 'te-IN', label: 'Telugu (తెలుగు)' },
  { code: 'bn-IN', label: 'Bengali (বাংলা)' }
];

const CATEGORY_KEYWORDS = {
  'Water': ['water', 'pani', 'paani', 'leak', 'pipe', 'drain', 'sewer', 'जल', 'पानी'],
  'Electricity': ['light', 'electricity', 'power', 'bijli', 'wire', 'pole', 'current', 'बिजली', 'लाईट'],
  'Roads': ['road', 'pothole', 'street', 'sadak', 'rasta', 'highway', 'सड़क', 'रास्ता', 'खड्डा'],
  'Sanitation': ['garbage', 'trash', 'waste', 'kachra', 'clean', 'sweep', 'kooda', 'कचरा', 'सफाई'],
  'Public Parks': ['park', 'tree', 'garden', 'grass', 'plant', 'पार्क', 'पेड़', 'बगीचा']
};

const categorizeComplaint = (text) => {
  const lowerText = text.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(keyword => lowerText.includes(keyword))) {
      return category;
    }
  }
  return 'Other'; // Fallback
};

const CitizenPortal = () => {
  const { addComplaint } = useContext(ComplaintContext);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('hi-IN');
  const [location, setLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, listening, processing, success, error
  const [submittedComplaint, setSubmittedComplaint] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const recognitionRef = useRef(null);

  useEffect(() => {
    // Check for browser support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
        if (event.error !== 'no-speech') {
          setStatus('error');
          setErrorMessage(`Speech error: ${event.error}. Please try again.`);
        }
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
        if (status === 'listening') {
          // If we were listening and it ended naturally, process it if we have text
          handleProcessComplaint();
        }
      };
    } else {
      setStatus('error');
      setErrorMessage('Speech recognition is not supported in this browser. Try Chrome.');
    }
  }, []);

  // Update language when selected
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = selectedLanguage;
    }
  }, [selectedLanguage]);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      handleProcessComplaint();
    } else {
      setTranscript('');
      setStatus('listening');
      setIsRecording(true);
      setErrorMessage('');
      recognitionRef.current?.start();
      
      // Attempt to get location in background
      if (!location && navigator.geolocation) {
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude
            });
            setIsLocating(false);
          },
          (error) => {
            console.error('Location error:', error);
            setIsLocating(false);
          }
        );
      }
    }
  };

  const handleProcessComplaint = () => {
    if (isRecording) {
        recognitionRef.current?.stop();
        setIsRecording(false);
    }
    
    // We need to wait for state to update, or just process what we have
    setTimeout(() => {
      // Look up the latest transcript from DOM or state 
      // Using timeout to ensure transcript state is settled
      setStatus('processing');
    }, 100);
  };

  // Another effect to handle the actual processing once status is 'processing'
  useEffect(() => {
    if (status === 'processing') {
      if (!transcript.trim()) {
        setStatus('error');
        setErrorMessage('No speech detected. Please try speaking again.');
        return;
      }

      const category = categorizeComplaint(transcript);
      
      const newComplaint = addComplaint({
        text: transcript,
        category,
        location: location || { lat: 0, lng: 0 }, // Fallback if no location
        language: selectedLanguage
      });

      setSubmittedComplaint(newComplaint);
      setStatus('success');
    }
  }, [status]);


  const resetForm = () => {
    setTranscript('');
    setSubmittedComplaint(null);
    setStatus('idle');
    setErrorMessage('');
  };

  return (
    <div className="portal-container">
      <div className="glass-panel portal-card">
        <div className="portal-header">
          <h2>Record Your Complaint</h2>
          <p>Speak your issue naturally, we'll route it to the right department.</p>
        </div>

        {status === 'success' && submittedComplaint ? (
          <div className="success-view">
            <div className="success-icon-wrap">
              <CheckCircle size={64} className="success-icon" />
            </div>
            <h3>Complaint Registered!</h3>
            <div className="tracking-card">
              <span className="tracking-label">Tracking ID</span>
              <span className="tracking-id">{submittedComplaint.id}</span>
            </div>
            
            <div className="complaint-details-summary">
              <div className="detail-item">
                <span className="detail-label">Department:</span>
                <span className="detail-value">{submittedComplaint.category}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Transcript:</span>
                <span className="detail-value">"{submittedComplaint.text}"</span>
              </div>
            </div>

            <button className="btn" onClick={resetForm}>
              Report Another Issue
            </button>
          </div>
        ) : (
          <div className="recording-view">
            <div className="controls-row">
              <div className="language-selector">
                <Languages size={18} />
                <select 
                  className="input-field" 
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  disabled={isRecording}
                >
                  {LANGUAGES.map(lang => (
                    <option key={lang.code} value={lang.code}>{lang.label}</option>
                  ))}
                </select>
              </div>
              <div className="location-status">
                <MapPin size={18} className={location ? 'text-success' : 'text-warning'} />
                <span>{location ? 'Location Captured' : isLocating ? 'Locating...' : 'Will ask location'}</span>
              </div>
            </div>

            <div className="mic-container">
              <button 
                className={`mic-button ${isRecording ? 'recording' : ''}`}
                onClick={toggleRecording}
              >
                {isRecording ? <MicOff size={48} /> : <Mic size={48} />}
              </button>
              
              <div className="status-text">
                {status === 'idle' && 'Tap to start speaking'}
                {status === 'listening' && 'Listening... Tap to stop'}
                {status === 'processing' && 'Processing...'}
              </div>
            </div>

            <div className="transcript-box">
              {transcript ? (
                <p className="transcript-text">{transcript}</p>
              ) : (
                <p className="placeholder-text">Your words will appear here...</p>
              )}
            </div>

            {status === 'error' && (
              <div className="error-message">
                <AlertCircle size={18} />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CitizenPortal;
