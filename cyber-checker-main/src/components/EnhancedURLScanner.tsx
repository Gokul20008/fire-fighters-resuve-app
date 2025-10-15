import { useState, useRef, useEffect } from "react";
import { Shield, AlertTriangle, CheckCircle2, Loader2, Phone, Link as LinkIcon, Volume2, VolumeX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

type ScanResult = {
  type: 'url' | 'phone';
  url?: string;
  phone?: string;
  isMalicious: boolean;
  score?: number;
  message: string;
  categories?: string[];
};

export const EnhancedURLScanner = () => {
  const [urlInput, setUrlInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const alarmTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      stopAlarm();
    };
  }, []);

  const playAlarm = () => {
    if (isPlaying) return;

    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContextRef.current.createOscillator();
    const gainNode = audioContextRef.current.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContextRef.current.destination);

    oscillator.frequency.value = 800;
    oscillator.type = "sine";
    oscillator.start();

    // Create pulsating effect
    const pulse = () => {
      if (!isPlaying) return;
      gainNode.gain.setValueAtTime(0.3, audioContextRef.current!.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current!.currentTime + 0.5);
      setTimeout(pulse, 1000);
    };
    pulse();

    oscillatorRef.current = oscillator;
    setIsPlaying(true);

    // Auto-stop after 5 minutes
    alarmTimeoutRef.current = setTimeout(() => {
      stopAlarm();
    }, 5 * 60 * 1000);
  };

  const stopAlarm = () => {
    if (oscillatorRef.current) {
      oscillatorRef.current.stop();
      oscillatorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (alarmTimeoutRef.current) {
      clearTimeout(alarmTimeoutRef.current);
      alarmTimeoutRef.current = null;
    }
    setIsPlaying(false);
  };

  const scanItem = async (type: 'url' | 'phone', value: string) => {
    if (!value.trim()) {
      toast({
        title: "Error",
        description: `Please enter a ${type} to scan`,
        variant: "destructive",
      });
      return;
    }

    setIsScanning(true);
    setScanResult(null);
    setProgress(0);
    stopAlarm();

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev >= 90 ? prev : prev + 5));
      }, 800);

      const { data, error } = await supabase.functions.invoke('scan-url', {
        body: { type, [type]: value }
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (error) throw error;

      const aiAnalysis = data.aiAnalysis || {};
      const combinedAssessment = data.combinedAssessment || {};
      
      const isMalicious = combinedAssessment.isMalicious || aiAnalysis.isMalicious || false;
      const score = combinedAssessment.score || aiAnalysis.score || 0;

      const result: ScanResult = {
        type,
        [type]: value,
        isMalicious,
        score,
        message: aiAnalysis.reasons || "Analysis completed",
        categories: aiAnalysis.categories || [],
      };

      setScanResult(result);

      // Save scan to database if user is logged in
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("scanned_items").insert({
          user_id: user.id,
          item_type: type,
          item_value: value,
          is_malicious: isMalicious,
          score: score,
          scan_result: data,
        });
      }

      // Play alarm if malicious
      if (isMalicious) {
        playAlarm();
        toast({
          title: "⚠️ THREAT DETECTED!",
          description: `This ${type} appears to be malicious. Alarm activated.`,
          variant: "destructive",
        });
      } else {
        toast({
          title: "✓ Scan Complete",
          description: `This ${type} appears to be safe.`,
        });
      }

    } catch (error: any) {
      console.error("Scan error:", error);
      toast({
        title: "Scan Failed",
        description: error.message || "Unable to complete scan",
        variant: "destructive",
      });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-primary" />
          Scam Detector
        </CardTitle>
        <CardDescription>
          Scan URLs and phone numbers for scams and phishing attempts
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Tabs defaultValue="url">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="url">
              <LinkIcon className="mr-2 h-4 w-4" />
              URL Scanner
            </TabsTrigger>
            <TabsTrigger value="phone">
              <Phone className="mr-2 h-4 w-4" />
              Phone Scanner
            </TabsTrigger>
          </TabsList>

          <TabsContent value="url" className="space-y-4">
            <div className="flex gap-2">
              <Input
                type="url"
                placeholder="https://example.com"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                disabled={isScanning}
              />
              <Button 
                onClick={() => scanItem('url', urlInput)} 
                disabled={isScanning}
              >
                {isScanning ? <Loader2 className="h-4 w-4 animate-spin" /> : "Scan"}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="phone" className="space-y-4">
            <div className="flex gap-2">
              <Input
                type="tel"
                placeholder="+1234567890"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                disabled={isScanning}
              />
              <Button 
                onClick={() => scanItem('phone', phoneInput)} 
                disabled={isScanning}
              >
                {isScanning ? <Loader2 className="h-4 w-4 animate-spin" /> : "Scan"}
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {isScanning && (
          <div className="space-y-2">
            <Progress value={progress} className="w-full" />
            <p className="text-sm text-muted-foreground text-center">
              Analyzing... {progress}%
            </p>
          </div>
        )}

        {scanResult && (
          <Alert variant={scanResult.isMalicious ? "destructive" : "default"}>
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-2">
                {scanResult.isMalicious ? (
                  <AlertTriangle className="h-5 w-5 mt-0.5" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 mt-0.5" />
                )}
                <div className="space-y-2 flex-1">
                  <AlertTitle className="text-lg">
                    {scanResult.isMalicious ? "⚠️ Threat Detected!" : "✓ Safe"}
                  </AlertTitle>
                  <AlertDescription>
                    <p className="mb-2">{scanResult.message}</p>
                    {scanResult.score !== undefined && (
                      <Badge variant={scanResult.isMalicious ? "destructive" : "outline"}>
                        Threat Score: {scanResult.score}/100
                      </Badge>
                    )}
                    {scanResult.categories && scanResult.categories.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {scanResult.categories.map((cat, idx) => (
                          <Badge key={idx} variant="secondary">{cat}</Badge>
                        ))}
                      </div>
                    )}
                  </AlertDescription>
                </div>
              </div>
            </div>
          </Alert>
        )}

        {isPlaying && (
          <div className="flex items-center justify-between p-4 bg-destructive/10 rounded-lg border border-destructive">
            <div className="flex items-center gap-2">
              <Volume2 className="h-5 w-5 text-destructive animate-pulse" />
              <span className="text-sm font-medium">Alarm Active</span>
            </div>
            <Button 
              onClick={stopAlarm} 
              variant="outline" 
              size="sm"
              className="gap-2"
            >
              <VolumeX className="h-4 w-4" />
              Stop Sound
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
