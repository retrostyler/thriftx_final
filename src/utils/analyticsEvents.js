/**
 * Custom hook for tracking Google Analytics events
 * Usage: const { trackEvent } = useGoogleAnalytics();
 * 
 * Examples:
 * trackEvent('view_item', { item_id: 'SKU_12345', item_name: 'Vintage Dress' })
 * trackEvent('purchase', { currency: 'INR', value: 2999, transaction_id: 'ORDER_123' })
 */

export const useGoogleAnalytics = () => {
  const trackEvent = (eventName, eventData = {}) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', eventName, eventData);
    }
  };

  return { trackEvent };
};

/**
 * Common event tracking functions
 */

// Track when a product is viewed
export const trackProductView = (productId, productName, price, category) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'view_item', {
      currency: 'INR',
      value: price,
      items: [
        {
          item_id: productId,
          item_name: productName,
          item_category: category,
          price: price,
        }
      ],
    });
  }
};

// Track when a product is added to cart
export const trackAddToCart = (productId, productName, price, quantity = 1) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'add_to_cart', {
      currency: 'INR',
      value: price * quantity,
      items: [
        {
          item_id: productId,
          item_name: productName,
          quantity: quantity,
          price: price,
        }
      ],
    });
  }
};

// Track when a purchase is completed
export const trackPurchase = (orderId, total, currency = 'INR', items = []) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'purchase', {
      transaction_id: orderId,
      currency: currency,
      value: total,
      items: items,
    });
  }
};

// Track when a user performs a search
export const trackSearch = (searchQuery) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'search', {
      search_term: searchQuery,
    });
  }
};

// Track when user signs up
export const trackSignUp = (method = 'email') => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'sign_up', {
      method: method,
    });
  }
};

// Track when user logs in
export const trackLogin = (method = 'email') => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'login', {
      method: method,
    });
  }
};

// Track when user views cart
export const trackViewCart = (value, currency = 'INR', items = []) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'view_cart', {
      currency: currency,
      value: value,
      items: items,
    });
  }
};

// Track when user starts checkout
export const trackBeginCheckout = (value, currency = 'INR', items = []) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'begin_checkout', {
      currency: currency,
      value: value,
      items: items,
    });
  }
};

// Track custom page view (useful for client-side navigation)
export const trackPageView = (pagePath, pageTitle) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'page_view', {
      page_path: pagePath,
      page_title: pageTitle,
    });
  }
};
