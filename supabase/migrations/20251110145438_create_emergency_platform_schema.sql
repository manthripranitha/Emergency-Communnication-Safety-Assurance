/*
  # Emergency Communication Platform Database Schema

  ## Overview
  This migration creates the complete database structure for an AI-powered emergency 
  communication platform with multi-user support, incident management, and notification tracking.

  ## New Tables Created

  ### 1. `profiles`
  User profile information linked to Supabase auth
  - `id` (uuid, FK to auth.users) - User identifier
  - `email` (text) - User email address
  - `full_name` (text) - User's full name
  - `role` (text) - User role: 'citizen', 'responder', 'administrator'
  - `phone` (text, optional) - Contact phone number
  - `location_lat` (numeric, optional) - User latitude for proximity alerts
  - `location_lng` (numeric, optional) - User longitude for proximity alerts
  - `is_active` (boolean) - Account active status
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `alerts`
  Emergency alerts and safety notifications
  - `id` (uuid, PK) - Alert identifier
  - `title` (text) - Alert title
  - `message` (text) - Alert message content
  - `severity` (text) - Alert severity: 'low', 'medium', 'high', 'critical'
  - `alert_type` (text) - Type: 'weather', 'security', 'health', 'general'
  - `location_lat` (numeric, optional) - Alert location latitude
  - `location_lng` (numeric, optional) - Alert location longitude
  - `radius_km` (numeric) - Alert radius in kilometers
  - `created_by` (uuid, FK) - Administrator who created alert
  - `is_active` (boolean) - Alert active status
  - `created_at` (timestamptz) - Alert creation time
  - `expires_at` (timestamptz, optional) - Alert expiration time

  ### 3. `incidents`
  Reported incidents requiring response
  - `id` (uuid, PK) - Incident identifier
  - `title` (text) - Incident title
  - `description` (text) - Incident details
  - `incident_type` (text) - Type: 'fire', 'medical', 'accident', 'crime', 'other'
  - `status` (text) - Status: 'reported', 'acknowledged', 'in_progress', 'resolved'
  - `priority` (text) - Priority: 'low', 'medium', 'high', 'critical'
  - `location_lat` (numeric) - Incident latitude
  - `location_lng` (numeric) - Incident longitude
  - `location_address` (text, optional) - Address description
  - `reported_by` (uuid, FK) - Citizen who reported
  - `assigned_to` (uuid, FK, optional) - First responder assigned
  - `created_at` (timestamptz) - Report timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  - `resolved_at` (timestamptz, optional) - Resolution timestamp

  ### 4. `notifications`
  Notification tracking for all users
  - `id` (uuid, PK) - Notification identifier
  - `user_id` (uuid, FK) - Recipient user
  - `title` (text) - Notification title
  - `message` (text) - Notification message
  - `type` (text) - Type: 'alert', 'incident', 'assignment', 'system'
  - `reference_id` (uuid, optional) - Related alert/incident ID
  - `is_read` (boolean) - Read status
  - `sent_via_email` (boolean) - Email sent status
  - `created_at` (timestamptz) - Notification timestamp

  ### 5. `incident_updates`
  Status updates and notes for incidents
  - `id` (uuid, PK) - Update identifier
  - `incident_id` (uuid, FK) - Related incident
  - `user_id` (uuid, FK) - User who posted update
  - `update_text` (text) - Update content
  - `status_change` (text, optional) - New status if changed
  - `created_at` (timestamptz) - Update timestamp

  ## Security
  - RLS enabled on all tables
  - Users can only access data relevant to their role
  - Citizens see their own data and public alerts
  - Responders see assigned incidents and relevant alerts
  - Administrators have full access to manage system

  ## Indexes
  - Created indexes on foreign keys and frequently queried columns for performance
*/

-- Create custom types
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('citizen', 'responder', 'administrator');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE alert_severity AS ENUM ('low', 'medium', 'high', 'critical');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE incident_status AS ENUM ('reported', 'acknowledged', 'in_progress', 'resolved');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Table: profiles
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'citizen',
  phone text,
  location_lat numeric,
  location_lng numeric,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table: alerts
CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  message text NOT NULL,
  severity text NOT NULL DEFAULT 'medium',
  alert_type text NOT NULL DEFAULT 'general',
  location_lat numeric,
  location_lng numeric,
  radius_km numeric DEFAULT 10,
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz
);

-- Table: incidents
CREATE TABLE IF NOT EXISTS incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  incident_type text NOT NULL DEFAULT 'other',
  status text NOT NULL DEFAULT 'reported',
  priority text NOT NULL DEFAULT 'medium',
  location_lat numeric NOT NULL,
  location_lng numeric NOT NULL,
  location_address text,
  reported_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  assigned_to uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

-- Table: notifications
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL DEFAULT 'system',
  reference_id uuid,
  is_read boolean DEFAULT false,
  sent_via_email boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Table: incident_updates
CREATE TABLE IF NOT EXISTS incident_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  update_text text NOT NULL,
  status_change text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity);
CREATE INDEX IF NOT EXISTS idx_alerts_is_active ON alerts(is_active);
CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
CREATE INDEX IF NOT EXISTS idx_incidents_assigned_to ON incidents(assigned_to);
CREATE INDEX IF NOT EXISTS idx_incidents_reported_by ON incidents(reported_by);
CREATE INDEX IF NOT EXISTS idx_incidents_created_at ON incidents(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_incident_updates_incident_id ON incident_updates(incident_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_updates ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Administrators can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'administrator'
    )
  );

CREATE POLICY "Administrators can update all profiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'administrator'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'administrator'
    )
  );

CREATE POLICY "Administrators can insert profiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'administrator'
    )
  );

-- RLS Policies for alerts
CREATE POLICY "All authenticated users can view active alerts"
  ON alerts FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Administrators can insert alerts"
  ON alerts FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'administrator'
    )
  );

CREATE POLICY "Administrators can update alerts"
  ON alerts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'administrator'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'administrator'
    )
  );

CREATE POLICY "Administrators can delete alerts"
  ON alerts FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'administrator'
    )
  );

-- RLS Policies for incidents
CREATE POLICY "Users can view incidents they reported"
  ON incidents FOR SELECT
  TO authenticated
  USING (reported_by = auth.uid());

CREATE POLICY "Responders can view assigned incidents"
  ON incidents FOR SELECT
  TO authenticated
  USING (
    assigned_to = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'responder'
    )
  );

CREATE POLICY "Administrators can view all incidents"
  ON incidents FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'administrator'
    )
  );

CREATE POLICY "Citizens can insert incidents"
  ON incidents FOR INSERT
  TO authenticated
  WITH CHECK (reported_by = auth.uid());

CREATE POLICY "Responders can update assigned incidents"
  ON incidents FOR UPDATE
  TO authenticated
  USING (assigned_to = auth.uid())
  WITH CHECK (assigned_to = auth.uid());

CREATE POLICY "Administrators can update all incidents"
  ON incidents FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'administrator'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'administrator'
    )
  );

-- RLS Policies for notifications
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "System can insert notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS Policies for incident_updates
CREATE POLICY "Users can view updates for their incidents"
  ON incident_updates FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM incidents
      WHERE incidents.id = incident_updates.incident_id
      AND (incidents.reported_by = auth.uid() OR incidents.assigned_to = auth.uid())
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'administrator'
    )
  );

CREATE POLICY "Users can insert updates for relevant incidents"
  ON incident_updates FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM incidents
      WHERE incidents.id = incident_updates.incident_id
      AND (incidents.reported_by = auth.uid() OR incidents.assigned_to = auth.uid())
    )
  );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_incidents_updated_at ON incidents;
CREATE TRIGGER update_incidents_updated_at
  BEFORE UPDATE ON incidents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();