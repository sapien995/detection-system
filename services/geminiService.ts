import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import type { DisinfoSearchResult, GroundingSource, IpReputationResult, Threat } from '../types';

export const analyzeFileWithGemini = async (fileName: string, fileType: string) => {
    // This check is for the browser environment where process.env might not be defined.
    // The API key is expected to be set in the execution environment.
    if (!process.env.API_KEY) {
        console.error("API_KEY environment variable not set.");
        // Return a structured error response
        return {
            status: 'Error',
            confidence: 0,
            analysis: 'API key is not configured. Please contact the administrator.'
        };
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `
        You are STEGOHUNTER, a sophisticated steganography detection system.
        A file has been flagged for analysis.
        File Name: "${fileName}"
        File Type: "${fileType}"

        Generate a brief, technical-sounding analysis report.
        Based on the file name and type, invent a plausible reason for suspicion.
        Mention statistical anomalies related to LSB (Least Significant Bit), DCT (Discrete Cosine Transform) coefficients, or color distribution if it's an image. For other file types, invent other technical reasons.
        Your response MUST be a valid JSON object.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        status: {
                            type: Type.STRING,
                            description: "Either 'Suspicious' or 'Clear'. Make it 'Suspicious' most of the time for demonstration."
                        },
                        confidence: {
                            type: Type.NUMBER,
                            description: "A confidence score between 0.85 and 0.99 if suspicious."
                        },
                        analysis: {
                            type: Type.STRING,
                            description: "A detailed technical analysis of why the file is suspicious."
                        }
                    },
                    required: ["status", "confidence", "analysis"]
                }
            }
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText);

    } catch (error) {
        console.error("Error analyzing file with Gemini:", error);
        let errorMessage = "An unknown error occurred during AI analysis.";
        if (error instanceof Error) {
            errorMessage = error.message;
        }
        return {
            status: 'Error',
            confidence: 0,
            analysis: `Failed to get analysis from AI. Details: ${errorMessage}`
        };
    }
};

export const getIpReputation = async (ipOrDomain: string): Promise<IpReputationResult> => {
    if (!process.env.API_KEY) {
       console.error("API_KEY environment variable not set.");
       return {
           riskLevel: 'Medium',
           owner: 'N/A',
           country: 'N/A',
           knownThreats: ['API key not configured.'],
           recommendation: 'Please contact the administrator to configure the API key.'
       };
   }
   const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
   
   const prompt = `
       You are a senior threat intelligence analyst. You have been asked to provide a reputation report for the following IP address or domain: "${ipOrDomain}".
       
       Based on this input, generate a plausible, technical-sounding threat report.
       Invent a realistic owner (e.g., a hosting provider or ISP).
       Invent a country of origin.
       List 2-3 potential "known threats" associated with it (e.g., "Hosting C2 servers", "Phishing site distribution", "Known scanning source", "Part of a botnet"). If it sounds like a well-known benign domain (like google.com), list "No known threats".
       Provide a clear one-sentence recommendation (e.g., "Block all traffic from this source immediately.", "Monitor traffic for suspicious activity.", "Consider adding to a watchlist.", "No action required, source is benign.").
       
       Your response MUST be a valid JSON object.
   `;

   try {
       const response = await ai.models.generateContent({
           model: "gemini-2.5-flash",
           contents: prompt,
           config: {
               responseMimeType: "application/json",
               responseSchema: {
                   type: Type.OBJECT,
                   properties: {
                       riskLevel: {
                           type: Type.STRING,
                           description: "A risk level: 'Critical', 'High', 'Medium', 'Low', or 'Benign'."
                       },
                       owner: {
                           type: Type.STRING,
                           description: "The owner/organization of the IP/domain."
                       },
                       country: {
                           type: Type.STRING,
                           description: "The country of origin."
                       },
                       knownThreats: {
                           type: Type.ARRAY,
                           items: { type: Type.STRING },
                           description: "An array of strings describing known threats."
                       },
                       recommendation: {
                           type: Type.STRING,
                           description: "A concise recommendation for action."
                       }
                   },
                   required: ["riskLevel", "owner", "country", "knownThreats", "recommendation"]
               }
           }
       });

       const jsonText = response.text.trim();
       return JSON.parse(jsonText);
   } catch (error) {
        console.error("Error getting IP reputation from Gemini:", error);
       return {
           riskLevel: 'Medium',
           owner: 'Error',
           country: 'Error',
           knownThreats: ['Failed to parse AI response.'],
           recommendation: 'The AI model returned an invalid or unexpected response. Please try again.'
       };
   }
};


export const summarizeThreat = async (threat: Threat): Promise<{ summary: string }> => {
    if (!process.env.API_KEY) {
       console.error("API_KEY environment variable not set.");
       return {
           summary: 'API key is not configured. Please contact the administrator.'
       };
   }
   const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

   const prompt = `
       You are an AI assistant for a Cyber Intelligence Fusion System.
       Summarize the following threat alert into a concise, actionable intelligence report for a security analyst.
       The summary should be 1-2 paragraphs. It should explain what the threat is, its potential impact, and suggest immediate mitigation steps.
       
       Threat Details:
       - Type: ${threat.type}
       - Source: ${threat.source}
       - Risk Score: ${threat.riskScore}
       - Details: ${threat.details}

       Generate the summary as a single string. Your response must be a valid JSON object with one key: "summary".
   `;

   try {
       const response = await ai.models.generateContent({
           model: "gemini-2.5-flash",
           contents: prompt,
           config: {
               responseMimeType: "application/json",
               responseSchema: {
                   type: Type.OBJECT,
                   properties: {
                       summary: {
                           type: Type.STRING,
                           description: "The concise threat summary."
                       }
                   },
                   required: ["summary"]
               }
           }
       });
       const jsonText = response.text.trim();
       return JSON.parse(jsonText);
   } catch (error) {
       console.error("Error summarizing threat with Gemini:", error);
       return {
           summary: 'Failed to generate summary from AI. The model may be unavailable or returned an invalid response.'
       };
   }
};

export const searchDisinformation = async (query: string): Promise<DisinfoSearchResult> => {
    if (!process.env.API_KEY) {
        console.error("API_KEY environment variable not set.");
        return {
            summary: 'Configuration Error',
            analysis: 'API key is not configured. Please contact the administrator.',
            sources: []
        };
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `
        You are K-TRUTH, a digital disinformation intelligence analyst. Your task is to analyze the following query or claim to determine its authenticity and identify potential misinformation or propaganda. Use the provided search results to form your conclusion.

        Query: "${query}"

        Your response must be a valid JSON object with the following structure:
        {
          "summary": "A brief, one-sentence conclusion. Use one of the following: 'Highly Likely Disinformation', 'Likely Disinformation', 'Mixed / Unsubstantiated', 'Likely Factual', 'Highly Factual'.",
          "analysis": "A detailed, neutral, and evidence-based analysis explaining your reasoning. Cite information from the search results. Keep it concise (2-3 paragraphs)."
        }
    `;

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        const jsonText = response.text.trim();
        const resultData = JSON.parse(jsonText);

        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const sources: GroundingSource[] = groundingChunks
            .filter(chunk => chunk.web)
            .map(chunk => ({
                uri: chunk.web.uri,
                title: chunk.web.title,
            }));

        return {
            ...resultData,
            sources: sources
        };

    } catch (error) {
        console.error("Error searching for disinformation with Gemini:", error);
        let errorMessage = "An unknown error occurred during AI analysis.";
        if (error instanceof Error) {
            errorMessage = error.message;
        }
        if (error instanceof SyntaxError) {
            errorMessage = "The AI returned an invalid response format."
        }
        return {
            summary: 'Analysis Error',
            analysis: `Failed to get analysis from AI. Details: ${errorMessage}`,
            sources: []
        };
    }
};