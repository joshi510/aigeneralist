import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import FormInput from '../../../components/common/FormInput';
import Button from '../../../components/common/Button';
import { authService } from '../../../services/authService';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const newPassword = watch('password');

  const onSubmit = async ({ password }) => {
    setLoading(true);
    try {
      const token = searchParams.get('token') || 'demo-token';
      const res = await authService.resetPassword({ token, password });
      toast.success(res.message);
      navigate('/login');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Set a new password</h1>
        <p className="mt-1 text-sm text-slate-500">
          Choose a strong password for your Atelier account.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormInput
          label="New Password"
          type="password"
          placeholder="Minimum 6 characters"
          error={errors.password?.message}
          {...register('password', {
            required: 'Password is required',
            minLength: { value: 6, message: 'Minimum 6 characters' },
          })}
        />
        <FormInput
          label="Confirm New Password"
          type="password"
          placeholder="Re-enter password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: 'Please confirm your password',
            validate: (val) => val === newPassword || 'Passwords do not match',
          })}
        />
        <Button type="submit" loading={loading} className="w-full">
          Update Password
        </Button>
      </form>

      <p className="text-center text-sm text-slate-600">
        <Link to="/login" className="font-semibold text-slate-900 hover:underline">
          Return to Sign In
        </Link>
      </p>
    </div>
  );
}
