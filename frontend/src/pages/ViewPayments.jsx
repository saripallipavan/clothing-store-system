import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CreditCard, Calendar, Download, AlertCircle, CheckCircle2 } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const ViewPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await axios.get(`${API_URL}/payments`);
        if (res.data.success) {
          setPayments(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, []);

  const handleDownloadInvoice = async (paymentId, transactionId) => {
    try {
      const res = await axios.get(`${API_URL}/payments/${paymentId}/invoice`, {
        responseType: 'blob'
      });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `invoice_${transactionId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      alert('Failed to download invoice');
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
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Receipt Invoices</h1>
        <p className="text-xs text-dark-400 mt-1">Review financial transactions, customer billing accounts, and download PDF statements</p>
      </div>

      {payments.length === 0 ? (
        <div className="text-center py-16 bg-dark-900 border border-dark-800 rounded-3xl p-8 glass-panel shadow-xl">
          <CreditCard size={48} className="mx-auto text-dark-600 mb-4" />
          <h2 className="text-xl font-bold text-white">No Payments Recorded</h2>
          <p className="text-sm text-dark-400 mt-2">There are no financial billing transactions stored in the database.</p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-dark-900 border border-dark-800 rounded-3xl glass-panel shadow-2xl">
          <table className="min-w-full divide-y divide-dark-800 text-left text-xs">
            <thead className="bg-dark-950/40 text-dark-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Receipt Ref</th>
                <th className="px-6 py-4">Customer Details</th>
                <th className="px-6 py-4">Razorpay Reference</th>
                <th className="px-6 py-4">Paid On</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Invoicing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800 text-dark-200">
              {payments.map((payment) => (
                <tr key={payment._id} className="hover:bg-dark-850/40 transition-colors">
                  {/* ID */}
                  <td className="px-6 py-4 font-semibold text-white">
                    INV-{payment._id.toString().toUpperCase().slice(-6)}
                  </td>

                  {/* Customer details */}
                  <td className="px-6 py-4">
                    <div className="font-semibold text-white">{payment.user ? payment.user.name : 'Deleted User'}</div>
                    <div className="text-dark-400 text-[10px] mt-0.5">{payment.user ? payment.user.email : 'N/A'}</div>
                  </td>

                  {/* Payment reference */}
                  <td className="px-6 py-4 font-mono select-all text-dark-300">
                    {payment.razorpayPaymentId}
                  </td>

                  {/* Date */}
                  <td className="px-6 py-4">
                    <span className="flex items-center space-x-1 text-dark-300">
                      <Calendar size={12} className="text-purple-400" />
                      <span>{new Date(payment.createdAt).toLocaleDateString()}</span>
                    </span>
                  </td>

                  {/* Amount */}
                  <td className="px-6 py-4 font-extrabold text-white">
                    ₹{payment.amount.toLocaleString()}
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    {payment.status === 'Completed' ? (
                      <span className="inline-flex items-center space-x-1 text-[10px] text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded-full font-bold uppercase">
                        <CheckCircle2 size={10} />
                        <span>Success</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full font-bold uppercase">
                        <AlertCircle size={10} />
                        <span>Failed</span>
                      </span>
                    )}
                  </td>

                  {/* Download */}
                  <td className="px-6 py-4 text-right">
                    {payment.status === 'Completed' ? (
                      <button
                        onClick={() => handleDownloadInvoice(payment._id, payment.razorpayPaymentId)}
                        className="inline-flex items-center space-x-1 bg-purple-500/10 hover:bg-purple-600 hover:text-white border border-purple-500/20 text-purple-300 text-xs font-semibold px-3 py-1.5 rounded-xl transition-all"
                      >
                        <Download size={13} />
                        <span>Download PDF</span>
                      </button>
                    ) : (
                      <span className="text-xs text-dark-500 font-medium">N/A</span>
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

export default ViewPayments;
