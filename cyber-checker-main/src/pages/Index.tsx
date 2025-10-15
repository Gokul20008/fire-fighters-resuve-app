import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EnhancedURLScanner } from "@/components/EnhancedURLScanner";
import SOSButton from "@/components/SOSButton";
import { EmergencyCard } from "@/components/EmergencyCard";
import { CyberCellCard } from "@/components/CyberCellCard";
import { emergencyNumbers, cyberCellOfficers } from "@/data/emergencyData";
import { supabase } from "@/integrations/supabase/client";
import { Shield, LogOut, Settings, Search, AlertCircle, ScanLine, KeyRound } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredEmergencies = useMemo(() => {
    if (!searchQuery.trim()) return emergencyNumbers;
    
    const query = searchQuery.toLowerCase().trim();
    return emergencyNumbers.filter(
      (item) =>
        item.Service.toLowerCase().includes(query) ||
        item.Phone.replace(/\s/g, '').includes(query.replace(/\s/g, '')) ||
        item.Category.toLowerCase().includes(query) ||
        item.Service.toLowerCase().split(' ').some(word => word.startsWith(query))
    );
  }, [searchQuery]);

  const filteredOfficers = useMemo(() => {
    if (!searchQuery.trim()) return cyberCellOfficers;
    
    const query = searchQuery.toLowerCase().trim();
    return cyberCellOfficers.filter(
      (officer) =>
        officer.State.toLowerCase().includes(query) ||
        officer.OfficerName.toLowerCase().includes(query) ||
        officer.Email.toLowerCase().includes(query) ||
        officer.ADGContact.replace(/\s/g, '').includes(query.replace(/\s/g, '')) ||
        officer.State.toLowerCase().split(' ').some(word => word.startsWith(query)) ||
        officer.OfficerName.toLowerCase().split(' ').some(word => word.startsWith(query))
    );
  }, [searchQuery]);

  useEffect(() => {
    checkAuth();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        checkAdminStatus(session.user.id);
      } else {
        setIsAdmin(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    if (user) {
      checkAdminStatus(user.id);
    }
  };

  const checkAdminStatus = async (userId: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();
    
    setIsAdmin(!!data);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 space-y-4 sm:space-y-8 animate-fade-in max-w-7xl">
        {/* Header - Mobile Optimized */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <Shield className="h-8 w-8 sm:h-10 sm:w-10 text-primary animate-scale-in flex-shrink-0" />
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                Cyber Check
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Emergency Services & Cybercrime Protection
              </p>
            </div>
          </div>
          {/* Auth Buttons - Mobile Optimized */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {user ? (
              <>
                {isAdmin && (
                  <Button onClick={() => navigate("/admin")} variant="outline" size="sm" className="text-xs sm:text-sm">
                    <Settings className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Admin</span>
                    <span className="sm:hidden">Admin</span>
                  </Button>
                )}
                <Button onClick={() => navigate("/profile")} variant="outline" size="sm" className="text-xs sm:text-sm">
                  <Shield className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Profile</span>
                  <span className="sm:hidden">Profile</span>
                </Button>
                <Button onClick={() => navigate("/change-password")} variant="outline" size="sm" className="text-xs sm:text-sm">
                  <KeyRound className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden md:inline">Password</span>
                  <span className="md:hidden">Pass</span>
                </Button>
                <Button onClick={handleLogout} variant="outline" size="sm" className="text-xs sm:text-sm">
                  <LogOut className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Logout</span>
                  <span className="sm:hidden">Out</span>
                </Button>
              </>
            ) : (
              <Button onClick={() => navigate("/auth")} variant="default" size="sm" className="text-xs sm:text-sm w-full sm:w-auto">
                Login / Sign Up
              </Button>
            )}
          </div>
        </div>

        {/* Search Bar - Mobile Optimized */}
        <div className="relative animate-fade-in">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search services, numbers, states..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 sm:pl-10 h-10 sm:h-12 text-sm sm:text-base shadow-sm"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-2 top-1/2 -translate-y-1/2"
              onClick={() => setSearchQuery("")}
            >
              Clear
            </Button>
          )}
        </div>

        {/* Tabs - Mobile Optimized */}
        <Tabs defaultValue="scanner" className="w-full">
          <TabsList className="grid w-full max-w-full sm:max-w-2xl mx-auto grid-cols-3 h-auto">
            <TabsTrigger value="scanner" className="gap-1 sm:gap-2 text-xs sm:text-sm py-2 sm:py-2.5 px-2 sm:px-4">
              <ScanLine className="h-3 w-3 sm:h-4 sm:w-4" />
              <span>Scanner</span>
            </TabsTrigger>
            <TabsTrigger value="emergency" className="gap-1 sm:gap-2 text-xs sm:text-sm py-2 sm:py-2.5 px-2 sm:px-4">
              <AlertCircle className="h-3 w-3 sm:h-4 sm:w-4" />
              <span>Emergency</span>
            </TabsTrigger>
            <TabsTrigger value="cyber" className="gap-1 sm:gap-2 text-xs sm:text-sm py-2 sm:py-2.5 px-2 sm:px-4">
              <Shield className="h-3 w-3 sm:h-4 sm:w-4" />
              <span>Cyber Cell</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scanner" className="space-y-4 mt-4 sm:mt-6">
            <EnhancedURLScanner />
          </TabsContent>

          <TabsContent value="emergency" className="space-y-4 mt-4 sm:mt-6">
            {filteredEmergencies.length > 0 ? (
              <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEmergencies.map((emergency, index) => (
                  <EmergencyCard key={index} emergency={emergency} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 sm:py-12">
                <AlertCircle className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground mb-3 sm:mb-4" />
                <p className="text-sm sm:text-base text-muted-foreground">
                  No emergency numbers found matching your search.
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="cyber" className="space-y-4 mt-4 sm:mt-6">
            {filteredOfficers.length > 0 ? (
              <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {filteredOfficers.map((officer, index) => (
                  <CyberCellCard key={index} officer={officer} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 sm:py-12">
                <AlertCircle className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground mb-3 sm:mb-4" />
                <p className="text-sm sm:text-base text-muted-foreground">
                  No cyber cell officers found matching your search.
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {user && <SOSButton />}

        {/* Footer - Mobile Optimized */}
        <footer className="text-center text-xs sm:text-sm text-muted-foreground border-t pt-4 sm:pt-6 mt-8 sm:mt-12 space-y-2 sm:space-y-3 px-2">
          <p className="font-semibold mb-1 sm:mb-2">Important Information</p>
          <p className="text-xs sm:text-sm leading-relaxed">
            This portal is for informational purposes only. Always verify information through official channels.
            For immediate emergencies, dial 112 or contact your local police station.
          </p>
          <div className="space-y-1">
            <p className="font-medium text-xs sm:text-sm">Report Cybercrime:</p>
            <a 
              href="https://cybercrime.gov.in/" 
              className="text-primary hover:underline font-medium text-sm sm:text-base break-all" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              https://cybercrime.gov.in/
            </a>
          </div>
          <p className="text-xs mt-4 opacity-70">Made by Gokul G</p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
