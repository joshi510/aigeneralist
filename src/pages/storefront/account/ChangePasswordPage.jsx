import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import FormInput from '../../../components/common/FormInput';
import Button from '../../../components/common/Button';
import { authService } from '../../../services/authService';

export default function ChangePasswordPage() {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm();

  const newPassword = watch('newPassword');

  const onSubmit = async ({ currentPassword, newPassword: nextPwd }) => {
    setLoading(true);
    try {
      const res = await authService.changePassword({
        currentPassword,
        newPassword: nextPwd,
      });
      toast.success(res.message);
      reset();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card-surface p-6 space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-lg font-semibold text-slate-900">Change Password</h2>
        <p className="text-sm text-slate-500">Keep your account protected with a strong password.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-lg space-y-4">
        <FormInput
          label="Current Password"
          type="password"
          error={errors.currentPassword?.message}
          {...register('currentPassword', {
            required: 'Current password is required',
            minLength: { value: 6, message: 'Minimum 6 characters' },
          })}
        />
        <FormInput
          label="New Password"
          type="password"
          error={errors.newPassword?.message}
          {...register('newPassword', {
            required: 'New password is required',
            minLength: { value: 6, message: 'Minimum 6 characters' },
          })}
        />
        <FormInput
          label="Confirm New Password"
          type="password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: 'Please confirm your new password',
            validate: (val) => val === newPassword || 'Passwords do not match',
          })}
        />
        <Button type="submit" loading={loading}>
          Update Password
        </Button>
      </form>
    </div>
  );
}
