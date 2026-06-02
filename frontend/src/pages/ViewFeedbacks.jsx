import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, Calendar, MessageCircle, Send, Check } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const ViewFeedbacks = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Reply state
  const [replyingId, setReplyingId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchFeedbacks = async () => {
    try {
      const res = await axios.get(`${API_URL}/feedback`);
      if (res.data.success) {
        setFeedbacks(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleReplySubmit = async (feedbackId) => {
    if (!replyText) return;
    setSubmitLoading(true);
    try {
      const res = await axios.put(`${API_URL}/feedback/${feedbackId}/reply`, {
        reply: replyText
      });
      if (res.data.success) {
        alert('Reply submitted successfully');
        setReplyingId(null);
        setReplyText('');
        fetchFeedbacks();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit reply');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-dark-800 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Customer Feedbacks</h1>
        <p className="text-xs text-dark-400 mt-1">Review customer satisfaction logs, suggestions, and send support answers</p>
      </div>

      {feedbacks.length === 0 ? (
        <div className="text-center py-16 bg-dark-900 border border-dark-800 rounded-3xl p-8 glass-panel shadow-xl">
          <MessageSquare size={48} className="mx-auto text-dark-600 mb-4" />
          <h2 className="text-xl font-bold text-white">No Feedbacks Submitted</h2>
          <p className="text-sm text-dark-400 mt-2">There are no client comments in the database at the moment.</p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-dark-900 border border-dark-800 rounded-3xl glass-panel shadow-2xl">
          <table className="min-w-full divide-y divide-dark-800 text-left text-sm">
            <thead className="bg-dark-950/40 text-dark-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Message</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Reply status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800 text-dark-200">
              {feedbacks.map((f) => (
                <tr key={f._id} className="hover:bg-dark-850/40 transition-colors">
                  {/* Customer details */}
                  <td className="px-6 py-4">
                    <div className="font-semibold text-white">{f.user ? f.user.name : 'Unknown User'}</div>
                    <div className="text-dark-400 text-[10px] mt-0.5">{f.user ? f.user.email : 'N/A'}</div>
                  </td>

                  {/* Message */}
                  <td className="px-6 py-4 max-w-[280px]">
                    <div className="text-white leading-relaxed font-medium break-words">{f.message}</div>
                  </td>

                  {/* Date */}
                  <td className="px-6 py-4">
                    <span className="flex items-center space-x-1 text-dark-300">
                      <Calendar size={12} className="text-purple-400" />
                      <span>{new Date(f.createdAt).toLocaleDateString()}</span>
                    </span>
                  </td>

                  {/* Reply text/status */}
                  <td className="px-6 py-4 max-w-[240px]">
                    {replyingId === f._id ? (
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Type reply message..."
                        className="w-full bg-dark-950 border border-dark-800 focus:border-purple-500 rounded-xl p-2 text-xs text-white outline-none"
                        rows={2}
                      />
                    ) : f.reply ? (
                      <div className="bg-purple-950/20 border border-purple-500/10 text-purple-300 p-2.5 rounded-xl text-xs leading-relaxed">
                        <span className="font-bold text-[9px] uppercase tracking-wider block text-purple-400 mb-0.5">
                          Admin Reply:
                        </span>
                        <p>{f.reply}</p>
                      </div>
                    ) : (
                      <span className="text-dark-500 text-xs italic">Unanswered</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 text-right">
                    {replyingId === f._id ? (
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleReplySubmit(f._id)}
                          disabled={submitLoading}
                          className="p-2 bg-green-500/10 hover:bg-green-600 hover:text-white border border-green-500/20 text-green-400 rounded-xl transition-all"
                        >
                          <Send size={12} />
                        </button>
                        <button
                          onClick={() => {
                            setReplyingId(null);
                            setReplyText('');
                          }}
                          className="px-2.5 py-1.5 bg-dark-850 hover:bg-dark-800 text-dark-300 font-bold text-xs rounded-xl border border-dark-800 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : f.reply ? (
                      <span className="inline-flex items-center space-x-1 text-[9px] font-extrabold uppercase bg-green-500/10 border border-green-500/20 text-green-400 px-2 py-0.5 rounded-full">
                        <Check size={10} />
                        <span>Replied</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          setReplyingId(f._id);
                          setReplyText('');
                        }}
                        className="inline-flex items-center space-x-1 bg-purple-500/10 hover:bg-purple-600 hover:text-white border border-purple-500/20 text-purple-300 text-xs font-semibold px-3 py-1.5 rounded-xl transition-all"
                      >
                        <MessageCircle size={13} />
                        <span>Answer</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ViewFeedbacks;
