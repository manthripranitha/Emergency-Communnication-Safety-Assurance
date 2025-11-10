import { ReactNode } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Bell, LogOut, AlertCircle } from 'lucide-react';
import { AlertBanner } from './AlertBanner';

interface DashboardLayoutProps {
  children: ReactNode;
  notifications?: number;
  onNotificationClick?: () => void;
}

export function DashboardLayout({ children, notifications = 0, onNotificationClick }: DashboardLayoutProps) {
  const { profile, signOut } = useAuth();

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'citizen':
        return 'Citizen';
      case 'responder':
        return 'First Responder';
      case 'administrator':
        return 'Administrator';
      default:
        return 'User';
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'citizen':
        return 'bg-green-100 text-green-800';
      case 'responder':
        return 'bg-blue-100 text-blue-800';
      case 'administrator':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AlertBanner />
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex items-center">
                <AlertCircle className="w-8 h-8 text-red-600" />
                <span className="ml-2 text-xl font-bold text-gray-900">Emergency Platform</span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  Welcome, {profile?.full_name}
                </p>
                <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getRoleBadgeColor(profile?.role || '')}`}>
                  {getRoleLabel(profile?.role || '')}
                </span>
              </div>

              <button
                onClick={onNotificationClick}
                className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
              >
                <Bell className="w-6 h-6" />
                {notifications > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-600 rounded-full">
                    {notifications > 9 ? '9+' : notifications}
                  </span>
                )}
              </button>

              <button
                onClick={signOut}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 transition-colors"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
