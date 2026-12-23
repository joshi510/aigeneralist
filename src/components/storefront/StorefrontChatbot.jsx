import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  MessageSquare,
  RotateCcw,
  Send,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { assistantService } from '../../services/assistantService';
import { addToCart, syncCartToServer } from '../../redux/slices/cartSlice';
import { formatCurrency, formatDate } from '../../utils/formatters';
import SmartImage from '../common/SmartImage';
import Badge from '../common/Badge';

const INITIAL_MESSAGE = {
  id: 'welcome',
  sender: 'assistant',
  reply:
    "Hi! I'm your Atelier Assistant. Ask me about products, pricing, your orders, shipping & returns, promo codes, or company info.",
  products: [],
  orders: [],
  links: [
    { label: 'All Products', to: '/products' },
    { label: 'FAQ', to: '/faq' },
  ],
};

const QUICK_PROMPTS = [
  'Best-selling products',
  'Headphones under $350',
  'Track my order',
  'Promo codes',
  'Shipping & returns',
  'Company & contact info',
];

export default function StorefrontChatbot() {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.items);
  const orders = useSelector((state) => state.orders.items);
  const customer = useSelector((state) => state.auth.customer);

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      reply: text,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (rawText === undefined) setInput('');
    setLoading(true);

    try {
      const response = await assistantService.sendMessage(text, {
        products,
        orders,
        customer,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'assistant',
          reply: response.reply,
          products: response.products || [],
          orders: response.orders || [],
          links: response.links || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          reply: err.message || 'Sorry, I ran into an issue answering that. Please try again.',
          products: [],
          orders: [],
          links: [{ label: 'Contact Support', to: '/contact' }],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdd = (suggestedProduct) => {
    const fullProduct =
      products.find((p) => p.id === suggestedProduct.id) || {
        ...suggestedProduct,
        images: [suggestedProduct.image],
        sku: suggestedProduct.slug.toUpperCase(),
        variants: [],
      };
    if (fullProduct.stock <= 0) {
      toast.error('This product is currently out of stock.');
      return;
    }
    dispatch(
      addToCart({
        product: fullProduct,
        variant: fullProduct.variants?.[0] || null,
        quantity: 1,
      })
    );
    dispatch(syncCartToServer());
    toast.success(`Added ${fullProduct.name} to cart`);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Atelier Assistant Chat"
          className="mb-3 flex h-[520px] max-h-[78vh] w-[calc(100vw-2.5rem)] sm:w-[390px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-elevated"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">Atelier Assistant</p>
                <p className="flex items-center gap-1.5 text-[11px] text-slate-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Products, Orders &amp; Company Info
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMessages([INITIAL_MESSAGE])}
                title="Reset conversation"
                aria-label="Reset conversation"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-slate-900 text-white rounded-br-sm'
                      : 'border border-slate-200 bg-white text-slate-800 rounded-bl-sm shadow-subtle'
                  }`}
                >
                  {msg.reply}
                </div>

                {/* Suggested Products */}
                {msg.products?.length > 0 && (
                  <div className="mt-2 w-full max-w-[92%] space-y-2">
                    {msg.products.map((prod) => (
                      <div
                        key={prod.id}
                        className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5 shadow-subtle"
                      >
                        <Link
                          to={`/products/${prod.slug}`}
                          onClick={() => setIsOpen(false)}
                          className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50"
                        >
                          <SmartImage
                            src={prod.image}
                            alt={prod.name}
                            className="h-full w-full object-cover"
                          />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/products/${prod.slug}`}
                            onClick={() => setIsOpen(false)}
                            className="block truncate text-xs font-semibold text-slate-900 hover:underline"
                          >
                            {prod.name}
                          </Link>
                          <p className="text-[11px] text-slate-500">
                            {formatCurrency(prod.price)} ·{' '}
                            {prod.stock > 0 ? `${prod.stock} in stock` : 'Out of stock'}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={prod.stock <= 0}
                          onClick={() => handleQuickAdd(prod)}
                          aria-label={`Add ${prod.name} to cart`}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-slate-800 disabled:opacity-40"
                        >
                          <ShoppingBag className="h-3 w-3" />
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Suggested Orders */}
                {msg.orders?.length > 0 && (
                  <div className="mt-2 w-full max-w-[92%] space-y-2">
                    {msg.orders.map((ord) => (
                      <Link
                        key={ord.id}
                        to={`/account/orders/${ord.id}`}
                        onClick={() => setIsOpen(false)}
                        className="block rounded-xl border border-slate-200 bg-white p-3 shadow-subtle hover:border-slate-300"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-900">{ord.id}</span>
                          <Badge
                            tone={
                              ord.status === 'Delivered'
                                ? 'success'
                                : ord.status === 'Cancelled'
                                ? 'danger'
                                : 'info'
                            }
                          >
                            {ord.status}
                          </Badge>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                          <span>{formatDate(ord.createdAt)}</span>
                          <span className="font-semibold text-slate-900">
                            {formatCurrency(ord.total)}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Quick Action Links */}
                {msg.links?.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {msg.links.map((lnk) => (
                      <Link
                        key={`${msg.id}-${lnk.to}`}
                        to={lnk.to}
                        onClick={() => setIsOpen(false)}
                        className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-slate-900 hover:text-slate-900"
                      >
                        {lnk.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-500 w-fit">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:0.3s]" />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-white px-3 py-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-slate-900 hover:bg-white"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products, orders, shipping..."
              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? 'Close assistant' : 'Open Atelier Assistant'}
        className="ml-auto flex items-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-elevated transition hover:bg-slate-800"
      >
        {isOpen ? <X className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
        <span className="hidden sm:inline">{isOpen ? 'Close' : 'Ask Atelier'}</span>
      </button>
    </div>
  );
}
