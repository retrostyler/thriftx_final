# Google Analytics Setup Guide

## Setup Instructions

### 1. Get Your Google Analytics ID
1. Go to [Google Analytics](https://analytics.google.com/)
2. Sign in with your Google account
3. Create a new property for "ThriftX"
4. After setup, you'll get a **Measurement ID** (format: `G-XXXXXXXXXX`)

### 2. Add Environment Variable
Add the following to your `.env.local` file:

```
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

Replace `G-XXXXXXXXXX` with your actual Measurement ID from Google Analytics.

### 3. Restart Development Server
```bash
npm run dev
```

Google Analytics will now track:
- Page views
- User interactions
- Events and conversions
- Device and browser information

## What Gets Tracked

The Google Analytics integration automatically tracks:
- **Page Views**: Every page navigation
- **Session Duration**: How long users stay on your site
- **Geographic Data**: Where your users are from
- **Device Information**: Desktop, mobile, tablet usage
- **Browser Data**: Browser type and OS information

## Viewing Analytics

After setup:
1. Go to [Google Analytics Dashboard](https://analytics.google.com/)
2. Select your ThriftX property
3. Go to "Reports" → "Real-time" to see live user data
4. Go to "Reports" → "Engagement" for detailed metrics

## Events to Track (Optional)

You can add custom event tracking in your components:

```javascript
// Example: Track product view
gtag('event', 'view_item', {
  currency: "INR",
  value: productPrice,
  items: [
    {
      item_id: productId,
      item_name: productName,
      price: productPrice,
    }
  ],
});

// Example: Track purchase
gtag('event', 'purchase', {
  currency: "INR",
  value: totalPrice,
  transaction_id: orderId,
  items: items,
});

// Example: Track search
gtag('event', 'search', {
  search_term: searchQuery,
});
```

## Security Notes

- The `NEXT_PUBLIC_` prefix means this variable is exposed to the browser (which is fine for GA ID)
- Do NOT add sensitive API keys with this prefix
- Google Analytics data is compliant with privacy regulations when configured properly
