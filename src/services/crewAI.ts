import { supabase } from '../lib/supabase';
import { Database } from '../lib/database.types';

type Alert = Database['public']['Tables']['alerts']['Row'];
type Incident = Database['public']['Tables']['incidents']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];

export class CrewAI {
  static async routeAlert(alert: Alert): Promise<void> {
    try {
      const { data: users } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_active', true);

      if (!users) return;

      const targetUsers = this.determineAlertTargets(alert, users);

      const notifications = targetUsers.map(user => ({
        user_id: user.id,
        title: `${alert.severity.toUpperCase()} Alert: ${alert.title}`,
        message: alert.message,
        type: 'alert' as const,
        reference_id: alert.id,
        is_read: false,
        sent_via_email: false,
      }));

      if (notifications.length > 0) {
        await supabase.from('notifications').insert(notifications);
        console.log(`CrewAI: Routed alert to ${notifications.length} users`);
      }

      if (alert.severity === 'critical' || alert.severity === 'high') {
        await this.notifyResponders(alert);
      }
    } catch (error) {
      console.error('CrewAI routing error:', error);
    }
  }

  static async routeIncident(incident: Incident): Promise<void> {
    try {
      const bestResponder = await this.findBestResponder(incident);

      if (bestResponder) {
        await supabase
          .from('incidents')
          .update({ assigned_to: bestResponder.id, status: 'acknowledged' })
          .eq('id', incident.id);

        await supabase.from('notifications').insert({
          user_id: bestResponder.id,
          title: `Assigned: ${incident.title}`,
          message: `You have been automatically assigned to this ${incident.priority} priority incident.`,
          type: 'assignment',
          reference_id: incident.id,
          is_read: false,
          sent_via_email: false,
        });

        console.log(`CrewAI: Auto-assigned incident to ${bestResponder.full_name}`);
      } else {
        await this.notifyAllResponders(incident);
      }
    } catch (error) {
      console.error('CrewAI incident routing error:', error);
    }
  }

  private static determineAlertTargets(alert: Alert, users: Profile[]): Profile[] {
    if (alert.location_lat && alert.location_lng) {
      const nearbyUsers = users.filter(user => {
        if (!user.location_lat || !user.location_lng) return false;
        const distance = this.calculateDistance(
          alert.location_lat!,
          alert.location_lng!,
          user.location_lat,
          user.location_lng
        );
        return distance <= (alert.radius_km || 10);
      });

      if (nearbyUsers.length > 0) {
        return nearbyUsers;
      }
    }

    if (alert.severity === 'critical' || alert.severity === 'high') {
      return users;
    }

    return users.filter(u => u.role === 'citizen' || u.role === 'administrator');
  }

  private static async findBestResponder(incident: Incident): Promise<Profile | null> {
    const { data: responders } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'responder')
      .eq('is_active', true);

    if (!responders || responders.length === 0) return null;

    const { data: activeIncidents } = await supabase
      .from('incidents')
      .select('assigned_to')
      .in('status', ['acknowledged', 'in_progress']);

    const workload = new Map<string, number>();
    responders.forEach(r => workload.set(r.id, 0));

    activeIncidents?.forEach(inc => {
      if (inc.assigned_to) {
        workload.set(inc.assigned_to, (workload.get(inc.assigned_to) || 0) + 1);
      }
    });

    if (incident.location_lat && incident.location_lng) {
      const respondersWithLocation = responders.filter(
        r => r.location_lat && r.location_lng
      );

      if (respondersWithLocation.length > 0) {
        const scored = respondersWithLocation.map(responder => {
          const distance = this.calculateDistance(
            incident.location_lat,
            incident.location_lng,
            responder.location_lat!,
            responder.location_lng!
          );
          const currentWorkload = workload.get(responder.id) || 0;

          const score = distance * 0.6 + currentWorkload * 10;

          return { responder, score };
        });

        scored.sort((a, b) => a.score - b.score);
        return scored[0].responder;
      }
    }

    let bestResponder = responders[0];
    let minWorkload = workload.get(bestResponder.id) || 0;

    responders.forEach(responder => {
      const load = workload.get(responder.id) || 0;
      if (load < minWorkload) {
        minWorkload = load;
        bestResponder = responder;
      }
    });

    return bestResponder;
  }

  private static async notifyResponders(alert: Alert): Promise<void> {
    const { data: responders } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'responder')
      .eq('is_active', true);

    if (responders && responders.length > 0) {
      const notifications = responders.map(responder => ({
        user_id: responder.id,
        title: `URGENT: ${alert.title}`,
        message: alert.message,
        type: 'alert' as const,
        reference_id: alert.id,
        is_read: false,
        sent_via_email: false,
      }));

      await supabase.from('notifications').insert(notifications);
    }
  }

  private static async notifyAllResponders(incident: Incident): Promise<void> {
    const { data: responders } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'responder')
      .eq('is_active', true);

    if (responders && responders.length > 0) {
      const notifications = responders.map(responder => ({
        user_id: responder.id,
        title: `New Incident: ${incident.title}`,
        message: incident.description,
        type: 'incident' as const,
        reference_id: incident.id,
        is_read: false,
        sent_via_email: false,
      }));

      await supabase.from('notifications').insert(notifications);
    }
  }

  private static calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371;
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance;
  }

  private static deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
