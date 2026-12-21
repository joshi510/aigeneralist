import { useForm } from 'react-hook-form';
import { Mail, MapPin, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import FormInput from '../../../components/common/FormInput';
import Button from '../../../components/common/Button';
import { reviewService } from '../../../services/reviewService';
import { emailPattern } from '../../../utils/validators';

export default function ContactPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      const res = await reviewService.submitContact(values);
      toast.success(res.message);
      reset();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="container-page py-10 lg:py-14 space-y-10">
      <Breadcrumbs items={[{ label: 'Contact Us' }]} />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Contact Us</h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Questions about sizing, shipping, or warranty coverage? Reach our studio concierge.
            </p>
          </div>

          <div className="space-y-4 text-sm text-slate-700">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-slate-900" />
              <span>support@ateliercommerce.com</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-slate-900" />
              <span>+1 (415) 890-4400 (Mon–Fri, 9am–6pm PT)</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-slate-900" />
              <span>500 Howard Street, San Francisco, CA 94105</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit(onSubmit)} className="card-surface p-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                label="Your Name"
                error={errors.name?.message}
                {...register('name', { required: 'Name is required' })}
              />
              <FormInput
                label="Email Address"
                type="email"
                error={errors.email?.message}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: emailPattern, message: 'Valid email required' },
                })}
              />
            </div>
            <FormInput
              label="Subject"
              error={errors.subject?.message}
              {...register('subject', { required: 'Subject is required' })}
            />
            <FormInput
              label="Message"
              as="textarea"
              rows={4}
              error={errors.message?.message}
              {...register('message', { required: 'Message is required' })}
            />
            <Button type="submit">Send Message</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
