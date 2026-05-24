import React, { useContext, useState } from 'react';
import { ComplaintContext } from '../context/ComplaintContext';
import { MapPin, Search, Filter, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { complaints, updateStatus } = useContext(ComplaintContext);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredComplaints = complaints.filter(c => {
    const matchesFilter = filter === 'All' || c.status === filter;
    const matchesSearch = c.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.text.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Pending': return <AlertCircle size={16} className="status-icon pending" />;
      case 'In Progress': return <Clock size={16} className="status-icon in-progress" />;
      case 'Resolved': return <CheckCircle2 size={16} className="status-icon resolved" />;
      default: return null;
    }
  };

  const getStatusClass = (status) => {
    return status.toLowerCase().replace(' ', '-');
  };

  const totalComplaints = complaints.length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;
  const pendingCount = complaints.filter(c => c.status === 'Pending').length;

  return (
    <div className="admin-container">
      <div className="dashboard-header">
        <h2>Admin Dashboard</h2>
        <p>Monitor and manage citizen complaints</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <h3>Total Complaints</h3>
          <div className="stat-value">{totalComplaints}</div>
        </div>
        <div className="stat-card glass-panel">
          <h3>Pending</h3>
          <div className="stat-value text-warning">{pendingCount}</div>
        </div>
        <div className="stat-card glass-panel">
          <h3>Resolved</h3>
          <div className="stat-value text-success">{resolvedCount}</div>
        </div>
      </div>

      <div className="glass-panel complaints-panel">
        <div className="panel-toolbar">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search ID, category, or text..." 
              className="input-field"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-box">
            <Filter size={18} className="filter-icon" />
            <select 
              className="input-field filter-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="complaints-table">
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Date & Time</th>
                <th>Category</th>
                <th>Complaint Detail</th>
                <th>Location</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.length > 0 ? (
                filteredComplaints.map(complaint => (
                  <tr key={complaint.id}>
                    <td className="fw-500">{complaint.id}</td>
                    <td>{new Date(complaint.date).toLocaleString()}</td>
                    <td>
                      <span className="category-badge">{complaint.category}</span>
                    </td>
                    <td className="complaint-text">"{complaint.text}"</td>
                    <td>
                      <div className="location-cell">
                        <MapPin size={14} />
                        {complaint.location.lat.toFixed(4)}, {complaint.location.lng.toFixed(4)}
                      </div>
                    </td>
                    <td>
                      <div className={`status-badge ${getStatusClass(complaint.status)}`}>
                        {getStatusIcon(complaint.status)}
                        {complaint.status}
                      </div>
                    </td>
                    <td>
                      <select 
                        className="action-select"
                        value={complaint.status}
                        onChange={(e) => updateStatus(complaint.id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolve</option>
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty-state">No complaints found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
