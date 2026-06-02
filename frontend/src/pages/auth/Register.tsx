import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, TrendingUp, Loader2 } from 'lucide-react';
import authService from '../../services/authService';
import { getRegisterErrors } from '../../utils/validators';

export default function Register() {
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    mbl: '',
    pan: '',
    password: '',
  });
  const [errors, setErrors] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors?.[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = getRegisterErrors(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setApiError('');
    try {
      await authService.register(form);
      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { label: 'First Name', name: 'first_name', placeholder: 'John', type: 'text' },
    { label: 'Last Name', name: 'last_name', placeholder: 'Doe', type: 'text' },
    { label: 'Email', name: 'email', placeholder: 'you@example.com', type: 'email' },
    { label: 'Mobile', name: 'mbl', placeholder: '9876543210', type: 'tel' },
    { label: 'PAN Number', name: 'pan', placeholder: 'ABCDE1234F', type: 'text' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-primary/5 to-blue-50    flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary/5  animate-float" style={{ animationDuration: '8s' }} />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-emerald-500/5  animate-float" style={{ animationDuration: '10s', animationDelay: '2s' }} />
        <div className="absolute top-1/3 -left-20 w-40 h-40 rounded-full bg-blue-500/5  animate-float" style={{ animationDuration: '12s', animationDelay: '4s' }} />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-primary shadow-lg shadow-primary/25 mb-4 transition-transform duration-300 hover:scale-110 hover:-rotate-3">
            <TrendingUp className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Create account</h1>
          <p className="text-gray-500  mt-1">Start your investment journey</p>
        </div>

        {/* Register Card */}
        <div className="bg-[var(--bg-card)] rounded-2xl shadow-xl border border-[var(--border-color)] p-8 animate-scale-in">
          {apiError && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-red-50  border border-red-200  text-red-700  text-sm animate-fade-in-down">
              {apiError}
            </div>
          )}
          {success && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-emerald-50  border border-emerald-200  text-emerald-700  text-sm animate-fade-in-down">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map((field, idx) => (
              <div key={field.name} className="animate-fade-in-up" style={{ animationDelay: `${0.05 + idx * 0.04}s` }}>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">{field.label}</label>
                <input
                  type={field.type}
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}                className={`input-field ${errors?.[field.name] ? 'border-danger focus:ring-danger/30' : ''}`}
              />
                {errors?.[field.name] && <p className="mt-1 text-xs text-danger animate-fade-in-down">{errors[field.name]}</p>}
              </div>
            ))}

            <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min 6 characters"
                  className={`input-field pr-10 ${errors?.password ? 'border-danger focus:ring-danger/30' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600   transition-all duration-200 hover:scale-110"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors?.password && <p className="mt-1 text-xs text-danger animate-fade-in-down">{errors.password}</p>}
            </div>

            <div className="animate-fade-in-up" style={{ animationDelay: '0.35s' }}>
              <button type="submit" className="btn-primary w-full inline-flex items-center justify-center gap-2" disabled={loading}>
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </div>
          </form>

          <p className="text-center text-sm text-gray-500  mt-6 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:text-primary-dark font-medium transition-all duration-200 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
