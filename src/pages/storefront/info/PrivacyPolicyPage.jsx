import Breadcrumbs from '../../../components/common/Breadcrumbs';

export default function PrivacyPolicyPage() {
  return (
    <div className="container-page py-10 lg:py-14 max-w-3xl space-y-6">
      <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Privacy Policy</h1>
      <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
        <p>
          Atelier Commerce respects your privacy. We collect only the contact, shipping, and order
          details required to fulfill purchases and deliver customer support.
        </p>
        <p>
          Payment transactions are handled via tokenized gateways. We never store raw payment card
          numbers in application storage or share personal data with third-party data brokers.
        </p>
        <p>
          You may update or remove saved shipping addresses and profile details at any time from your
          Customer Account dashboard.
        </p>
      </div>
    </div>
  );
}
