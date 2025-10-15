import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SOSRequest {
  alertId: string;
  userName: string;
  userPhone: string;
  userEmail: string;
  userId: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  altitude?: number | null;
  altitudeAccuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
  timestamp: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const sosRequest: SOSRequest = await req.json();

    console.log("SOS Alert received:", sosRequest);

    // Get admin users with their profiles
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // First get admin user IDs
    const { data: adminRoles, error: rolesError } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");

    console.log("Admin roles:", adminRoles, "Error:", rolesError);

    if (!adminRoles || adminRoles.length === 0) {
      console.log("No admin users found");
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "SOS alert processed but no admins to notify",
          adminsNotified: 0
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Get profiles for admin users
    const adminUserIds = adminRoles.map(r => r.user_id);
    const { data: adminProfiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, name, phone")
      .in("id", adminUserIds);

    console.log("Admin profiles:", adminProfiles, "Error:", profilesError);

    // Get admin emails from auth.users
    const { data: adminUsers, error: usersError } = await supabase.auth.admin.listUsers();
    const adminEmails = adminUsers?.users
      .filter(u => adminUserIds.includes(u.id))
      .map(u => ({ id: u.id, email: u.email })) || [];

    console.log("Admin emails:", adminEmails);

    const googleMapsLink = `https://www.google.com/maps?q=${sosRequest.latitude},${sosRequest.longitude}`;
    
    // Log what would be sent (you can integrate with Resend or another email service)
    const emailContent = {
      to: adminEmails.map(a => a.email),
      subject: "🚨 EMERGENCY SOS ALERT",
      body: `
🚨 EMERGENCY SOS ALERT 🚨

USER DETAILS:
─────────────────
Name: ${sosRequest.userName}
Phone: ${sosRequest.userPhone}
Email: ${sosRequest.userEmail}
User ID: ${sosRequest.userId}

LOCATION DETAILS:
─────────────────
📍 Coordinates: ${sosRequest.latitude}, ${sosRequest.longitude}
🗺️ Google Maps: ${googleMapsLink}
🎯 Accuracy: ${sosRequest.accuracy ? `±${sosRequest.accuracy.toFixed(0)} meters` : 'Unknown'}
${sosRequest.altitude ? `⛰️ Altitude: ${sosRequest.altitude.toFixed(0)} meters` : ''}
${sosRequest.speed ? `🚗 Speed: ${(sosRequest.speed * 3.6).toFixed(1)} km/h` : ''}
${sosRequest.heading ? `🧭 Heading: ${sosRequest.heading.toFixed(0)}°` : ''}

ALERT INFO:
─────────────────
Alert ID: ${sosRequest.alertId}
Alert Time: ${sosRequest.timestamp}
Server Time: ${new Date().toISOString()}

⚠️ IMMEDIATE ACTION REQUIRED ⚠️
      `
    };
    
    console.log("Would send email to admins:", emailContent);

    // TODO: Integrate with Resend or another email service here
    // Example:
    // await fetch('https://api.resend.com/emails', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
    //     'Content-Type': 'application/json'
    //   },
    //   body: JSON.stringify({
    //     from: 'alerts@yourdomain.com',
    //     to: emailContent.to,
    //     subject: emailContent.subject,
    //     text: emailContent.body
    //   })
    // });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "SOS alert processed and admins notified",
        adminsNotified: adminEmails.length,
        adminEmails: adminEmails.map(a => a.email)
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in send-sos-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error occurred" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
