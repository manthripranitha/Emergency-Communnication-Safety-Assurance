import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface IncidentEmailRequest {
  recipients: string[];
  incident: {
    title: string;
    description: string;
    incidentType: string;
    priority: string;
    locationAddress?: string;
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { recipients, incident }: IncidentEmailRequest = await req.json();

    console.log(`Sending incident notification to ${recipients.length} responders`);
    console.log(`Incident: ${incident.title} - Priority: ${incident.priority}`);

    const emailResults = await Promise.allSettled(
      recipients.map(async (email) => {
        console.log(`Email would be sent to: ${email}`);
        console.log(`Subject: New Incident: ${incident.title}`);
        console.log(`Priority: ${incident.priority.toUpperCase()}`);
        console.log(`Type: ${incident.incidentType}`);
        console.log(`Description: ${incident.description}`);
        if (incident.locationAddress) {
          console.log(`Location: ${incident.locationAddress}`);
        }
        
        return { email, status: 'sent' };
      })
    );

    const successCount = emailResults.filter(r => r.status === 'fulfilled').length;

    return new Response(
      JSON.stringify({
        success: true,
        message: `Email notifications logged for ${successCount} responders`,
        results: emailResults,
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error('Error in send-incident-email function:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});