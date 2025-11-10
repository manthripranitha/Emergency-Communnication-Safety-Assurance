export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'citizen' | 'responder' | 'administrator';
export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';
export type IncidentStatus = 'reported' | 'acknowledged' | 'in_progress' | 'resolved';
export type NotificationType = 'alert' | 'incident' | 'assignment' | 'system';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: UserRole;
          phone: string | null;
          location_lat: number | null;
          location_lng: number | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          role?: UserRole;
          phone?: string | null;
          location_lat?: number | null;
          location_lng?: number | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          role?: UserRole;
          phone?: string | null;
          location_lat?: number | null;
          location_lng?: number | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      alerts: {
        Row: {
          id: string;
          title: string;
          message: string;
          severity: AlertSeverity;
          alert_type: string;
          location_lat: number | null;
          location_lng: number | null;
          radius_km: number;
          created_by: string | null;
          is_active: boolean;
          created_at: string;
          expires_at: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          message: string;
          severity?: AlertSeverity;
          alert_type?: string;
          location_lat?: number | null;
          location_lng?: number | null;
          radius_km?: number;
          created_by?: string | null;
          is_active?: boolean;
          created_at?: string;
          expires_at?: string | null;
        };
        Update: {
          id?: string;
          title?: string;
          message?: string;
          severity?: AlertSeverity;
          alert_type?: string;
          location_lat?: number | null;
          location_lng?: number | null;
          radius_km?: number;
          created_by?: string | null;
          is_active?: boolean;
          created_at?: string;
          expires_at?: string | null;
        };
      };
      incidents: {
        Row: {
          id: string;
          title: string;
          description: string;
          incident_type: string;
          status: IncidentStatus;
          priority: AlertSeverity;
          location_lat: number;
          location_lng: number;
          location_address: string | null;
          reported_by: string | null;
          assigned_to: string | null;
          created_at: string;
          updated_at: string;
          resolved_at: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          incident_type?: string;
          status?: IncidentStatus;
          priority?: AlertSeverity;
          location_lat: number;
          location_lng: number;
          location_address?: string | null;
          reported_by?: string | null;
          assigned_to?: string | null;
          created_at?: string;
          updated_at?: string;
          resolved_at?: string | null;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          incident_type?: string;
          status?: IncidentStatus;
          priority?: AlertSeverity;
          location_lat?: number;
          location_lng?: number;
          location_address?: string | null;
          reported_by?: string | null;
          assigned_to?: string | null;
          created_at?: string;
          updated_at?: string;
          resolved_at?: string | null;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          type: NotificationType;
          reference_id: string | null;
          is_read: boolean;
          sent_via_email: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          message: string;
          type?: NotificationType;
          reference_id?: string | null;
          is_read?: boolean;
          sent_via_email?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          message?: string;
          type?: NotificationType;
          reference_id?: string | null;
          is_read?: boolean;
          sent_via_email?: boolean;
          created_at?: string;
        };
      };
      incident_updates: {
        Row: {
          id: string;
          incident_id: string;
          user_id: string;
          update_text: string;
          status_change: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          incident_id: string;
          user_id: string;
          update_text: string;
          status_change?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          incident_id?: string;
          user_id?: string;
          update_text?: string;
          status_change?: string | null;
          created_at?: string;
        };
      };
    };
  };
}
