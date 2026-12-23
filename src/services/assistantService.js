import apiClient from './apiClient';
import { mockCoupons } from '../data/coupons';

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'about', 'any', 'can', 'do', 'does', 'find',
  'for', 'give', 'have', 'hello', 'help', 'hi', 'hey', 'how', 'i', 'in',
  'is', 'it', 'looking', 'me', 'my', 'of', 'on', 'or', 'please', 'product',
  'products', 'recommend', 'search', 'show', 'some', 'tell', 'the', 'this',
  'to', 'under', 'below', 'less', 'than', 'what', 'which', 'with', 'you', 'your',
]);

function buildLocalFallbackResponse(message, { products = [], orders = [], customer = null }) {
  const text = String(message || '').trim();
  const lower = text.toLowerCase();

  if (/^(hi|hello|hey|good morning|good evening|good afternoon)[!.\s]*$/i.test(lower)) {
    return {
      reply:
        "Hello! I'm the Atelier Assistant. Ask me about products, pricing, stock, your order status, shipping & returns, promo codes, or company info.",
      intent: 'greeting',
      products: [],
      orders: [],
      links: [
        { label: 'Browse Catalog', to: '/products' },
        { label: 'FAQ', to: '/faq' },
      ],
    };
  }

  const orderIdMatch = text.match(/\b(ORD-\d{4}-\d+)\b/i);
  const isOrderIntent =
    Boolean(orderIdMatch) || /\b(orders?|track|tracking|shipments?|packages?)\b/i.test(lower);

  if (isOrderIntent && !/\b(shipping cost|shipping policy|free shipping)\b/i.test(lower)) {
    if (!customer?.isAuthenticated) {
      return {
        reply:
          'Please sign in to your customer account to view your personal order history, live status, and tracking numbers.',
        intent: 'order_auth_required',
        products: [],
        orders: [],
        links: [{ label: 'Sign In', to: '/login' }],
      };
    }

    const orderId = orderIdMatch ? orderIdMatch[1].toUpperCase() : null;
    if (orderId) {
      const match = orders.find((o) => o.id?.toUpperCase() === orderId);
      if (!match) {
        return {
          reply: `I couldn't find order ${orderId} under your account.`,
          intent: 'order_not_found',
          products: [],
          orders: [],
          links: [{ label: 'View My Orders', to: '/account/orders' }],
        };
      }
      return {
        reply: `Order ${match.id} is currently ${match.status} (Payment: ${match.paymentStatus}, Total: $${Number(match.total).toFixed(2)}).`,
        intent: 'order_detail',
        products: [],
        orders: [match],
        links: [{ label: 'Track Order', to: `/account/orders/${match.id}` }],
      };
    }

    if (orders.length === 0) {
      return {
        reply: "You haven't placed any orders yet. Explore our catalog whenever you're ready!",
        intent: 'order_empty',
        products: [],
        orders: [],
        links: [{ label: 'Shop Collection', to: '/products' }],
      };
    }

    const recent = orders.slice(0, 3);
    return {
      reply: `Here are your ${recent.length} most recent order(s):`,
      intent: 'order_list',
      products: [],
      orders: recent,
      links: [{ label: 'All Orders', to: '/account/orders' }],
    };
  }

  if (/\b(coupons?|promos?|promo codes?|discounts?|vouchers?|welcome10)\b/i.test(lower)) {
    const active = mockCoupons.filter((c) => c.status === 'Active');
    const summary = active
      .slice(0, 3)
      .map((c) => {
        const val = c.type === 'percentage' ? `${c.value}% off` : `$${c.value} off`;
        const min = c.minOrderAmount ? ` on $${c.minOrderAmount}+` : '';
        return `${c.code} (${val}${min})`;
      })
      .join('; ');
    return {
      reply: `Active promo codes you can apply in Cart or Checkout: ${summary}.`,
      intent: 'coupon_info',
      products: [],
      orders: [],
      links: [{ label: 'Apply in Cart', to: '/cart' }],
    };
  }

  if (/\b(shipping|delivery|express|same-day)\b/i.test(lower)) {
    return {
      reply:
        'Standard Delivery takes 3–5 business days ($9.99) and is free on orders over $150. Express Air (1–2 days, $19.99) and Same-Day Courier ($29.99) are also available.',
      intent: 'company_shipping',
      products: [],
      orders: [],
      links: [
        { label: 'View Cart', to: '/cart' },
        { label: 'Shipping FAQ', to: '/faq' },
      ],
    };
  }

  if (/\b(returns?|refunds?|warranty|exchanges?)\b/i.test(lower)) {
    return {
      reply:
        'All Atelier products include a 30-day no-questions-asked return window and a 2-year hardware & craftsmanship warranty.',
      intent: 'company_returns',
      products: [],
      orders: [],
      links: [
        { label: 'Terms & Conditions', to: '/terms' },
        { label: 'Contact Support', to: '/contact' },
      ],
    };
  }

  if (/\b(payments?|cod|cash on delivery|cards?|apple pay|wallets?)\b/i.test(lower)) {
    return {
      reply:
        'We accept Credit / Debit Cards (Visa, Mastercard, Amex), Digital Wallets (Apple Pay, Google Pay, Shop Pay), and Cash on Delivery (COD).',
      intent: 'company_payment',
      products: [],
      orders: [],
      links: [{ label: 'Go to Cart', to: '/cart' }],
    };
  }

  if (
    /\b(about|company|atelier|contact|email|phone|address|location|office|support|hours|who are you)\b/i.test(
      lower
    )
  ) {
    return {
      reply:
        'Atelier Commerce is a modern studio focused on precision audio, everyday carry, workspace tools, and minimalist apparel. Reach us at support@ateliercommerce.com or +1 (415) 890-4400 (Mon–Fri, 9am–6pm PT) — 500 Howard Street, San Francisco, CA 94105.',
      intent: 'company_info',
      products: [],
      orders: [],
      links: [
        { label: 'About Us', to: '/about' },
        { label: 'Contact Page', to: '/contact' },
      ],
    };
  }

  // Product discovery
  const priceMatch = lower.match(/(?:under|below|less than|max)\s*\$?\s*(\d+)/);
  const maxPrice = priceMatch ? Number(priceMatch[1]) : null;
  let catalog = products.filter((p) => p.status !== 'Draft');
  if (maxPrice !== null) {
    catalog = catalog.filter((p) => Number(p.price) <= maxPrice);
  }

  let matched = [];
  let intro = 'Here is what I found in our catalog:';
  if (/\btrending\b/i.test(lower)) {
    matched = catalog.filter((p) => p.isTrending);
    intro = 'Here are our trending products right now:';
  } else if (/\b(new|arrival|latest)\b/i.test(lower)) {
    matched = catalog.filter((p) => p.isNewArrival);
    intro = 'Here are our newest arrivals:';
  } else if (/\b(best|top|popular)\b/i.test(lower)) {
    matched = [...catalog].filter((p) => p.isBestSeller).sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
    intro = 'Here are our best-selling essentials:';
  } else {
    const tokens = (lower.match(/[a-z0-9]+/g) || []).filter(
      (t) => !STOP_WORDS.has(t) && !/^\d+$/.test(t)
    );
    if (tokens.length > 0) {
      matched = catalog
        .map((p) => {
          const hay = `${p.name} ${p.brand} ${p.categoryName} ${p.shortDescription} ${p.description}`.toLowerCase();
          const score = tokens.reduce((acc, tok) => acc + (hay.includes(tok) ? 1 : 0), 0);
          return { p, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.p);
    } else {
      matched = catalog.filter((p) => p.isFeatured);
      intro = 'Here are some featured Atelier products:';
    }
  }

  const top = matched.slice(0, 4);
  if (top.length === 0) {
    return {
      reply:
        "I couldn't find an exact product match. Try searching our full catalog or ask about Audio & Tech, Everyday Carry, Desk & Workspace, Apparel, Home & Living, or Footwear.",
      intent: 'product_not_found',
      products: [],
      orders: [],
      links: [{ label: 'Browse All Products', to: '/products' }],
    };
  }

  return {
    reply: intro,
    intent: 'product_search',
    products: top.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      brand: p.brand,
      price: Number(p.price),
      stock: p.stock,
      image: p.images?.[0] || '',
      categoryName: p.categoryName,
    })),
    orders: [],
    links: [{ label: 'View Full Catalog', to: '/products' }],
  };
}

export const assistantService = {
  async sendMessage(message, context = {}) {
    try {
      return await apiClient.post('/assistant/chat', { message });
    } catch (err) {
      if (import.meta.env.DEV) {
        return buildLocalFallbackResponse(message, context);
      }
      throw err;
    }
  },
};
