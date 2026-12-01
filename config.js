// ============================================================
// RAJWARA ROYALE — LANDING PAGE & TRACKING CONFIGURATION
// ============================================================
// Update GTM_ID in index.html & thank-you.html (search for GTM-XXXXXXX)
// and paste your Google Apps Script Web App URL below.

window.SITE_CONFIG = {
  brandName: "Rajwara Royale",
  phoneNumber: "9555442836",
  phoneDisplay: "+91 95554 42836",
  whatsappNumber: "919555442836",
  whatsappDefaultText:
    "Namaste! I would like a bespoke royal Jaipur travel itinerary & quote.",

  // Paste your deployed Google Apps Script Web App URL here:
  appsScriptUrl: "",

  // Redirect to thank-you.html after successful lead submission
  // (Ideal for Google Tag Manager Page View conversion triggers)
  redirectToThankYou: true,
  thankYouUrl: "thank-you.html",
};
