import React, { useState, useEffect } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { Shield, CreditCard, Loader2, AlertCircle, CheckCircle2, History, Send } from "lucide-react";
import { refundAPI, paymentsAPI } from "../../utils/api";
import { toast } from "react-hot-toast";

const GREEN = "#3AB000";

const RefundRequest = () => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [recentTransaction, setRecentTransaction] = useState(null);
  const [reason, setReason] = useState("");
  const [myRequests, setMyRequests] = useState([]);
  const [activeTab, setActiveTab] = useState("history"); // request or history

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      // Fetch latest successful transactions
      const txRes = await paymentsAPI.getTransactions({ page: 1, limit: 10, status: 'paid' });
      if (txRes.success && txRes.data.transactions.length > 0) {
        // Find the most recent successful payment
        setRecentTransaction(txRes.data.transactions[0]);
      }

      // Fetch refund history
      const refundRes = await refundAPI.getMyRequests();
      if (refundRes.success) {
        setMyRequests(refundRes.data);
      }
    } catch (error) {
      console.error("Failed to fetch initial data:", error);
      toast.error("Failed to load refund details");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!recentTransaction) {
      toast.error("No eligible transaction found for refund");
      return;
    }
    if (!reason.trim()) {
      toast.error("Please provide a reason for refund");
      return;
    }

    setSubmitting(true);
    try {
      const res = await refundAPI.request({
        transactionId: recentTransaction.id || recentTransaction._id,
        reason: reason.trim(),
        isMou: recentTransaction.isMou || false
      });

      if (res.success) {
        toast.success("Refund request submitted successfully");
        setReason("");
        setActiveTab("history");
        fetchInitialData();
      }
    } catch (error) {
      toast.error(error.message || "Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  const isAlreadyRequested = recentTransaction && myRequests.some(req => {
    const txId = recentTransaction.id || recentTransaction._id;
    const reqTxId = typeof req.transactionId === 'object' ? req.transactionId?._id : req.transactionId;
    const reqAppId = typeof req.applicationId === 'object' ? req.applicationId?._id : req.applicationId;
    return reqTxId === txId || reqAppId === txId;
  });

  if (loading) {
    return (
      <DashboardLayout>
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-[#3AB000]" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6 max-w-5xl mx-auto w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b-4 border-[#3AB000] pb-6">
          <div>
            <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter flex items-center gap-3">
              Refund <span className="text-[#3AB000]">Request</span>
            </h1>
            <p className="text-[10px] font-black text-[#3AB000] uppercase tracking-[0.3em] mt-1">
              Candidate Fee Withdrawal System
            </p>
          </div>

          <div className="flex bg-gray-100 p-1 rounded-none border border-gray-200">
            <button
              onClick={() => setActiveTab("request")}
              className={`px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "request" ? "bg-[#3AB000] text-white shadow-lg" : "text-gray-500 hover:text-gray-700"}`}
            >
              New Request
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "history" ? "bg-[#3AB000] text-white shadow-lg" : "text-gray-500 hover:text-gray-700"}`}
            >
              Request History
            </button>
          </div>
        </div>

        {activeTab === "request" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Auto-filled Details */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white border-2 border-[#3AB000] p-8 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                  <Shield size={120} />
                </div>

                <h3 className="text-sm font-black text-black uppercase tracking-[0.2em] mb-8 border-b border-gray-100 pb-4">
                  Payment Details (Auto-Filled)
                </h3>

                {!recentTransaction ? (
                  <div className="py-12 text-center">
                    <AlertCircle className="w-12 h-12 text-orange-400 mx-auto mb-4" />
                    <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">No successful payments found</p>
                    <p className="text-xs text-gray-400 mt-2">Only successful application or security fees are eligible for refund.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                    <DetailItem label="Payment Type" value={recentTransaction.type || "Application Fee"} isStatus />
                    <DetailItem label="Transaction ID" value={recentTransaction.paymentId} />
                    <DetailItem label="Application No." value={recentTransaction.applicationNumber} />
                    <DetailItem label="Job Post" value={recentTransaction.jobTitle} />
                    <DetailItem label="Paid Amount" value={`₹${recentTransaction.amount}`} isAmount />
                    <DetailItem label="Payment Date" value={new Date(recentTransaction.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })} />
                  </div>
                )}
              </div>

              {recentTransaction && (
                <div className="bg-white border-2 border-black p-8 shadow-sm">
                  <h3 className="text-sm font-black text-black uppercase tracking-[0.2em] mb-6 border-b border-gray-100 pb-4">
                    Refund Reason
                  </h3>

                  {isAlreadyRequested ? (
                    <div className="py-12 bg-amber-50 border border-amber-200 flex flex-col items-center justify-center text-center p-6">
                      <CheckCircle2 className="text-[#3AB000] w-12 h-12 mb-4" />
                      <p className="text-sm font-black text-gray-900 uppercase tracking-widest mb-2">Request Already Submitted</p>
                      <p className="text-[10px] font-bold text-gray-500 uppercase leading-relaxed max-w-xs">
                        A refund request for this payment has already been recorded.
                        Please check the <span className="text-[#3AB000] cursor-pointer underline" onClick={() => setActiveTab("history")}>Request History</span> tab for updates.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit}>
                      <div className="space-y-4">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Why are you requesting a refund?</label>
                        <textarea
                          required
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          placeholder="Please describe the reason for your refund request in detail..."
                          className="w-full p-4 bg-gray-50 border-2 border-gray-200 focus:border-[#3AB000] outline-none text-sm font-bold min-h-[120px] transition-colors"
                        />
                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full bg-[#3AB000] text-white py-4 font-black uppercase tracking-[0.2em] text-xs hover:bg-black transition-all flex items-center justify-center gap-3 shadow-xl shadow-green-100"
                        >
                          {submitting ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                          {submitting ? "Processing..." : "Submit Refund Request"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* Right: Policy */}
            <div className="lg:col-span-1">
              <div className="bg-gray-900 text-white p-8 border-t-8 border-[#3AB000] sticky top-8">
                <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#3AB000] mb-6">
                  Refund Policy
                </h3>
                <ul className="space-y-4">
                  <PolicyItem text="Refund requests must be submitted within 24 hours of payment." />
                  <PolicyItem text="Transaction processing fees may be non-refundable." />
                  <PolicyItem text="Once approved, refund will be credited to original payment source." />
                  <PolicyItem text="Requests are reviewed by admin within 3-5 working days." />
                  <PolicyItem text="Fraudulent requests may lead to permanent account suspension." />
                </ul>
              </div>
            </div>
          </div>
        ) : (
          /* History View */
          <div className="bg-white border-2 border-[#3AB000] overflow-hidden">
            {myRequests.length === 0 ? (
              <div className="py-24 text-center">
                <History className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No Refund Requests Found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#3AB000] text-white">
                    <tr>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">ID</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">Date</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">Status</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">Admin Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {myRequests.map((req) => (
                      <tr key={req._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <span className="text-[10px] font-black text-gray-400">#{req._id.slice(-8).toUpperCase()}</span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-xs font-black text-gray-900">{new Date(req.createdAt).toLocaleDateString()}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[9px] font-black px-2 py-1 uppercase tracking-widest border ${req.status === 'Approved' ? 'bg-green-50 text-[#3AB000] border-[#3AB000]/20' :
                            req.status === 'Rejected' ? 'bg-red-50 text-red-600 border-red-100' :
                              'bg-yellow-50 text-yellow-700 border-yellow-100'
                            }`}>
                            {req.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-[10px] font-bold text-gray-500 italic max-w-xs">{req.adminRemarks || "Awaiting review..."}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

const DetailItem = ({ label, value, isAmount = false, isStatus = false }) => (
  <div>
    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-sm font-black tracking-tight ${isAmount ? "text-[#3AB000] text-xl" :
      isStatus ? "text-[#3AB000]" :
        "text-gray-900"
      }`}>
      {value || "N/A"}
    </p>
  </div>
);

const PolicyItem = ({ text }) => (
  <li className="flex items-start gap-3">
    <CheckCircle2 size={14} className="text-[#3AB000] mt-0.5 flex-shrink-0" />
    <p className="text-[10px] font-bold text-gray-300 leading-relaxed uppercase tracking-tight">{text}</p>
  </li>
);

export default RefundRequest;
