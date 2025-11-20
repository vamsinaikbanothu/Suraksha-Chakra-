
import { GoogleGenAI, GenerateContentResponse, Part, Modality } from "@google/genai";
import { PROMPT, SAFETY_REPORT_SCHEMA, DISASTER_CONTEXT } from '../constants';
import { SafetyReportData, AppSettings } from '../types';

const fileToGenerativePart = async (file: File): Promise<Part> => {
    const base64EncodedDataPromise = new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result.split(',')[1]);
            } else {
                reject(new Error("Failed to read file as data URL."));
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });
    const data = await base64EncodedDataPromise;
    return {
        inlineData: {
            data,
            mimeType: file.type,
        },
    };
};

// Helper to convert Base64 string to Uint8Array
const base64ToUint8Array = (base64: string) => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

// Helper to wrap raw PCM data in a WAV header so browsers can play it
const createWavUrl = (pcmData: Uint8Array, sampleRate: number = 24000): string => {
    const numChannels = 1;
    const bitsPerSample = 16;
    const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
    const blockAlign = (numChannels * bitsPerSample) / 8;
    const dataSize = pcmData.length;
    const fileSize = 36 + dataSize;

    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    // RIFF chunk descriptor
    writeString(view, 0, 'RIFF');
    view.setUint32(4, fileSize, true);
    writeString(view, 8, 'WAVE');

    // fmt sub-chunk
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
    view.setUint16(20, 1, true); // AudioFormat (1 for PCM)
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitsPerSample, true);

    // data sub-chunk
    writeString(view, 36, 'data');
    view.setUint32(40, dataSize, true);

    // Write PCM data
    const pcmBytes = new Uint8Array(buffer, 44);
    pcmBytes.set(pcmData);

    const blob = new Blob([buffer], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
};

const writeString = (view: DataView, offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
};

export const analyzeFile = async (
    file: File, 
    customPrompt: string,
    settings: AppSettings,
    onProgress: (progress: number, message: string) => void
): Promise<SafetyReportData> => {
    
    // API Key is read from process.env.API_KEY
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    
    onProgress(10, `Processing ${file.name}...`);

    let filePart: Part;
    try {
        filePart = await fileToGenerativePart(file);
    } catch (error) {
        console.error("Error converting file:", error);
        return { error: `Failed to read file: ${file.name}. It might be corrupted.` };
    }


    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    const isPdf = file.type === 'application/pdf';

    // --- Mode Selection Logic ---
    let model = 'gemini-2.5-flash'; // Default to flash
    
    if (settings.fastMode) {
        // Turbo Mode: Force Flash for everything
        model = 'gemini-2.5-flash';
    } else {
        // Detailed Mode: Use Pro for complex tasks
        if (isImage) {
            model = 'gemini-2.5-flash';
        } else if (isVideo || isPdf) {
            model = 'gemini-2.5-pro';
        }
    }
    
    const modeText = settings.fastMode ? 'Turbo Mode ⚡' : 'Deep Scan Mode 🧠';
    onProgress(30, `Initializing ${modeText} (${model})...`);
    
    // --- Dynamic Prompt Construction ---
    let dynamicPrompt = customPrompt.trim() ? customPrompt : PROMPT;
    
    if (settings.enableDisasterCheck) {
        // Inject Disaster Context
        dynamicPrompt = dynamicPrompt.replace('{{DISASTER_SECTION}}', DISASTER_CONTEXT);
    } else {
        // CRITICAL SPEED FIX: Completely remove the disaster context tokens instead of just skipping instructions.
        // This reduces input token count significantly.
        dynamicPrompt = dynamicPrompt.replace('{{DISASTER_SECTION}}', "");
        // Add a small hint to the end to ensure JSON structure validity
        dynamicPrompt += "\nNOTE: Disaster detection is OFF. Set 'disaster.alert_type' to 'none' immediately.";
    }

    // --- Turbo Mode Optimization Instructions ---
    if (settings.fastMode) {
        dynamicPrompt += `
        
        **URGENT SPEED OVERRIDE**:
        1. Keep descriptions extremely concise (max 1 sentence).
        2. In 'standards_breakdown', **ONLY** return objects where status is 'compliant' or 'violation'.
        3. **DO NOT** include objects for 'not_applicable' standards. Omit them entirely from the array to save generation time.
        `;
    }

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: model,
            contents: { parts: [filePart, { text: dynamicPrompt }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: SAFETY_REPORT_SCHEMA,
                // Lower temperature for faster, deterministic sampling in Turbo Mode
                temperature: settings.fastMode ? 0.3 : 1.0,
                // Restrict topK to reduce search space in Turbo Mode
                topK: settings.fastMode ? 20 : 40,
            }
        });

        onProgress(80, 'Parsing analysis results...');
        
        const jsonString = response.text.trim();
        const cleanJsonString = jsonString.replace(/^```json\n?/, '').replace(/```$/, '');
        const reportData = JSON.parse(cleanJsonString);

        // --- Disaster TTS Generation (Only if Disaster Mode is ON and Critical) ---
        if (settings.enableDisasterCheck && reportData.disaster && reportData.disaster.alert_type === 'critical' && reportData.disaster.message) {
             onProgress(90, 'Critical Alert: Generating emergency voice broadcast...');
             try {
                const ttsResponse = await ai.models.generateContent({
                    model: 'gemini-2.5-flash-preview-tts',
                    contents: { parts: [{ text: reportData.disaster.message }] },
                    config: {
                        responseModalities: [Modality.AUDIO],
                        speechConfig: {
                            voiceConfig: {
                                prebuiltVoiceConfig: { voiceName: 'Kore' }, // Urgent/Assertive voice
                            },
                        },
                    },
                });
                
                const audioBase64 = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
                if (audioBase64) {
                    const pcmData = base64ToUint8Array(audioBase64);
                    // Gemini TTS defaults to 24kHz for mono
                    const wavUrl = createWavUrl(pcmData, 24000);
                    reportData.audioUrl = wavUrl;
                }
             } catch (ttsError) {
                 console.error("TTS Generation failed:", ttsError);
                 // We don't fail the whole report if audio fails, just log it
             }
        }

        onProgress(100, 'Report generated!');
        return reportData;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error) {
            if (error.message.includes('JSON')) {
                 return { error: `Gemini API Error: The model failed to generate a valid JSON report. Please try again.` };
            }
            return { error: `Gemini API Error: ${error.message}` };
        }
        return { error: "An unknown error occurred during analysis." };
    }
};
