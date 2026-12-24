// The form shows these options and the API accepts only these options.
export const surveyOptions = {
  profile: ["Adult child caring for a parent", "Living with an older relative", "I am 60 or older", "Professional caregiver or nurse", "Doctor or other clinician", "Other"],
  purchaseFor: ["My mother or father", "A grandparent or other older relative", "Myself", "A patient or client", "I would not buy it"],
  languages: ["English", "Urdu", "Urdu and English mixed", "Punjabi", "Pashto", "Arabic", "Other"],
  features: [
    "Spotting a fall and checking by voice",
    "Medicine reminders she confirms by talking",
    "Daily conversation and company",
    "An emergency button that rings every phone",
    "Calls and live view through VBot",
    "A pill dispenser that gives the right dose",
    "Blood pressure, oxygen and temperature checks",
    "A daily summary of mood and health",
    "Working when the internet is out",
  ],
  powerPreference: ["Plugged in all the time", "Rechargeable battery", "Both", "No preference"],
  price: ["Below PKR 25,000", "PKR 25,000 to 49,999", "PKR 50,000 to 84,999", "PKR 85,000 to 120,000", "Above PKR 120,000", "I would not buy it"],
  subscriptionImpact: ["Much more likely", "Slightly more likely", "No difference", "Not sure"],
  premiumPrice: ["Nothing", "Below PKR 2,000", "PKR 2,000 to 3,999", "PKR 4,000 to 5,999", "PKR 6,000 or above"],
  concerns: ["False alarms", "A camera in the room", "My parent would not accept it", "Unreliable internet or power", "Understanding an older voice or accent", "Durability", "Price"],
};

export const MAX_FEATURES = 3;
