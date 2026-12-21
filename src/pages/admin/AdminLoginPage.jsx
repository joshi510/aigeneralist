import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import BrandLogo from '../../assets/BrandLogo';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import { clearAdminAuthError, loginAdmin } from '../../redux/slices/authSlice';
import { emailPattern } from '../../utils/validators';

export default function AdminLoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth.admin);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    dispatch(clearAdminAuthError());
    const res = await dispatch(loginAdmin(values));
    if (loginAdmin.fulfilled.match(res)) {
      toast.success('Admin session started');
      navigate('/admin', { replace: true });
    }
  };

  const fillDemoAdmin = () => {
    setValue('email', 'admin@ateliercommerce.com');
    setValue('password', 'admin1234');
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-slate-950 px-4 py-12">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <BrandLogo dark />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Isolated Admin Portal</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-white p-6 sm:p-8 shadow-elevated space-y-5">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Administrator Sign In</h1>
            <p className="mt-1 text-sm text-slate-500">
              Sign in to manage catalog, orders, inventory, and analytics.
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormInput
              label="Admin Email"
              type="email"
              placeholder="admin@ateliercommerce.com"
              error={errors.email?.message}
              {...register('email', {
                required: 'Admin email is required',
                pattern: { value: emailPattern, message: 'Enter a valid email' },
              })}
            />

            <FormInput
              label="Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Minimum 6 characters' },
              })}
            />

            <Button type="submit" loading={loading} className="w-full">
              Sign In to Console
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={fillDemoAdmin}
              className="w-full"
            >
              Fill Demo Admin Credentials
            </Button>
          </form>

          <div className="border-t border-slate-100 pt-4 text-center">
            <Link to="/" className="text-xs font-medium text-slate-500 hover:text-slate-900">
              &larr; Return to Customer Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
