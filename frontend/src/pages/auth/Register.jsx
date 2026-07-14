import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, User, Briefcase, ArrowRight } from 'lucide-react';

const Register = () => {
  const { register: registerUser, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const { register: registerField, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      role: 'Candidate',
    }
  });

  const selectedRole = watch('role');

  // Read role from query param if provided (e.g. ?role=Recruiter)
  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam && ['Candidate', 'Recruiter'].includes(roleParam)) {
      setValue('role', roleParam);
    }
  }, [searchParams, setValue]);

  const onSubmit = async (data) => {
    const result = await registerUser(data.name, data.email, data.password, data.role);
    if (result.success) {
      navigate(`/${data.role.toLowerCase()}/dashboard`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900">Create Account</h2>
        <p className="text-sm text-slate-500 mt-1">Get started with AI Recruitment platform</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        
        {/* Role Toggle Selector */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Select Account Role
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setValue('role', 'Candidate')}
              className={`flex items-center justify-center space-x-1.5 py-2.5 rounded-lg border text-sm font-semibold transition-all ${
                selectedRole === 'Candidate'
                  ? 'border-indigo-650 bg-indigo-50/20 text-indigo-600'
                  : 'border-slate-200 text-slate-505 hover:bg-slate-50'
              }`}
            >
              <User className="h-4 w-4" />
              <span>Candidate</span>
            </button>
            <button
              type="button"
              onClick={() => setValue('role', 'Recruiter')}
              className={`flex items-center justify-center space-x-1.5 py-2.5 rounded-lg border text-sm font-semibold transition-all ${
                selectedRole === 'Recruiter'
                  ? 'border-indigo-650 bg-indigo-50/20 text-indigo-600'
                  : 'border-slate-200 text-slate-505 hover:bg-slate-50'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              <span>Employer</span>
            </button>
          </div>
        </div>

        {/* Name Input */}
        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-1">
            Full Name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
            <input
              type="text"
              id="name"
              placeholder="John Doe"
              {...registerField('name', {
                required: 'Full name is required',
                minLength: { value: 2, message: 'Name must be at least 2 characters' }
              })}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:border-indigo-650 focus:outline-none transition-colors"
            />
          </div>
          {errors.name && (
            <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>
          )}
        </div>

        {/* Email Input */}
        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
            <input
              type="email"
              id="email"
              placeholder="name@company.com"
              {...registerField('email', {
                required: 'Email address is required',
                pattern: {
                  value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                  message: 'Invalid email address formats',
                },
              })}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:border-indigo-650 focus:outline-none transition-colors"
            />
          </div>
          {errors.email && (
            <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>
          )}
        </div>

        {/* Password Input */}
        <div>
          <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
            <input
              type="password"
              id="password"
              placeholder="••••••••"
              {...registerField('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' },
              })}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:border-indigo-650 focus:outline-none transition-colors"
            />
          </div>
          {errors.password && (
            <p className="text-xs text-rose-500 mt-1">{errors.password.message}</p>
          )}
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/10 hover:bg-indigo-500 hover:shadow-lg transition-all disabled:bg-slate-400"
        >
          {loading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
          ) : (
            <>
              <span>Sign Up</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

      </form>

      <div className="text-center text-xs text-slate-500">
        <span>Already have an account? </span>
        <Link to="/login" className="font-semibold text-indigo-650 hover:underline">
          Sign In
        </Link>
      </div>

    </div>
  );
};

export default Register;
