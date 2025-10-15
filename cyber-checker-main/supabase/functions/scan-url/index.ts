import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const URLSCAN_API_KEY = Deno.env.get("URLSCAN_API_KEY");
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ScanRequest {
  url?: string;
  phone?: string;
  type: 'url' | 'phone';
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const { url, phone, type }: ScanRequest = await req.json();

    const itemValue = type === 'url' ? url : phone;
    
    if (!itemValue || typeof itemValue !== "string") {
      return new Response(
        JSON.stringify({ error: `Invalid ${type} provided` }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    console.log(`Scanning ${type}: ${itemValue}`);

    // Run both scans in parallel for faster results
    const [urlscanResult, openaiResult] = await Promise.allSettled([
      // URLScan.io scan
      (async () => {
        if (!URLSCAN_API_KEY) return null;
        
        try {
          const submitResponse = await fetch("https://urlscan.io/api/v1/scan/", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "API-Key": URLSCAN_API_KEY,
            },
            body: JSON.stringify({
              url: url,
              visibility: "public",
            }),
          });

          if (!submitResponse.ok) {
            console.error("URLScan submit failed:", submitResponse.status);
            return null;
          }

          const submitData = await submitResponse.json();
          const resultUUID = submitData.uuid;
          console.log(`URLScan submitted with UUID: ${resultUUID}`);

          await new Promise(resolve => setTimeout(resolve, 15000));

          const resultResponse = await fetch(`https://urlscan.io/api/v1/result/${resultUUID}/`);
          
          if (!resultResponse.ok) {
            console.error("URLScan result failed:", resultResponse.status);
            return null;
          }

          return await resultResponse.json();
        } catch (error) {
          console.error("URLScan error:", error);
          return null;
        }
      })(),

      // Lovable AI analysis with enhanced scam detection
      (async () => {
        try {
          const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${LOVABLE_API_KEY}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'google/gemini-2.5-flash',
              messages: [
                {
                  role: 'system',
                  content: `You are an expert cybersecurity analyst specializing in detecting scam URLs, phishing attacks, and malicious websites. 

CRITICAL INDICATORS TO CHECK:
1. Domain Analysis:
   - Suspicious TLDs (.tk, .ml, .ga, .cf, .gq, unusual country codes)
   - Misspelled brand names (g00gle, micros0ft, paypa1)
   - Excessive subdomains or hyphens
   - Random character combinations
   - IP addresses instead of domains
   - Shortened URLs (bit.ly, tinyurl) - highly suspicious

2. URL Pattern Red Flags:
   - Login/account/verify/secure in subdomain
   - Unusual ports (:8080, :3000, etc.)
   - Multiple @ symbols
   - Unicode/punycode attacks (xn--)
   - Extremely long URLs (>100 chars)

3. Content Red Flags:
   - Urgency keywords (urgent, immediate, suspend, verify, limited)
   - Financial terms (refund, prize, winner, tax, payment)
   - Security alerts (account locked, suspicious activity)
   - Free offers (free money, gift cards)

4. Technical Red Flags:
   - Non-HTTPS for login/payment
   - Cloudflare tunnel URLs
   - ngrok/localtunnel/similar services
   - Recently registered domains
   - No WHOIS information

BE STRICT: Even one red flag should increase the threat score significantly. Multiple red flags = definitely malicious.`
                },
                {
                  role: 'user',
                  content: type === 'url' 
                    ? `Analyze this URL in extreme detail: ${itemValue}. Perform a comprehensive threat assessment including domain structure, TLD, phishing indicators, scam patterns, and technical security issues. Calculate a threat score (0-100). Return ONLY a JSON object with: score, isMalicious, reasons, categories. Be very thorough.`
                    : `Analyze this phone number for scam indicators: ${itemValue}. Check for scam patterns, international scam hotspots, spoofed numbers, phishing campaigns, and robocall patterns. Return ONLY a JSON object with: score, isMalicious, reasons, categories.`
                }
              ],
              tools: [
                {
                  type: "function",
                  function: {
                    name: "analyze_url_threat",
                    description: "Analyze URL for security threats and scam indicators",
                    parameters: {
                      type: "object",
                      properties: {
                        score: {
                          type: "number",
                          description: "Threat score from 0-100"
                        },
                        isMalicious: {
                          type: "boolean",
                          description: "Whether the URL is malicious or a scam"
                        },
                        reasons: {
                          type: "string",
                          description: "Detailed explanation of the threat assessment"
                        },
                        categories: {
                          type: "array",
                          items: { type: "string" },
                          description: "Categories of threats detected"
                        }
                      },
                      required: ["score", "isMalicious", "reasons", "categories"]
                    }
                  }
                }
              ],
              tool_choice: { type: "function", function: { name: "analyze_url_threat" } }
            }),
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error("Lovable AI API error:", response.status, errorText);
            return null;
          }

          const data = await response.json();
          
          // Extract from tool call
          if (data.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments) {
            const args = JSON.parse(data.choices[0].message.tool_calls[0].function.arguments);
            return args;
          }
          
          // Fallback: try to parse from content
          const aiContent = data.choices?.[0]?.message?.content;
          if (aiContent) {
            const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              return JSON.parse(jsonMatch[0]);
            }
          }
          
          return null;
        } catch (error) {
          console.error("Lovable AI analysis error:", error);
          return null;
        }
      })(),
    ]);

    // Combine results
    const urlscanData = urlscanResult.status === 'fulfilled' ? urlscanResult.value : null;
    const aiData = openaiResult.status === 'fulfilled' ? openaiResult.value : null;

    console.log("URLScan result:", urlscanData ? "available" : "unavailable");
    console.log("Lovable AI result:", aiData ? "available" : "unavailable");
    if (aiData) {
      console.log("AI Analysis:", JSON.stringify(aiData));
    }

    // Build combined response
    const combinedResult: any = {
      [type]: itemValue,
      type,
      sources: {
        urlscan: type === 'url' && urlscanData ? true : false,
        ai: aiData ? true : false,
      }
    };

    // Add URLScan data if available
    if (urlscanData) {
      combinedResult.verdicts = urlscanData.verdicts;
      combinedResult.meta = urlscanData.meta;
      combinedResult.task = urlscanData.task;
    }

    // Add AI analysis (primary source)
    if (aiData) {
      combinedResult.aiAnalysis = {
        score: aiData.score || 0,
        isMalicious: aiData.isMalicious || false,
        reasons: aiData.reasons || "No specific concerns detected",
        categories: aiData.categories || [],
      };
    }

    // Calculate combined threat assessment - prioritize AI analysis
    let combinedScore = 0;
    let combinedMalicious = false;

    // Primary: Use AI analysis if available
    if (aiData && typeof aiData.score === 'number') {
      combinedScore = aiData.score;
      combinedMalicious = aiData.isMalicious;
    }
    
    // Secondary: Factor in URLScan if available
    if (urlscanData && urlscanData.verdicts?.overall) {
      const urlscanScore = urlscanData.verdicts.overall.score || 0;
      const urlscanMalicious = urlscanData.verdicts.overall.malicious || false;
      
      // Take maximum score for safety
      combinedScore = Math.max(combinedScore, urlscanScore);
      combinedMalicious = combinedMalicious || urlscanMalicious;
    }

    // If no data from either source, mark as suspicious
    if (!aiData && !urlscanData) {
      combinedScore = 50;
      combinedMalicious = true;
      combinedResult.aiAnalysis = {
        score: 50,
        isMalicious: true,
        reasons: "Unable to verify URL safety. Please exercise caution.",
        categories: ["unknown"],
      };
    }

    combinedResult.combinedAssessment = {
      score: combinedScore,
      isMalicious: combinedMalicious,
      confidence: (urlscanData && aiData) ? "high" : aiData ? "medium" : "low",
    };

    console.log(`Scan completed for ${type} ${itemValue} - Combined score: ${combinedScore}`);

    return new Response(JSON.stringify(combinedResult), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in scan-url function:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Unknown error occurred",
        details: "Unable to scan URL. Please try again later."
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
