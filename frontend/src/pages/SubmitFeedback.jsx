import React, { useState } from 'react';
import axios from 'axios';
import { MessageSquare, Send, CheckCircle2, AlertCircle } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const SubmitFeedback = () => {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedbackMsg({ type: '', text: '' });

    if (!message) {
      setFeedbackMsg({ type: 'error', text: 'Please type a feedback message first' });
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/feedback`, { message });
      if (res.data.success) {
        setFeedbackMsg({ type: 'success', text: 'Thank you! Your feedback has been submitted successfully.' });
        setMessage('');
      } else {
        setFeedbackMsg({ type: 'error', text: 'Failed to submit feedback' });
      }
    } catch (err) {
      setFeedbackMsg({
        type: 'error',
        text: err.response?.data?.message || 'Feedback submission failed'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-dark-800 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Store Feedback</h1>
        <p className="text-xs text-dark-400 mt-1">Submit comments, feature suggestions, or support requests</p>
      </div>

      <div className="max-w-2xl bg-dark-900 border border-dark-800 rounded-3xl p-6 md:p-8 glass-panel shadow-xl space-y-6">
        <h3 className="font-extrabold text-white text-lg border-b border-dark-800 pb-3 flex items-center space-x-2">
          <MessageSquare size={20} className="text-purple-400" />
          <span>Submit Your Feedback</span>
        </h3>

        {feedbackMsg.text && (
          <div className={`flex items-center space-x-2 p-3.5 rounded-xl text-xs border ${
            feedbackMsg.type === 'success' 
              ? 'bg-purple-950/40 border-purple-500/30 text-purple-200' 
              : 'bg-red-950/40 border-red-500/30 text-red-200'
          }`}>
            {feedbackMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
              Your Message
            </label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-4 py-3 text-white placeholder-dark-600 outline-none transition-colors"
              placeholder="What features would you like to see? Type your comment here..."
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm py-3.5 px-6 rounded-xl shadow-lg transition-all disabled:opacity-50"
            >
              <Send size={16} />
              <span>{loading ? 'Submitting...' : 'Send Feedback'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitFeedback;
