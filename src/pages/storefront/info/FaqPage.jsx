import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import { mockFaqs } from '../../../data/navigation';

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="container-page py-10 lg:py-14 space-y-8 max-w-3xl">
      <Breadcrumbs items={[{ label: 'FAQ' }]} />

      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Frequently Asked Questions
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Answers on shipping, returns, promo codes, and warranties.
        </p>
      </div>

      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {mockFaqs.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.question} className="p-5">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="flex w-full items-center justify-between gap-4 text-left"
              >
                <span className="text-sm font-semibold text-slate-900">{item.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">{item.answer}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
