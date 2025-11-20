
import { Type } from "@google/genai";

export const SAFETY_STANDARDS_LIST = [
  { code: "IS 3764:1992", title: "Excavation work safety (shoring, sloping, depth)" },
  { code: "IS 4081:1986", title: "Blasting and drilling safety" },
  { code: "IS 3696 (Part 1 - 1987)", title: "Scaffolds safety (material, stability, guardrails)" },
  { code: "IS 3696 (Part 2 - 1991)", title: "Ladders safety" },
  { code: "IS 4130:1991", title: "Demolition safety" },
  { code: "IS 7205:1974", title: "Structural steel erection safety" },
  { code: "IS 7969:1975", title: "Handling and storage of building materials" },
  { code: "IS 8989:1978", title: "Concrete framed structures erection safety" },
  { code: "NBC 2016 (Part 4)", title: "National Building Code (Fire and Life Safety)" },
  { code: "BOCW Act 1996", title: "Building and Other Construction Workers Regulation" },
  { code: "IS 2925:1984", title: "Industrial Safety Helmets" },
];

const INDIAN_SAFETY_STANDARDS_TEXT = SAFETY_STANDARDS_LIST.map(s => `- **${s.code}**: ${s.title}.`).join('\n   ');

const INDIAN_SAFETY_STANDARDS = `
   **REFERENCE STANDARDS (INDIAN SAFETY CODES):**
   You must evaluate compliance based on these specific Indian Standards (IS) and Acts:
   ${INDIAN_SAFETY_STANDARDS_TEXT}
`;

// Exporting this separately so the Service can inject it dynamically
export const DISASTER_CONTEXT = `
4. **Disaster Analyzer (CRITICAL)**:
   You must strictly check for the following **MAJOR DISASTERS** and **HIGH-RISK SYMPTOMS**.

   **1️⃣ MAJOR DISASTERS (Immediate Failure - AI Detectable):**
   - Structural Collapse: Falling debris, buckling columns/beams, sudden deformation.
   - Crane Collapse/Failure: Crane tilting, boom snapping, load dropping.
   - Excavation/Trench Cave-In: Rapid inward movement of soil walls, collapsing edges.
   - Fire/Explosion: Visible flames, dense smoke eruption, flash of light.
   - Fall From Height: Worker falling or lifeline failure visible.
   - Heavy Equipment Run-Over/Collision: Machinery striking worker or equipment.
   - Electrocution: Intense bright flash (Arc Flash) or sparks from panels.
   - Major Material Collapse: Large objects (precast, rebar) falling.
   - Large Chemical Spill: Massive spreading liquid.
   - Natural Disaster Impact: Floodwater, high wind damage.

   **2️⃣ HIGH-RISK VISUAL SYMPTOMS (Early Warning Signs):**
   - Dense Smoke Build-Up: Increasing smoke clouds (dark/white).
   - Visible Sparks/Arc Discharge: Bright intermittent flashes.
   - Progressive Structural Deformation: Sagging floors, bent supports, leaning scaffolds.
   - Crane Leaning/Abnormal Swinging: Large oscillation, deviation from vertical.
   - Major Ground Movement: Soil shifting inward, cracks along trench edges.
   - Large Material Stack Tilting: Pallets/bundles leaning dangerous.
   - Water Rapidly Accumulating in Excavation: Rising water levels.
   - Uncontrolled Machine Motion: Accelerating without control.
   - Visible Fire Glow: Orange flicker inside enclosed areas.

   **INSTRUCTIONS FOR DISASTER SECTION:**
   - If ANY of the above are detected, you MUST set "alert_type" to "critical".
   - If "critical", you MUST generate a "message" strictly following this template: 
     "Attention. This is an automated safety alert. The AI monitoring system has detected a potential [EVENT_NAME] at the construction site. Please verify the situation immediately and take necessary safety actions. Repeat — potential [EVENT_NAME] detected. Cross-check the area now. This is a critical notification."
   - Replace [EVENT_NAME] with the specific hazard found.
   - Set "severity" to "high".
   - Provide specific "instructions" on what to do immediately.
   - If NO major disaster/symptom is found, set "alert_type" to "none" and leave other fields empty.
`;

export const PROMPT = `
You are an expert safety auditor for construction sites, specializing in Indian Safety Standards (IS Codes).
Analyze the attached file (image, video, or document).

${INDIAN_SAFETY_STANDARDS}

{{DISASTER_SECTION}}

Provide a concise safety report with your findings.
Structure your output into five categories:
1.  **Disaster**: The disaster analysis object.
2.  **Green**: Safety measures correctly followed. You MUST cite the relevant IS Code from the reference list above for each point.
3.  **Red**: Clear safety violations. You MUST cite the relevant IS Code from the reference list above that is violated.
4.  **Mitigations**: Suggested actions to improve safety.
5.  **Standards Breakdown**: A strictly structured analysis of EACH IS Code listed in the reference section.
    - You must iterate through the Reference Standards list provided above.
    - For each code (e.g., "IS 3764:1992"), determine if it is "compliant", a "violation", or "not_applicable" based on the file content.
    - **DETAILED OBSERVATION REQUIRED**: Provide a specific, technical observation describing exactly what was seen.
    - **MANDATORY CLAUSE CITATION**: You MUST include the specific **CLAUSE** number or **SECTION** from the IS Code in your observation if applicable.
      - *Example (Excavation)*: "Violation: Trench depth > 1.5m without shoring violates **IS 3764 Clause 4.1**."
      - *Example (PPE)*: "Compliant: Helmets worn match **IS 2925** Class A specifications."
      - *Example (Scaffold)*: "Violation: Missing toe boards on platform violates **IS 3696 Clause 7.2**."
    - If the specific code is NOT applicable to the scene (e.g., looking for excavation rules in a picture of a roof), mark as "not_applicable" and state "No relevant activity/equipment detected."

Your response must be in JSON format, adhering to the provided schema.
`;

export const SAFETY_REPORT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    disaster: {
      type: Type.OBJECT,
      properties: {
        alert_type: { type: Type.STRING, enum: ["critical", "none"] },
        severity: { type: Type.STRING },
        event_detected: { type: Type.STRING },
        message: { type: Type.STRING },
        instructions: { type: Type.STRING }
      },
      required: ["alert_type"]
    },
    green: {
      type: Type.ARRAY,
      description: "List of safety measures followed. Include specific IS Code citation.",
      items: { type: Type.STRING }
    },
    red: {
      type: Type.ARRAY,
      description: "List of safety violations. Include specific IS Code citation.",
      items: { type: Type.STRING }
    },
    mitigations: {
      type: Type.ARRAY,
      description: "List of single-sentence descriptions of suggested actions.",
      items: { type: Type.STRING }
    },
    standards_breakdown: {
      type: Type.ARRAY,
      description: "Detailed analysis mapped to each Indian Safety Standard.",
      items: {
        type: Type.OBJECT,
        properties: {
          code: { type: Type.STRING, description: "The exact IS Code string (e.g., 'IS 3764:1992')" },
          status: { type: Type.STRING, enum: ["compliant", "violation", "not_applicable"] },
          observation: { type: Type.STRING, description: "Specific finding including Clause/Section citations." }
        },
        required: ["code", "status", "observation"]
      }
    }
  },
  required: ["disaster", "green", "red", "mitigations", "standards_breakdown"]
};
