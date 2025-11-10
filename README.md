# Emergency Communication & Safety Assurance Platform

A dynamic, AI-powered emergency communication platform with Crew AI integration for intelligent alert routing and real-time notifications.

## Features

### Multi-User System
- **Citizens**: Receive alerts, report incidents, track safety status
- **First Responders**: Manage assigned incidents, update status, coordinate responses
- **Administrators**: Broadcast alerts, manage users, monitor system activity

### Core Capabilities
- Role-based authentication and dashboards
- Real-time in-app notifications
- Email notification system via Edge Functions
- Crew AI-powered intelligent alert routing
- Incident reporting and management
- Real-time critical alert banner
- Location-based alert targeting
- Proximity-based responder assignment
- Workload-balanced incident distribution

### Technology Stack
- Frontend: React + TypeScript + Vite
- Styling: Tailwind CSS
- Backend: Supabase (PostgreSQL + Edge Functions)
- Authentication: Supabase Auth
- Real-time: Supabase Realtime
- Icons: Lucide React

## Setup Instructions

### 1. Environment Configuration

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2. Database Setup

The database schema is already created via migrations. It includes:
- `profiles` - User profiles with role-based access
- `alerts` - Emergency alerts with severity levels
- `incidents` - Reported incidents with status tracking
- `notifications` - In-app notification system
- `incident_updates` - Incident status history

### 3. Install Dependencies

```bash
npm install
```

### 4. Development

```bash
npm run dev
```

### 5. Build for Production

```bash
npm run build
```

## User Roles

### Citizen/End User
- View active emergency alerts
- Report new incidents with location
- Track own reported incidents
- Receive safety notifications

### First Responder
- View assigned and unassigned incidents
- Accept incident assignments
- Update incident status
- Add incident notes and updates
- Receive urgent alert notifications

### Administrator
- Broadcast emergency alerts to all users
- Manage user accounts and roles
- View system analytics and metrics
- Monitor all incidents and alerts
- Access comprehensive system overview

## Crew AI Integration

The platform uses an intelligent routing system that:
- Routes alerts based on severity and location
- Assigns incidents to optimal responders based on:
  - Geographic proximity
  - Current workload
  - Availability
- Notifies relevant users automatically
- Prioritizes critical situations

## Key Components

### Authentication
- Email/password authentication via Supabase
- Automatic profile creation on signup
- Role-based dashboard redirection

### Notifications
- Real-time in-app notifications
- Email notifications via Edge Functions
- Unread count badges
- Notification history

### Alert System
- Four severity levels: low, medium, high, critical
- Location-based targeting with radius
- Real-time critical alert banner
- Multiple alert types (weather, security, health, general)

### Incident Management
- Priority levels: low, medium, high, critical
- Status tracking: reported, acknowledged, in_progress, resolved
- Automatic responder assignment via Crew AI
- Status update history
- Location tracking

## Security

- Row Level Security (RLS) enabled on all tables
- Role-based access control
- Secure authentication flow
- Protected API endpoints
- Environment variable protection

## Edge Functions

- `send-alert-email` - Sends alert notifications via email
- `send-incident-email` - Notifies responders of new incidents

## Future Enhancements

- Google Maps integration for visual location display
- SMS notifications
- Push notifications for mobile
- Advanced analytics dashboard
- Historical incident reports
- Multi-language support
