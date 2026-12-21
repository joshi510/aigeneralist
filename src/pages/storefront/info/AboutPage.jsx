import Breadcrumbs from '../../../components/common/Breadcrumbs';
import SmartImage from '../../../components/common/SmartImage';

export default function AboutPage() {
  return (
    <div className="container-page py-10 lg:py-14 space-y-12">
      <Breadcrumbs items={[{ label: 'About Us' }]} />

      <div className="grid gap-10 lg:grid-cols-12 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Our Philosophy
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
            Designed around quiet precision and enduring materials.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Atelier began with a simple observation: the objects we use every day—headphones,
            backpacks, keyboards, and apparel—deserve the same architectural rigor as fine furniture.
          </p>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            We partner directly with acoustic engineers, textile mills, and industrial designers to
            deliver stripped-back, repairable products without traditional retail markups.
          </p>
        </div>
        <div className="lg:col-span-6">
          <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <SmartImage
              src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80"
              alt="Atelier Design Studio"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
