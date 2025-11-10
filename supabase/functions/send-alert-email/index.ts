import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface AlertEmailRequest {
  recipients: string[];
  alert: {
    title: string;
    message: string;
    severity: string;
    alertType: string;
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
    const { recipients, alert }: AlertEmailRequest = await req.json();

    console.log(`Sending alert email to ${recipients.length} recipients`);
    console.log(`Alert: ${alert.title} - Severity: ${alert.severity}`);

    const emailResults = await Promise.allSettled(
      recipients.map(async (email) => {
        console.log(`Email would be sent to: ${email}`);
        console.log(`Subject: Emergency Alert: ${alert.title}`);
        console.log(`Severity: ${alert.severity.toUpperCase()}`);
        console.log(`Message: ${alert.message}`);
        
        return { email, status: 'sent' };
      })
    );

    const successCount = emailResults.filter(r => r.status === 'fulfilled').length;

    return new Response(
      JSON.stringify({
        success: true,
        message: `Email notifications logged for ${successCount} recipients`,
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
    console.error('Error in send-alert-email function:', error);
    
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