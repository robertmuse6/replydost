export const FREE_TIER_DM_LIMIT = 500;
export const FREE_TIER_AUTOMATION_LIMIT = 3;

export const VIRAL_FOOTER =
  "\n\n✨ Sent via ReplyDost — Free DM automation for creators → ai-transformations.org/replydost";

export const META_API_VERSION = "v21.0";
export const META_GRAPH_BASE = `https://graph.facebook.com/${META_API_VERSION}`;

// Instagram Graph API scopes required for the app
export const INSTAGRAM_SCOPES = [
  "instagram_manage_messages",
  "instagram_basic",
  "pages_show_list",
  "pages_read_engagement",
].join(",");

// Upgrade prompt messages — keyed by A/B test variant
export const UPGRADE_PROMPTS: Record<string, { headline: string; cta: string }> = {
  A: {
    headline: "You've sent 500 DMs this month. Your audience is bigger than that.",
    cta: "Upgrade for Unlimited DMs → ₹499/mo",
  },
  B: {
    headline: "Your DMs are marketing ReplyDost, not you.",
    cta: "Remove the footer & own your brand → ₹499/mo",
  },
  C: {
    headline: "You sent 500 DMs but don't know who engaged.",
    cta: "Unlock analytics + lead collection → ₹499/mo",
  },
  D: {
    headline: "Ask for a Follow before sending the link — converts 3× better.",
    cta: "Unlock Ask for Follow → ₹499/mo",
  },
};
