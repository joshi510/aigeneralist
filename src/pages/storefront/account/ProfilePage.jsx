import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import FormInput from '../../../components/common/FormInput';
import Button from '../../../components/common/Button';
import { updateCustomerProfileAsync } from '../../../redux/slices/authSlice';
import { emailPattern } from '../../../utils/validators';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.customer.user);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    },
  });

  const onSubmit = async (values) => {
    const res = await dispatch(updateCustomerProfileAsync(values));
    if (updateCustomerProfileAsync.fulfilled.match(res)) {
      toast.success('Profile updated');
    } else {
      toast.error(res.payload || 'Unable to update profile');
    }
  };

  return (
    <div className="card-surface p-6 space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-lg font-semibold text-slate-900">My Profile</h2>
        <p className="text-sm text-slate-500">Manage your personal contact information.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-lg space-y-4">
        <FormInput
          label="Full Name"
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
        <FormInput label="Phone Number" {...register('phone')} />
        <Button type="submit" loading={isSubmitting}>
          Save Changes
        </Button>
      </form>
    </div>
  );
}
