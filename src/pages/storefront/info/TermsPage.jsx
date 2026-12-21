import Breadcrumbs from '../../../components/common/Breadcrumbs';

export default function TermsPage() {
  return (
    <div className="container-page py-10 lg:py-14 max-w-3xl space-y-6">
      <Breadcrumbs items={[{ label: 'Terms & Conditions' }]} />
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
        Terms &amp; Conditions
      </h1>
      <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
        <p>
          By placing an order through Atelier Commerce, you confirm that all shipping and contact
          information provided is accurate and complete.
        </p>
        <p>
          Product pricing and stock availability are validated at checkout. Orders may be returned
          within 30 days of delivery in original condition for a full refund.
        </p>
        <p>
          Promotional coupon codes are subject to minimum order thresholds, single-use rules, and
          expiration dates displayed at checkout.
        </p>
      </div>
    </div>
  );
}
