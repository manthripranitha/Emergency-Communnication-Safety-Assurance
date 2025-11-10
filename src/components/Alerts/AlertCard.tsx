import { AlertTriangle } from 'lucide-react';
import { Database } from '../../lib/database.types';

type Alert = Database['public']['Tables']['alerts']['Row'];

interface AlertCardProps {
  alert: Alert;
}

export function AlertCard({ alert }: AlertCardProps) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 border-red-500 text-red-900';
      case 'high':
        return 'bg-orange-100 border-orange-500 text-orange-900';
      case 'medium':
        return 'bg-yellow-100 border-yellow-500 text-yellow-900';
      case 'low':
        return 'bg-blue-100 border-blue-500 text-blue-900';
      default:
        return 'bg-gray-100 border-gray-500 text-gray-900';
    }
  };

  const getSeverityIcon = (severity: string) => {
    return <AlertTriangle className="w-5 h-5" />;
  };

  return (
    <div className={`border-l-4 rounded-lg p-4 ${getSeverityColor(alert.severity)}`}>
      <div className="flex items-start space-x-3">
        <div className="mt-0.5">
          {getSeverityIcon(alert.severity)}
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-lg">{alert.title}</h3>
              <p className="text-sm mt-1 opacity-90">{alert.message}</p>
            </div>
            <span className="px-2 py-1 text-xs font-bold uppercase rounded">
              {alert.severity}
            </span>
          </div>
          <div className="mt-3 flex items-center text-xs opacity-75">
            <span>{new Date(alert.created_at).toLocaleString()}</span>
            {alert.alert_type && (
              <>
                <span className="mx-2">•</span>
                <span className="uppercase">{alert.alert_type}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
