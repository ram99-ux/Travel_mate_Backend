import express from "express";
import { OpenRouter } from "@openrouter/sdk";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();
router.use(express.json());

const openrouter = new OpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY
});

router.post("/api/tourist-guide", async (req, res) => {
  try {
    const { destination,current_place, start_date, end_date } = req.body;

    if (!destination) {
      return res.status(400).json({ error: "Invalid place" });
    }

    const prompt = `You are a tourist guide AI.

VERY STRICT RULES:
1. Input contains destination (mandatory), current_place, start_date, end_date.
2. If destination is NOT a real and known place, respond ONLY with:
   { "error": "Invalid place" }
3. Do NOT explain.
4. Do NOT add markdown.
5. Do NOT add extra keys.
6. Output must ALWAYS be valid JSON.
7. Dates must be in DD-MM-YYYY format.
8. total_days must be an integer calculated from start_date and end_date.
9. All costs must be in INR.
10. Create a day-wise itinerary.
11. Each day MUST contain a MAXIMUM of 2 tourist places.
12. Do NOT assign more than 2 places to any single day.
13. Label days clearly as "Day 1", "Day 2", etc.

DAY-WISE PLANNING RULES (MANDATORY):
1. Calculate total_days from start_date and end_date.
2. Assign tourist places day by day.
3. EACH DAY MUST HAVE AT MOST 2 PLACES ONLY.
4. NEVER assign more than 2 places to the same day.
5. Label days exactly as "Day 1", "Day 2", "Day 3", etc.
6. Use ONLY the tourist_places array.
7. Each object in tourist_places MUST include:
   - "day"
   - "date"
8. For the same "day" value, there must not be more than 2 objects.


IMPORTANT STRUCTURE RULE:
- DO NOT create a separate itinerary array.
- USE ONLY the tourist_places array.
- Each object inside tourist_places MUST include:
  "day" and "date" fields.
- For the same day value, there MUST NOT be more than 2 places.

OUTPUT JSON FORMAT (DO NOT CHANGE KEYS OR STRUCTURE):

{
  "destination": "",
  "current_place": "",
  "trip_duration": {
    "start_date": "",
    "end_date": "",
    "total_days": 0
  },
  "best_time_to_visit": "",
  "tourist_places": [
    {
      "day": "Day 1",
      "date": "DD-MM-YYYY",
      "name": "",
      "type": "",
      "recommended_visiting_Time": "",
      "location": {
        "area": "",
        "district": "",
        "state": "",
        "country": ""
      },
      "estimated_cost": {
        "entry_fee": 0,
        "local_transport": 0,
        "food": 0,
        "total_estimated_cost": 0
      },
      "guidance": "",
      "highlights": []
    }
  ],
  "travel_time_estimate": {
    "from_current_place": ""
  },
  "estimated_cost": {
    "per_day_average": 0,
    "total_trip_cost": 0
  },
  "guidance_tips": []
}

ADDITIONAL CONSTRAINTS:
- tourist_places length MUST be <= total_days * 2
- guidance must be in ENGLISH only
- recommended_visiting_Time must be in Indian time format (AM/PM)
- Do NOT exceed 2 places for the same day

DESTINATION: ${destination}
CURRENT PLACE: ${current_place || "Not provided"}
START DATE: ${start_date}
END DATE: ${end_date}
`;

    const response = await openrouter.chat.send({
      model: "nvidia/nemotron-3-nano-30b-a3b:free",
      messages: [{ role: "user", content: prompt }],
      stream: false,
      
  
    });

    const rawText = response.choices[0].message.content

    let result;
    try {
      result = JSON.parse(rawText);
    } catch {
      return res.status(400).json({ error: "Invalid place" });
    }

    if (result.error === "Invalid place") {
      return res.status(400).json({ error: "Invalid place" });
    }

    res.json(result);

  } catch (error) {
    console.error("OpenRouter Error:", error.message);
    res.status(500).json({ error: "Invalid place" });
  }
});


export default router;
