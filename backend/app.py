import os 
from dotenv import load_dotenv
from flask import Flask, request, jsonify
from flask_cors import CORS
from google import genai 
from google.genai import types 

load_dotenv(os.path.join(os.path.dirname(__file__), ".env")) 
   
app = Flask(__name__)                          
CORS(app)                                
                  
client =  genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))
 
SYSTEM_INSTRUCTION = (
    "You are TrueVitals AI, a concise, helpful healthcare assistant. "
    "Answer in 3 to 5 short bullet points (under 100 words total). "
    "Cover possible causes, self-care tips, and when to see a doctor. "
    "Never diagnose or prescribe medications. "
    "End with: '⚕️ Disclaimer: Informational only—consult a doctor for medical advice.'"
)

EMERGENCY_KEYWORDS = [
    "chest pain", "can't breathe", "cannot breathe", "shortness of breath",
    "stroke", "severe bleeding", "heart attack", "unconscious", "seizure", "choking"
]
 
EMERGENCY_REPLY = (
    "🚨 EMERGENCY DETECTED\n\n"
    "• Call emergency services immediately (112 / 108 in India, 911 in the US).\n"
    "• Do not drive yourself—seek urgent medical help right away."
)

@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json(force=True)
    message = data.get("message", "").strip()
    history = data.get("history", [])

    if any(kw in message.lower() for kw in EMERGENCY_KEYWORDS):
        return jsonify({"emergency": True, "reply": EMERGENCY_REPLY})

    contents = []
    for entry in history[-4:]:
        role = "user" if entry.get("role") == "user" else "model"
        contents.append(types.Content(role=role, parts=[types.Part.from_text(text=entry.get("text", ""))]))
    contents.append(types.Content(role="user", parts=[types.Part.from_text(text=message)]))

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            thinking_config=types.ThinkingConfig(thinking_level="MINIMAL"),
            max_output_tokens=250,
            temperature=0.3,
        ),
    )

    return jsonify({"emergency": False, "reply": response.text})

if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)
