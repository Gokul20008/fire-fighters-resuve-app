import { useState } from "react";
import { Shield, AlertTriangle, CheckCircle2, Loader2, ExternalLink, Clock, Link as LinkIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

type ScanResult = {
  url: string;
  isMalicious: boolean;
  score?: number;
  verdict?: string;
  message: string;
  scanTime?: string;
  categories?: string[];
  technologies?: string[];
  screenshotUrl?: string;
};

export const URLScanner = () => {
  const [url, setUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [showBlink, setShowBlink] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scanStatus, setScanStatus] = useState("");

  const playAlertSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = "sine";
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  const isValidURL = (urlString: string) => {
    try {
      new URL(urlString);
      return true;
    } catch {
      return false;
    }
  };

  const scanURL = async () => {
    if (!url.trim()) {
      toast({
        title: "Error",
        description: "Please enter a URL to scan",
        variant: "destructive",
      });
      return;
    }

    if (!isValidURL(url)) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL (e.g., https://example.com)",
        variant: "destructive",
      });
      return;
    }

    setIsScanning(true);
    setScanResult(null);
    setShowBlink(false);
    setProgress(0);
    setScanStatus("Submitting URL for analysis...");

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) return prev;
          return prev + 5;
        });
      }, 800);

      setScanStatus("Analyzing URL security...");

      const { data, error } = await supabase.functions.invoke('scan-url', {
        body: { url: url }
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (error) {
        console.error("Scan error:", error);
        throw new Error(error.message || "Failed to scan URL");
      }

      if (data.error) {
        throw new Error(data.details || data.error);
      }

      setScanStatus("Processing results...");

      // Get combined assessment
      const combinedAssessment = data.combinedAssessment || {};
      const aiAnalysis = data.aiAnalysis || {};
      const verdicts = data.verdicts || {};
      
      const overallScore = combinedAssessment.score || 0;
      const isMalicious = combinedAssessment.isMalicious || false;
      const confidence = combinedAssessment.confidence || "low";
      
      // Gather threat categories from all sources
      const categories = [
        ...(verdicts.overall?.categories || []),
        ...(aiAnalysis.categories || [])
      ].filter((v, i, a) => a.indexOf(v) === i); // Remove duplicates
      
      const technologies = data.meta?.processors?.wappa?.data?.map((tech: any) => tech.app) || [];
      const screenshotUrl = data.task?.screenshotURL;
      
      // Build detailed verdict message
      let verdictDetails = [];
      if (data.sources?.urlscan) verdictDetails.push("URLScan.io");
      if (data.sources?.openai) verdictDetails.push("OpenAI AI Analysis");
      const sourcesUsed = verdictDetails.length > 0 ? verdictDetails.join(" + ") : "Analysis";

      const result: ScanResult = {
        url: url,
        isMalicious,
        score: overallScore,
        verdict: aiAnalysis.reasons || categories.join(", ") || "No specific threats detected",
        message: isMalicious 
          ? `⚠️ Warning: This URL may be malicious or unsafe! (${sourcesUsed})`
          : `✓ This URL appears to be safe (${sourcesUsed})`,
        scanTime: new Date().toLocaleString(),
        categories: categories.length > 0 ? categories : undefined,
        technologies: technologies.length > 0 ? technologies.slice(0, 5) : undefined,
        screenshotUrl,
      };

      setScanResult(result);

      if (isMalicious) {
        setShowBlink(true);
        playAlertSound();
        setTimeout(() => setShowBlink(false), 5000);
        
        toast({
          title: "⚠️ Malicious URL Detected!",
          description: "This URL has been flagged as potentially dangerous. Do not visit!",
          variant: "destructive",
        });
      } else {
        toast({
          title: "✓ URL is Safe",
          description: "No threats detected. This URL appears to be safe to visit.",
        });
      }

    } catch (error) {
      console.error("Scan error:", error);
      toast({
        title: "Scan Failed",
        description: error instanceof Error ? error.message : "Unable to scan the URL. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsScanning(false);
      setProgress(0);
      setScanStatus("");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            URL Security Scanner
          </CardTitle>
          <CardDescription>
            Check if a website is safe before visiting. Powered by URLScan.io
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Enter URL to scan (e.g., https://example.com)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !isScanning && scanURL()}
              className="flex-1"
              disabled={isScanning}
              aria-label="URL to scan"
            />
            <Button 
              onClick={scanURL} 
              disabled={isScanning}
              className="min-w-[100px]"
            >
              {isScanning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Scanning...
                </>
              ) : (
                "Scan URL"
              )}
            </Button>
          </div>

          {isScanning && (
            <div className="space-y-3">
              <Alert>
                <Loader2 className="h-4 w-4 animate-spin" />
                <AlertTitle>Scanning in progress...</AlertTitle>
                <AlertDescription>
                  {scanStatus || "Please wait while we analyze the URL for potential threats."}
                </AlertDescription>
              </Alert>
              {progress > 0 && (
                <div className="space-y-2">
                  <Progress value={progress} className="w-full" />
                  <p className="text-xs text-muted-foreground text-center">
                    {progress < 100 ? "This may take 15-20 seconds..." : "Almost done!"}
                  </p>
                </div>
              )}
            </div>
          )}

          {scanResult && (
            <div className="space-y-4">
              <Alert
                variant={scanResult.isMalicious ? "destructive" : "default"}
                className={showBlink ? "blink-red" : ""}
              >
                {scanResult.isMalicious ? (
                  <AlertTriangle className="h-5 w-5" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                )}
                <AlertTitle className="text-lg font-bold">
                  {scanResult.message}
                </AlertTitle>
                <AlertDescription className="mt-3 space-y-3">
                  <div className="flex items-start gap-2">
                    <LinkIcon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 break-all">
                      <strong>Scanned URL:</strong> {scanResult.url}
                    </div>
                  </div>
                  
                  {scanResult.scanTime && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span className="text-sm"><strong>Scan Time:</strong> {scanResult.scanTime}</span>
                    </div>
                  )}

                  {scanResult.score !== undefined && (
                    <div>
                      <strong>Threat Score:</strong> {scanResult.score}/100
                      <Badge 
                        variant={scanResult.isMalicious ? "destructive" : "default"}
                        className="ml-2"
                      >
                        {scanResult.isMalicious ? "High Risk" : "Low Risk"}
                      </Badge>
                    </div>
                  )}

                  {scanResult.categories && scanResult.categories.length > 0 && (
                    <div>
                      <strong>Categories:</strong>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {scanResult.categories.map((cat, idx) => (
                          <Badge key={idx} variant="outline">{cat}</Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {scanResult.technologies && scanResult.technologies.length > 0 && (
                    <div>
                      <strong>Detected Technologies:</strong>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {scanResult.technologies.map((tech, idx) => (
                          <Badge key={idx} variant="secondary">{tech}</Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {scanResult.verdict && (
                    <p className="text-sm"><strong>Analysis:</strong> {scanResult.verdict}</p>
                  )}

                  {scanResult.isMalicious && (
                    <div className="p-3 bg-destructive/10 border border-destructive rounded-md mt-3">
                      <p className="text-sm font-semibold flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        <span><strong>Security Recommendation:</strong> Do not visit this website. It may contain malware, phishing attempts, or other security threats. Report this URL to your IT department if received via email.</span>
                      </p>
                    </div>
                  )}

                  {!scanResult.isMalicious && (
                    <div className="p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-md mt-3">
                      <p className="text-sm flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0 text-green-600" />
                        <span>This URL appears safe to visit. However, always exercise caution with personal information and downloads.</span>
                      </p>
                    </div>
                  )}

                  {scanResult.screenshotUrl && (
                    <a 
                      href={scanResult.screenshotUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" />
                      View Full Scan Report
                    </a>
                  )}
                </AlertDescription>
              </Alert>
            </div>
          )}

          <div className="text-xs text-muted-foreground pt-2 border-t">
            <p>
              <strong>Note:</strong> URL scanning helps identify potentially malicious websites. 
              Always exercise caution when visiting unfamiliar links.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
