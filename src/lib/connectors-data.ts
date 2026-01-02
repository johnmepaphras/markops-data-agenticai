export interface Connector {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: string;
  connected: boolean;
}

export const connectorCategories = [
  { id: "paid-media", name: "Paid Media" },
  { id: "social-media", name: "Social Media" },
  { id: "competitor-analysis", name: "Competitor Analysis" },
  { id: "crm-email", name: "CRM & Email" },
  { id: "ecommerce", name: "E-commerce" },
  { id: "google", name: "Google" },
];

export const connectors: Connector[] = [
  // Paid Media
  { id: "google-ads", name: "Google Ads", description: "Start visualizing and analyzing your data on:", icon: "G", color: "#FBBC05", category: "paid-media", connected: false },
  { id: "facebook-ads", name: "Facebook Ads", description: "Start visualizing and analyzing your data on:", icon: "f", color: "#1877F2", category: "paid-media", connected: true },
  { id: "twitter-ads", name: "Twitter Ads", description: "Start visualizing and analyzing your data on:", icon: "𝕏", color: "#1DA1F2", category: "paid-media", connected: false },
  { id: "linkedin-ads", name: "LinkedIn Ads", description: "Start visualizing and analyzing your data on:", icon: "in", color: "#0A66C2", category: "paid-media", connected: false },
  { id: "tiktok-ads", name: "TikTok Ads", description: "Start visualizing and analyzing your data on:", icon: "♪", color: "#000000", category: "paid-media", connected: false },
  
  // Social Media
  { id: "facebook-insights", name: "Facebook Insights", description: "Start visualizing and analyzing your data on:", icon: "f", color: "#1877F2", category: "social-media", connected: true },
  { id: "instagram-insights", name: "Instagram Insights", description: "Start visualizing and analyzing your data on:", icon: "📷", color: "#E4405F", category: "social-media", connected: true },
  { id: "linkedin-pages", name: "LinkedIn Pages", description: "Start visualizing and analyzing your data on:", icon: "in", color: "#0A66C2", category: "social-media", connected: false },
  { id: "twitter-analytics", name: "Twitter Analytics", description: "Start visualizing and analyzing your data on:", icon: "𝕏", color: "#1DA1F2", category: "social-media", connected: false },
  
  // Competitor Analysis
  { id: "instagram-competitor", name: "Instagram Competitor Analysis [organic]", description: "Start visualizing and analyzing your data on:", icon: "📷", color: "#E4405F", category: "competitor-analysis", connected: false },
  { id: "facebook-competitor", name: "Facebook Competitor Analysis [organic]", description: "Start visualizing and analyzing your data on:", icon: "f", color: "#1877F2", category: "competitor-analysis", connected: false },
  
  // CRM & Email
  { id: "hubspot", name: "HubSpot", description: "Start visualizing and analyzing your data on:", icon: "⚙", color: "#FF7A59", category: "crm-email", connected: true },
  { id: "klaviyo", name: "Klaviyo", description: "Start visualizing and analyzing your data on:", icon: "K", color: "#000000", category: "crm-email", connected: false },
  { id: "mailchimp", name: "Mailchimp", description: "Start visualizing and analyzing your data on:", icon: "🐵", color: "#FFE01B", category: "crm-email", connected: false },
  { id: "active-campaign", name: "Active Campaign", description: "Start visualizing and analyzing your data on:", icon: "▶", color: "#356AE6", category: "crm-email", connected: false },
  
  // E-commerce
  { id: "woocommerce", name: "WooCommerce", description: "Start visualizing and analyzing your data on:", icon: "W", color: "#96588A", category: "ecommerce", connected: false },
  { id: "shopify", name: "Shopify", description: "Start visualizing and analyzing your data on:", icon: "🛍", color: "#7AB55C", category: "ecommerce", connected: true },
  { id: "amazon-seller", name: "Amazon Seller Central", description: "Start visualizing and analyzing your data on:", icon: "a", color: "#FF9900", category: "ecommerce", connected: false },
  
  // Google
  { id: "google-business", name: "Google Business Profile", description: "Start visualizing and analyzing your data on:", icon: "G", color: "#4285F4", category: "google", connected: false },
  { id: "google-analytics", name: "Google Analytics 4", description: "Start visualizing and analyzing your data on:", icon: "📊", color: "#F9AB00", category: "google", connected: true },
];

export const connectorFeatures = [
  { icon: "LayoutGrid", title: "Fields available", description: "Access all metrics and dimensions from each platform with full data coverage." },
  { icon: "Zap", title: "Speed", description: "Lightning-fast data sync with real-time updates and minimal latency." },
  { icon: "Target", title: "Granularity", description: "Drill down into the finest details with granular data segmentation." },
  { icon: "Shield", title: "Stability", description: "Enterprise-grade reliability with 99.9% uptime guarantee." },
  { icon: "History", title: "Historical data", description: "Access years of historical data for comprehensive trend analysis." },
  { icon: "Users", title: "Multiple accounts", description: "Connect and manage multiple accounts across all your clients." },
];
