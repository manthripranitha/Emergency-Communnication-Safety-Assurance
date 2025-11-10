import { useState, useEffect } from 'react';
import { X, MapPin, Clock, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Database } from '../../lib/database.types';

type Incident = Database['public']['Tables']['incidents']['Row'];
type IncidentUpdate = Database['public']['Tables']['incident_updates']['Row'];

interface IncidentDetailsModalProps {
  incident: Incident;
  onClose: () => void;
}

export function IncidentDetailsModal({ incident, onClose }: IncidentDetailsModalProps) {
  const { profile } = useAuth();
  const [updates, setUpdates] = useState<IncidentUpdate[]>([]);
  const [newUpdate, setNewUpdate] = useState('');
  const [newStatus, setNewStatus] = useState(incident.status);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUpdates();
  }, [incident.id]);

  async function loadUpdates() {
    try {
      const { data } = await supabase
        .from('incident_updates')
        .select('*')
        .eq('incident_id', incident.id)
        .order('created_at', { ascending: false });

      if (data) setUpdates(data);
    } catch (error) {
      console.error('Error loading updates:', error);
    }
  }

  async function handleAssign() {
    if (!profile || profile.role !== 'responder') return;

    setLoading(true);
    try {
      await supabase
        .from('incidents')
        .update({ assigned_to: profile.id, status: 'acknowledged' })
        .eq('id', incident.id);

      await supabase.from('incident_updates').insert({
        incident_id: incident.id,
        user_id: profile.id,
        update_text: `${profile.full_name} has been assigned to this incident`,
        status_change: 'acknowledged',
      });

      onClose();
    } catch (error) {
      console.error('Error assigning incident:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateStatus(e: React.FormEvent) {
    e.preventDefault();
    if (!newUpdate.trim()) return;

    setLoading(true);
    try {
      const statusChanged = newStatus !== incident.status;
      const updateData: any = {
        incident_id: incident.id,
        user_id: profile?.id,
        update_text: newUpdate,
      };

      if (statusChanged) {
        updateData.status_change = newStatus;
        await supabase
          .from('incidents')
          .update({
            status: newStatus,
            ...(newStatus === 'resolved' ? { resolved_at: new Date().toISOString() } : {}),
          })
          .eq('id', incident.id);
      }

      await supabase.from('incident_updates').insert(updateData);

      if (incident.reported_by) {
        await supabase.from('notifications').insert({
          user_id: incident.reported_by,
          title: `Update on: ${incident.title}`,
          message: newUpdate,
          type: 'incident',
          reference_id: incident.id,
        });
      }

      setNewUpdate('');
      loadUpdates();
    } catch (error) {
      console.error('Error adding update:', error);
    } finally {
      setLoading(false);
    }
  }

  const canAssign = profile?.role === 'responder' && !incident.assigned_to;
  const canUpdate = profile?.role === 'responder' || profile?.role === 'administrator';

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'reported':
        return 'bg-yellow-100 text-yellow-800';
      case 'acknowledged':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-orange-100 text-orange-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />

        <div className="relative bg-white rounded-lg shadow-xl max-w-3xl w-full p-6 max-h-screen overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Incident Details</h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{incident.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    ID: {incident.id.slice(0, 8)}...
                  </p>
                </div>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(incident.status)}`}>
                  {incident.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>

              <p className="text-gray-700">{incident.description}</p>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span>{incident.location_address || `${incident.location_lat}, ${incident.location_lng}`}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-2" />
                  <span>{new Date(incident.created_at).toLocaleString()}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <span className="font-semibold mr-2">Type:</span>
                  <span className="capitalize">{incident.incident_type}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <span className="font-semibold mr-2">Priority:</span>
                  <span className={`capitalize font-semibold ${
                    incident.priority === 'critical' ? 'text-red-600' :
                    incident.priority === 'high' ? 'text-orange-600' :
                    incident.priority === 'medium' ? 'text-yellow-600' :
                    'text-green-600'
                  }`}>
                    {incident.priority}
                  </span>
                </div>
              </div>
            </div>

            {canAssign && (
              <button
                onClick={handleAssign}
                disabled={loading}
                className="w-full py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Assigning...' : 'Assign to Me'}
              </button>
            )}

            {canUpdate && (
              <div className="border-t pt-6">
                <h4 className="font-semibold text-gray-900 mb-4">Add Update</h4>
                <form onSubmit={handleUpdateStatus} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as any)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="reported">Reported</option>
                      <option value="acknowledged">Acknowledged</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Update Message
                    </label>
                    <textarea
                      value={newUpdate}
                      onChange={(e) => setNewUpdate(e.target.value)}
                      rows={3}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter status update..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {loading ? 'Posting...' : 'Post Update'}
                  </button>
                </form>
              </div>
            )}

            <div className="border-t pt-6">
              <h4 className="font-semibold text-gray-900 mb-4">Update History</h4>
              {updates.length === 0 ? (
                <p className="text-gray-600 text-center py-4">No updates yet</p>
              ) : (
                <div className="space-y-4">
                  {updates.map((update) => (
                    <div key={update.id} className="border-l-2 border-blue-500 pl-4 py-2">
                      <p className="text-gray-700">{update.update_text}</p>
                      {update.status_change && (
                        <span className={`inline-block mt-1 px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(update.status_change)}`}>
                          Status: {update.status_change.replace('_', ' ').toUpperCase()}
                        </span>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(update.created_at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
