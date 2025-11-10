import { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Database } from '../../lib/database.types';

type Alert = Database['public']['Tables']['alerts']['Row'];

export function AlertBanner() {
  const [criticalAlerts, setCriticalAlerts] = useState<Alert[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadCriticalAlerts();

    const channel = supabase
      .channel('critical-alerts')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'alerts',
        filter: 'severity=eq.critical',
      }, () => {
        loadCriticalAlerts();
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  async function loadCriticalAlerts() {
    try {
      const { data } = await supabase
        .from('alerts')
        .select('*')
        .eq('is_active', true)
        .eq('severity', 'critical')
        .order('created_at', { ascending: false });

      if (data) {
        setCriticalAlerts(data);
      }
    } catch (error) {
      console.error('Error loading critical alerts:', error);
    }
  }

  const visibleAlerts = criticalAlerts.filter(alert => !dismissed.has(alert.id));

  if (visibleAlerts.length === 0) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {visibleAlerts.map((alert) => (
        <div
          key={alert.id}
          className="bg-red-600 text-white shadow-lg animate-pulse"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 flex-1">
                <AlertTriangle className="w-6 h-6 flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-bold text-lg">{alert.title}</p>
                  <p className="text-sm opacity-90">{alert.message}</p>
                </div>
              </div>
              <button
                onClick={() => setDismissed(prev => new Set(prev).add(alert.id))}
                className="p-2 hover:bg-red-700 rounded-full transition-colors flex-shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
