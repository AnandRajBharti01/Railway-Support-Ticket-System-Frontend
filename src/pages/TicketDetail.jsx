import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/Badge';
import {
  ArrowLeft,
  Clock,
  User,
  Shield,
  Send,
  Trash2,
  Edit,
  History,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const TicketDetail = () => {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  // Admin controls
  const [adminStatus, setAdminStatus] = useState('');
  const [adminPriority, setAdminPriority] = useState('');

  // User edit mode (allowed only when status === 'open')
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const fetchTicketDetails = async () => {
    try {
      const res = await api.get(`/tickets/${id}`);
      const data = res.data.data;
      setTicket(data.ticket);
      setComments(data.comments);
      setAdminStatus(data.ticket.status);
      setAdminPriority(data.ticket.priority);
      setEditTitle(data.ticket.title);
      setEditDescription(data.ticket.description);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchActivityLogs = async () => {
    try {
      const res = await api.get(`/tickets/${id}/activity`);
      setActivityLogs(res.data.data.logs);
    } catch (err) {
      console.error('Failed to fetch activity logs:', err);
    }
  };

  useEffect(() => {
    fetchTicketDetails();
    fetchActivityLogs();
  }, [id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setCommentLoading(true);
    try {
      const res = await api.post(`/tickets/${id}/comments`, { content: newComment });
      setComments([...comments, res.data.data.comment]);
      setNewComment('');
      fetchActivityLogs();
    } catch (err) {
      alert(err.message);
    } finally {
      setCommentLoading(false);
    }
  };

  const handleAdminUpdate = async () => {
    try {
      const res = await api.patch(`/tickets/${id}/admin`, {
        status: adminStatus,
        priority: adminPriority
      });
      setTicket(res.data.data.ticket);
      fetchActivityLogs();
      alert('Ticket updated successfully');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUserUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put(`/tickets/${id}`, {
        title: editTitle,
        description: editDescription
      });
      setTicket(res.data.data.ticket);
      setIsEditing(false);
      fetchActivityLogs();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteTicket = async () => {
    if (window.confirm('Are you sure you want to delete this open ticket?')) {
      try {
        await api.delete(`/tickets/${id}`);
        navigate('/');
      } catch (err) {
        alert(err.message);
      }
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-sm text-slate-500">Loading ticket details...</div>;
  }

  if (error || !ticket) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center">
        <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-2" />
        <h2 className="text-base font-bold text-slate-800">Error</h2>
        <p className="text-sm text-slate-600 mt-1">{error || 'Ticket not found'}</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const isOwner = ticket.createdBy?._id === user?.id || ticket.createdBy?._id === user?._id;
  const canEditOrDelete = isOwner && ticket.status === 'open';

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Top back action */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center space-x-1 text-xs text-slate-500 hover:text-indigo-600 mb-6 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Tickets</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Ticket Info & Discussion */}
        <div className="lg:col-span-2 space-x-0 space-y-6">
          {/* Main Ticket Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-wrap justify-between items-start gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Ticket #{ticket._id.slice(-6)}
                </span>
                <h1 className="text-xl font-bold text-slate-800 mt-0.5">{ticket.title}</h1>
              </div>
              <div className="flex items-center space-x-2">
                <Badge type="priority" value={ticket.priority} />
                <Badge type="status" value={ticket.status} />
              </div>
            </div>

            {/* Description or Edit Form */}
            {isEditing ? (
              <form onSubmit={handleUserUpdate} className="mt-4 space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Title</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Description</label>
                  <textarea
                    rows={4}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                    required
                  />
                </div>
                <div className="flex space-x-2">
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-indigo-600 text-white text-xs rounded-lg font-medium"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs rounded-lg font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {ticket.description}
              </div>
            )}

            {/* Owner Actions (Edit & Delete for Open Status) */}
            {canEditOrDelete && !isEditing && (
              <div className="flex items-center space-x-3 mt-6 pt-4 border-t border-slate-100">
                <button
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center space-x-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  <Edit className="h-3.5 w-3.5" />
                  <span>Edit Ticket</span>
                </button>
                <button
                  onClick={handleDeleteTicket}
                  className="inline-flex items-center space-x-1 text-xs text-rose-600 hover:text-rose-800 font-medium"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Ticket</span>
                </button>
              </div>
            )}
          </div>

          {/* Comments & Replies */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-800 mb-4">Replies & Conversation</h2>

            <div className="space-y-4 mb-6">
              {comments.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No responses posted yet.</p>
              ) : (
                comments.map((c) => {
                  const isStaff = c.author?.role === 'admin';
                  return (
                    <div
                      key={c._id}
                      className={`p-4 rounded-xl border ${
                        isStaff ? 'bg-indigo-50/50 border-indigo-100' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1.5">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-xs text-slate-800">
                            {c.author?.name}
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                              isStaff ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {isStaff ? 'SUPPORT AGENT' : 'USER'}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400">
                          {new Date(c.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {c.content}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            {/* Comment Form */}
            <form onSubmit={handleAddComment}>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-2">
                Leave a Reply
              </label>
              <textarea
                required
                rows={3}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Type your message here..."
                className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex justify-end mt-2">
                <button
                  type="submit"
                  disabled={commentLoading}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg shadow-sm flex items-center space-x-1.5 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{commentLoading ? 'Sending...' : 'Send Reply'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Meta details, Admin Controls, and Activity Log */}
        <div className="space-y-6">
          {/* Metadata Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-xs uppercase font-bold text-slate-400">Ticket Details</h3>

            <div>
              <span className="text-xs text-slate-500">Requester</span>
              <p className="text-sm font-semibold text-slate-800">{ticket.createdBy?.name}</p>
              <p className="text-xs text-slate-400">{ticket.createdBy?.email}</p>
            </div>

            <div>
              <span className="text-xs text-slate-500">Category</span>
              <p className="text-xs font-medium text-slate-800 capitalize">
                {ticket.category.replace('_', ' ')}
              </p>
            </div>

            <div>
              <span className="text-xs text-slate-500">Submitted On</span>
              <p className="text-xs font-medium text-slate-800">
                {new Date(ticket.createdAt).toLocaleString()}
              </p>
            </div>

            {ticket.resolvedAt && (
              <div>
                <span className="text-xs text-slate-500">Resolved On</span>
                <p className="text-xs font-medium text-emerald-600">
                  {new Date(ticket.resolvedAt).toLocaleString()}
                </p>
              </div>
            )}
          </div>

          {/* Admin Management Panel */}
          {isAdmin && (
            <div className="bg-white rounded-xl border border-indigo-200 p-5 shadow-sm bg-indigo-50/20 space-y-4">
              <div className="flex items-center space-x-2 text-indigo-700 font-bold text-xs uppercase">
                <Shield className="h-4 w-4" />
                <span>Admin Operations</span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                <select
                  value={adminStatus}
                  onChange={(e) => setAdminStatus(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Priority</label>
                <select
                  value={adminPriority}
                  onChange={(e) => setAdminPriority(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <button
                onClick={handleAdminUpdate}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition"
              >
                Update Ticket Status
              </button>
            </div>
          )}

          {/* Activity Log Audit Trail */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-xs uppercase font-bold text-slate-400 flex items-center space-x-1.5 mb-3">
              <History className="h-4 w-4 text-slate-500" />
              <span>Activity Audit Trail</span>
            </h3>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {activityLogs.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No activity recorded.</p>
              ) : (
                activityLogs.map((log) => (
                  <div key={log._id} className="text-xs border-l-2 border-indigo-400 pl-3 py-0.5">
                    <p className="font-medium text-slate-700">{log.details}</p>
                    <span className="text-[10px] text-slate-400">
                      {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })},{' '}
                      {new Date(log.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
