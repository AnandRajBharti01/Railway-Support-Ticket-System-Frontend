import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Badge } from '../components/Badge';
import {
  LayoutDashboard,
  Search,
  Filter,
  BarChart3,
  Clock,
  CheckCircle2,
  AlertOctagon,
  ArrowRight
} from 'lucide-react';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, totalCount: 0 });

  const fetchStats = async () => {
    try {
      const res = await api.get('/tickets/admin/stats');
      setStats(res.data.data);
    } catch (err) {
      console.error('Stats error:', err);
    }
  };

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tickets', {
        params: {
          search: search || undefined,
          status: status || undefined,
          priority: priority || undefined,
          page,
          limit: 10
        }
      });
      setTickets(res.data.data.tickets);
      setPagination(res.data.data.pagination);
    } catch (err) {
      console.error('Tickets fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [search, status, priority, page]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200 mb-8">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center space-x-2">
          <LayoutDashboard className="h-6 w-6 text-indigo-600" />
          <span>Admin Support Console</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Monitor all tickets across customers, assign priorities, and update lifecycle states.
        </p>
      </div>

      {/* Metric Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs uppercase font-bold text-slate-400">Total Volume</span>
            <p className="text-2xl font-bold text-slate-800 mt-1">{stats.totalTickets}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs uppercase font-bold text-blue-600">Open Tickets</span>
            <p className="text-2xl font-bold text-slate-800 mt-1">{stats.statusSummary.open}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs uppercase font-bold text-amber-600">In Progress</span>
            <p className="text-2xl font-bold text-slate-800 mt-1">{stats.statusSummary.in_progress}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs uppercase font-bold text-rose-600">Urgent Priority</span>
            <p className="text-2xl font-bold text-slate-800 mt-1">{stats.prioritySummary.urgent}</p>
          </div>
        </div>
      )}

      {/* Search, Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title or description..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="text-xs border border-slate-300 rounded-lg py-2 px-3 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            className="text-xs border border-slate-300 rounded-lg py-2 px-3 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
      </div>

      {/* Tickets Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Loading tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">No tickets found matching criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-medium">
                <tr>
                  <th className="py-3 px-6">Ticket</th>
                  <th className="py-3 px-6">Requester</th>
                  <th className="py-3 px-6">Category</th>
                  <th className="py-3 px-6">Priority</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6">Created</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-4 px-6 font-medium text-slate-800 max-w-xs truncate">
                      {t.title}
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-600">
                      <div className="font-semibold text-slate-800">{t.createdBy?.name || 'Unknown'}</div>
                      <div className="text-slate-400 text-[11px]">{t.createdBy?.email}</div>
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-600 capitalize">
                      {t.category.replace('_', ' ')}
                    </td>
                    <td className="py-4 px-6">
                      <Badge type="priority" value={t.priority} />
                    </td>
                    <td className="py-4 px-6">
                      <Badge type="status" value={t.status} />
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-500">
                      {new Date(t.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        to={`/tickets/${t._id}`}
                        className="inline-flex items-center text-xs text-indigo-600 hover:text-indigo-900 font-medium space-x-1"
                      >
                        <span>Manage</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {pagination.totalPages > 1 && (
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs text-slate-600">
            <span>
              Showing Page <strong className="text-slate-800">{pagination.currentPage}</strong> of{' '}
              <strong className="text-slate-800">{pagination.totalPages}</strong> ({pagination.totalCount} total)
            </span>
            <div className="space-x-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-3 py-1.5 border border-slate-300 rounded bg-white hover:bg-slate-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage(page + 1)}
                className="px-3 py-1.5 border border-slate-300 rounded bg-white hover:bg-slate-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
