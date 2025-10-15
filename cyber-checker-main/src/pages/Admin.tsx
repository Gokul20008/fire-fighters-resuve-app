import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Shield, AlertTriangle, Users, Database, LogOut, ExternalLink, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SOSAlert {
  id: string;
  user_id: string;
  latitude: number;
  longitude: number;
  status: string;
  created_at: string;
  profiles: {
    name: string;
    phone: string;
  };
}

interface ScannedItem {
  id: string;
  item_type: string;
  item_value: string;
  is_malicious: boolean;
  score: number;
  created_at: string;
}

interface Profile {
  id: string;
  name: string;
  phone: string;
  created_at: string;
}

interface UserWithEmail {
  id: string;
  name: string;
  phone: string;
  email: string;
  created_at: string;
}

const Admin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sosAlerts, setSosAlerts] = useState<SOSAlert[]>([]);
  const [scannedItems, setScannedItems] = useState<ScannedItem[]>([]);
  const [users, setUsers] = useState<UserWithEmail[]>([]);

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const checkAdminStatus = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate("/auth");
        return;
      }

      const { data: roleData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();

      if (!roleData) {
        toast({
          title: "Access Denied",
          description: "You don't have admin privileges",
          variant: "destructive",
        });
        navigate("/");
        return;
      }

      setIsAdmin(true);
      loadAdminData();
    } catch (error) {
      console.error("Error checking admin status:", error);
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const loadAdminData = async () => {
    // Load SOS alerts with profile data
    const { data: alerts } = await supabase
      .from("sos_alerts")
      .select(`
        id,
        user_id,
        latitude,
        longitude,
        status,
        created_at
      `)
      .order("created_at", { ascending: false });

    if (alerts) {
      // Get profiles for each alert, handling missing profiles gracefully
      const alertsWithProfiles = await Promise.all(
        alerts.map(async (alert) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("name, phone")
            .eq("id", alert.user_id)
            .maybeSingle();

          return {
            ...alert,
            profiles: profile || { 
              name: "User profile not found", 
              phone: "Not available" 
            },
          };
        })
      );
      setSosAlerts(alertsWithProfiles as SOSAlert[]);
    }

    // Load scanned items
    const { data: scans } = await supabase
      .from("scanned_items")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (scans) setScannedItems(scans);

    // Load users with email from profiles table
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, name, phone, email, created_at")
      .order("created_at", { ascending: false });

    if (profilesError) {
      console.error("Error loading profiles:", profilesError);
    }

    if (profiles) {
      setUsers(profiles);
    }

    // Subscribe to real-time SOS alerts
    const channel = supabase
      .channel("sos_alerts_admin")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "sos_alerts",
        },
        (payload) => {
          toast({
            title: "🚨 NEW SOS ALERT!",
            description: "A user has triggered an emergency alert",
            variant: "destructive",
          });
          loadAdminData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const updateAlertStatus = async (alertId: string, status: string) => {
    const { error } = await supabase
      .from("sos_alerts")
      .update({ status })
      .eq("id", alertId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update alert status",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Updated",
        description: `Alert marked as ${status}`,
      });
      loadAdminData();
    }
  };

  const exportData = () => {
    const dataToExport = {
      sosAlerts: sosAlerts.map(alert => ({
        id: alert.id,
        userName: alert.profiles.name,
        userPhone: alert.profiles.phone,
        latitude: alert.latitude,
        longitude: alert.longitude,
        status: alert.status,
        createdAt: alert.created_at
      })),
      scannedItems: scannedItems.map(item => ({
        id: item.id,
        type: item.item_type,
        value: item.item_value,
        malicious: item.is_malicious,
        score: item.score,
        createdAt: item.created_at
      })),
      users: users.map(user => ({
        id: user.id,
        name: user.name,
        phone: user.phone,
        joinedAt: user.created_at
      }))
    };

    const dataStr = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `admin-data-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Success",
      description: "Data exported successfully",
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-background p-3 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Header - Mobile Optimized */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
            <h1 className="text-2xl sm:text-3xl font-bold">Admin Panel</h1>
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <Button onClick={exportData} variant="outline" size="sm" className="text-xs sm:text-sm flex-1 sm:flex-initial">
              <Download className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Export Data</span>
              <span className="sm:hidden">Export</span>
            </Button>
            <Button onClick={handleLogout} variant="outline" size="sm" className="text-xs sm:text-sm flex-1 sm:flex-initial">
              <LogOut className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
              Logout
            </Button>
          </div>
        </div>

        {/* Tabs - Mobile Optimized */}
        <Tabs defaultValue="alerts" className="space-y-4 sm:space-y-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
            <TabsTrigger value="alerts" className="gap-1 sm:gap-2 text-xs sm:text-sm py-2 sm:py-2.5">
              <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">SOS Alerts</span>
              <span className="xs:hidden">SOS</span>
            </TabsTrigger>
            <TabsTrigger value="scans" className="gap-1 sm:gap-2 text-xs sm:text-sm py-2 sm:py-2.5">
              <Database className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Scanned Items</span>
              <span className="xs:hidden">Scans</span>
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-1 sm:gap-2 text-xs sm:text-sm py-2 sm:py-2.5">
              <Users className="h-3 w-3 sm:h-4 sm:w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="cybercrime" className="gap-1 sm:gap-2 text-xs sm:text-sm py-2 sm:py-2.5">
              <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Cybercrime</span>
              <span className="xs:hidden">Crime</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="alerts" className="space-y-4">
            <h2 className="text-2xl font-bold">Emergency SOS Alerts</h2>
            {sosAlerts.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">No SOS alerts yet</p>
                </CardContent>
              </Card>
            ) : (
              sosAlerts.map((alert) => (
                <Card key={alert.id} className="border-destructive">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <CardTitle className="text-lg">
                          {alert.profiles.name}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          Phone: {alert.profiles.phone}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          User ID: {alert.user_id}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Time: {new Date(alert.created_at).toLocaleString()}
                        </p>
                      </div>
                      <Badge variant={alert.status === "open" ? "destructive" : "secondary"}>
                        {alert.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <a
                        href={`https://www.google.com/maps?q=${alert.latitude},${alert.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline flex items-center gap-2"
                      >
                        📍 View Location on Map
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                    <div className="flex gap-2">
                      {alert.status === "open" && (
                        <Button
                          onClick={() => updateAlertStatus(alert.id, "in_progress")}
                          variant="outline"
                        >
                          Mark In Progress
                        </Button>
                      )}
                      {alert.status !== "resolved" && (
                        <Button
                          onClick={() => updateAlertStatus(alert.id, "resolved")}
                          variant="outline"
                        >
                          Mark Resolved
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="scans" className="space-y-4">
            <h2 className="text-2xl font-bold">Recent Scans</h2>
            <div className="grid gap-4">
              {scannedItems.map((item) => (
                <Card key={item.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <Badge variant={item.item_type === "url" ? "default" : "secondary"}>
                          {item.item_type}
                        </Badge>
                        <p className="font-mono text-sm break-all">{item.item_value}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(item.created_at).toLocaleString()}
                        </p>
                      </div>
                      <Badge variant={item.is_malicious ? "destructive" : "outline"}>
                        Score: {item.score}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <h2 className="text-2xl font-bold">Registered Users ({users.length})</h2>
            {users.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">No registered users yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {users.map((user) => (
                  <Card key={user.id}>
                    <CardContent className="pt-6">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between">
                          <p className="font-semibold text-lg">{user.name}</p>
                          <Badge variant="outline">Active</Badge>
                        </div>
                        <div className="space-y-1 text-sm">
                          <p className="text-muted-foreground">
                            <span className="font-medium">Email:</span> {user.email}
                          </p>
                          <p className="text-muted-foreground">
                            <span className="font-medium">Phone:</span> {user.phone}
                          </p>
                          <p className="text-muted-foreground">
                            <span className="font-medium">User ID:</span> {user.id}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Joined: {new Date(user.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="cybercrime" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>National Cybercrime Reporting Portal</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Click the button below to visit the official National Cybercrime Reporting Portal.
                </p>
                <Button 
                  onClick={() => window.open("https://cybercrime.gov.in/", "_blank")}
                  className="w-full"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open Cybercrime Portal
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;
