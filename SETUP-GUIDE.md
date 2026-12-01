# Rajwara Royale — Setup & Conversion Tracking Guide

## 1. Connect Google Sheets CRM (5 Minutes)
1. Open [Google Sheets](https://sheets.google.com) and create a new spreadsheet named **Jaipur Royal Travel - Leads CRM**.
2. Click **Extensions → Apps Script**.
3. Copy all code from [`google-apps-script.js`](./google-apps-script.js) and paste it into the Apps Script editor.
4. Save (`Ctrl+S`), select **`setupCRMHeaders`** in the top function dropdown, and click **Run** (approve permissions).
5. Click **Deploy → New deployment → Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
6. Copy the **Web App URL** and paste it into [`config.js`](./config.js) under `appsScriptUrl`.

## 2. Add Your Google Tag Manager (GTM) ID
1. In [`index.html`](./index.html) and [`thank-you.html`](./thank-you.html), replace `GTM-XXXXXXX` (2 places in each file: `<head>` and `<noscript>`) with your real GTM Container ID.

## 3. Deploy on Vercel
- **Option A (Fastest):** Push this folder to GitHub, import the repo in [Vercel](https://vercel.com), and click **Deploy** (Framework Preset: `Other`, Root Directory: `./`).
- **Option B (CLI):** Run `npx vercel --prod` in this folder.

## 4. Google Ads Conversion Tracking Events in GTM
This landing page automatically fires clean `dataLayer` events and redirects to `/thank-you`:
- **Lead Form Conversion (Recommended):** Page View trigger where `Page URL` contains `thank-you` (or Custom Event `lead_form_submit`).
- **WhatsApp Click Conversion:** Custom Event `whatsapp_click` (or Click ID `floating-whatsapp-btn`).
- **Call Click Conversion:** Custom Event `call_click` (or Click ID `floating-call-btn`).
