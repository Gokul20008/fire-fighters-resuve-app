import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const SOSButton = () => {
  const { toast } = useToast();
  const [sending, setSending] = useState(false);

  const handleSOS = async () => {
    setSending(true);
    
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Please login",
          description: "You need to be logged in to use SOS",
          variant: "destructive",
        });
        setSending(false);
        return;
      }

      // Get user location with high accuracy
      if (!navigator.geolocation) {
        throw new Error("Geolocation is not supported by your browser");
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude, accuracy, altitude, altitudeAccuracy, heading, speed } = position.coords;

          // Get user profile - REQUIRED for accurate SOS
          const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("name, phone")
            .eq("id", user.id)
            .maybeSingle();

          if (profileError) {
            console.error("Profile fetch error:", profileError);
            toast({
              title: "Profile Error",
              description: "Unable to retrieve your profile. Please try again.",
              variant: "destructive",
            });
            setSending(false);
            return;
          }

          // Validate profile data - name and phone are REQUIRED for accurate SOS
          if (!profile || !profile.name?.trim() || !profile.phone?.trim()) {
            toast({
              title: "Profile Incomplete",
              description: "Please update your name and phone number in your profile before using SOS.",
              variant: "destructive",
            });
            setSending(false);
            return;
          }

          const userName = profile.name;
          const userPhone = profile.phone;

          // Create SOS alert in database
          const { data: alertData, error: alertError } = await supabase
            .from("sos_alerts")
            .insert({
              user_id: user.id,
              latitude,
              longitude,
              status: "open",
            })
            .select()
            .single();

          if (alertError) throw alertError;

          // Send comprehensive notification to admins
          const { error: emailError } = await supabase.functions.invoke("send-sos-email", {
            body: {
              alertId: alertData.id,
              userName: userName,
              userPhone: userPhone,
              userEmail: user.email || "No email provided",
              userId: user.id,
              latitude,
              longitude,
              accuracy: accuracy || null,
              altitude: altitude || null,
              altitudeAccuracy: altitudeAccuracy || null,
              heading: heading || null,
              speed: speed || null,
              timestamp: new Date().toISOString(),
            },
          });

          if (emailError) {
            console.error("Email notification error:", emailError);
            toast({
              title: "Alert Sent (Partial)",
              description: "Emergency alert created but notification may have failed. Location saved.",
              variant: "destructive",
            });
          } else {
            toast({
              title: "🚨 SOS Alert Sent!",
              description: "Emergency services have been notified with your location.",
            });
          }

          setSending(false);
        },
        (error) => {
          console.error("Geolocation error:", error);
          toast({
            title: "Location Error",
            description: "Unable to get your location. Please enable location services and try again.",
            variant: "destructive",
          });
          setSending(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    } catch (error: any) {
      console.error("SOS error:", error);
      toast({
        title: "SOS Failed",
        description: error.message || "An unexpected error occurred",
        variant: "destructive",
      });
      setSending(false);
    }
  };

  return (
    <Button
      onClick={handleSOS}
      disabled={sending}
      className="fixed bottom-6 left-6 h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-destructive hover:bg-destructive/90 shadow-2xl animate-pulse text-white font-bold flex flex-col items-center justify-center gap-1 transition-all duration-300 hover:scale-105"
      size="icon"
    >
      <AlertTriangle className="h-8 w-8 sm:h-10 sm:w-10" />
      <span className="text-xs sm:text-sm">
        {sending ? "..." : "SOS"}
      </span>
    </Button>
  );
};

export default SOSButton;
