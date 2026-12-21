import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import FormInput from '../../../components/common/FormInput';
import Button from '../../../components/common/Button';
import { loginCustomer, clearCustomerAuthError } from '../../../redux/slices/authSlice';
import { emailPattern } from '../../../utils/validators';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector((state) => state.auth.customer);

  const from = location.state?.from?.pathname || '/account';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    dispatch(clearCustomerAuthError());
    const res = await dispatch(loginCustomer(values));
    if (loginCustomer.fulfilled.match(res)) {
      toast.success('Signed in successfully');
      navigate(from, { replace: true });
    }
  };

  const fillDemoCustomer = () => {
    setValue('email', 'elena.vance@example.com');
    setValue('password', 'password123');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Sign in to your account</h1>
        <p className="mt-1 text-sm text-slate-500">
          Access your saved addresses, orders, and wishlist.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormInput
          label="Email Address"
          type="email"
          placeholder="elena.vance@example.com"
          error={errors.email?.message}
          {...register('email', {
            required: 'Email is required',
            pattern: { value: emailPattern, message: 'Enter a valid email address' },
          })}
        />

        <div className="space-y-1">
          <FormInput
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 6, message: 'Password must be at least 6 characters' },
            })}
          />
          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <Button type="submit" loading={loading} className="w-full">
          Sign In
        </Button>

        <Button
          type="button"
          variant="secondary"
          onClick={fillDemoCustomer}
          className="w-full"
        >
          Fill Demo Customer Credentials
        </Button>
      </form>

      <p className="text-center text-sm text-slate-600">
        New to Atelier?{' '}
        <Link to="/register" className="font-semibold text-slate-900 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
