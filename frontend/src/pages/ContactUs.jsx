import React, { useState, useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';

const ContactUs = () => {
  const { user } = useContext(AuthContext);
  const role = user?.role || 'Guest';

  if (user && (role === 'Admin' || role === 'SuperAdmin')) {
    return <Navigate to={role === 'Admin' ? "/admin" : "/superadmin"} replace />;
  }
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !message) {
      alert('Please fill out all required fields.');
      return;
    }
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setTimeout(() => {
      setSubmitted(false);
    }, 4000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Title */}
      <div className="border-b border-dark-800 pb-4">
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Contact Us</h1>
        <p className="text-xs text-dark-400 mt-1">Get in touch with our team for support or inquiries</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Contact Info Card */}
        <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 glass-panel shadow-md space-y-6 md:col-span-1">
          <h3 className="text-base font-bold text-white">Contact Information</h3>
          
          <div className="space-y-4 text-xs">
            <div className="flex items-start space-x-3 text-dark-350">
              <div className="p-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-lg mt-0.5">
                <MapPin size={14} />
              </div>
              <div>
                <p className="font-bold text-dark-400 text-[10px] uppercase">Location</p>
                <p className="font-medium text-white leading-relaxed">Andhra Pradesh, India</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 text-dark-350">
              <div className="p-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-lg mt-0.5">
                <Mail size={14} />
              </div>
              <div>
                <p className="font-bold text-dark-400 text-[10px] uppercase">Support Email</p>
                <p className="font-semibold text-white">support@clothingstore.com</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 text-dark-350">
              <div className="p-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-lg mt-0.5">
                <Phone size={14} />
              </div>
              <div>
                <p className="font-bold text-dark-400 text-[10px] uppercase">Hotline Number</p>
                <p className="font-semibold text-white">+91 98765 43210</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form Card */}
        <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 glass-panel shadow-md md:col-span-2 space-y-4">
          <div>
            <h3 className="text-base font-bold text-white">Send Us a Message</h3>
            <p className="text-[11px] text-dark-400 mt-0.5">Fill in the fields below and our support will review your inquiry</p>
          </div>

          {submitted && (
            <div className="flex items-center space-x-2 bg-green-950/40 border border-green-500/30 text-green-200 p-3 rounded-xl text-xs font-semibold animate-fadeIn">
              <CheckCircle2 size={14} className="shrink-0" />
              <span>Inquiry submitted! We'll reply as soon as possible.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[9px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Richard Roe"
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-3 py-2 text-white outline-none text-xs"
                />
              </div>

              <div>
                <label className="text-[9px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-3 py-2 text-white outline-none text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[9px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Product availability / sizing questions..."
                className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-3 py-2 text-white outline-none text-xs"
              />
            </div>

            <div>
              <label className="text-[9px] uppercase font-bold tracking-wider text-dark-400 block mb-1">
                Message Content
              </label>
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your request in detail..."
                className="bg-dark-950/60 border border-dark-800 focus:border-purple-500 rounded-xl w-full px-3 py-2 text-white outline-none text-xs resize-none"
              ></textarea>
            </div>

            <button
              type="submit"
              className="flex items-center justify-center space-x-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs py-2 px-5 rounded-xl transition-all ml-auto shadow-sm"
            >
              <Send size={12} />
              <span>Send Message</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
