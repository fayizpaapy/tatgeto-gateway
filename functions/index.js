const TRACKING_PARAMS = [
  "ttclid",
  "tt_test_id",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "campaign_id",
  "adgroup_id",
  "ad_id",
  "click_id"
];

// These are explicit automation/browser-control identifiers.
// Do not use generic "bot" matching: it can catch legitimate crawlers.
const AUTOMATION_UA = /(?:HeadlessChrome|PhantomJS|Puppeteer|Playwright|Selenium|WebDriver)/i;

function plain(text, status) {
  return new Response(text, {
    status,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store, max-age=0",
      "x-content-type-options": "nosniff"
    }
  });
}

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== "GET" && request.method !== "HEAD") {
    return plain("Method not allowed", 405);
  }

  const destination = env.DESTINATION_URL;
  if (!destination) {
    return plain("Gateway is not configured: DESTINATION_URL is missing.", 500);
  }

  let target;
  try {
    target = new URL(destination);
  } catch {
    return plain("Gateway configuration error.", 500);
  }

  // Prevent accidental open redirects or non-HTTPS destinations.
  if (target.protocol !== "https:" || target.hostname !== "tatgeto.pages.dev") {
    return plain("Gateway configuration error: destination must be https://tatgeto.pages.dev/.", 500);
  }

  // Strict USA-only rule. Set ALLOWED_COUNTRY=ALL temporarily if you need
  // to test the gateway from another country or permit an ad-review check.
  const allowedCountry = (env.ALLOWED_COUNTRY || "US").toUpperCase();
  const country = request.cf?.country || "XX";
  if (allowedCountry !== "ALL" && country !== allowedCountry) {
    return plain("Not available in your region.", 403);
  }

  const userAgent = request.headers.get("user-agent") || "";
  if (AUTOMATION_UA.test(userAgent)) {
    return plain("Request not accepted.", 403);
  }

  const incoming = new URL(request.url);
  for (const key of TRACKING_PARAMS) {
    const value = incoming.searchParams.get(key);
    if (value && value.length <= 500) {
      target.searchParams.set(key, value);
    }
  }

  return new Response(null, {
    status: 302,
    headers: {
      "location": target.toString(),
      "cache-control": "no-store, max-age=0",
      "referrer-policy": "strict-origin-when-cross-origin",
      "x-content-type-options": "nosniff"
    }
  });
}
