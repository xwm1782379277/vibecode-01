import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import GlassCard from '../components/GlassCard';
import { KeyRound, UserPlus } from 'lucide-react';

const schema = z
  .object({
    username: z.string().min(2, '用户名至少 2 个字符'),
    email: z.string().min(1, '请输入邮箱').email('邮箱格式不正确'),
    password: z.string().min(6, '密码至少 6 个字符'),
    confirmPassword: z.string().min(1, '请确认密码'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: '两次输入的密码不一致',
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: registerUser, isAuthenticated, isLoading: authLoading } = useAuth();
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/60 border-t-[#007aff] rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (data: FormData) => {
    setServerError('');
    setSubmitting(true);
    try {
      await registerUser({
        username: data.username,
        email: data.email,
        password: data.password,
      });
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response: { data: { message: string } } }).response?.data?.message
          : undefined;
      setServerError(msg || '注册失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid gap-8 lg:grid-cols-[1fr_27rem] lg:items-center">
        <section className="hidden lg:block animate-card-enter">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/38 px-4 py-2 text-sm font-semibold text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.78),0_12px_32px_rgba(15,23,42,0.08)] backdrop-blur-2xl">
            <KeyRound className="h-4 w-4 text-[#007aff]" />
            Secure Setup
          </div>
          <h1 className="mt-8 max-w-xl text-6xl font-semibold leading-[1.02] tracking-[-0.055em] text-slate-950">
            创建一个新的安全账户。
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-slate-600">
            以 iOS 系统界面为灵感，减少视觉噪声，只保留清晰、柔软、可触摸的账户设置体验。
          </p>
          <div className="liquid-glass mt-9 rounded-[1.75rem] p-5">
            <p className="text-sm font-semibold text-slate-900">账户保护</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              密码会在后端加密保存，表单会先完成格式校验，再创建本地会话。
            </p>
          </div>
        </section>

        <GlassCard className="w-full" delay={200}>
        <div className="text-center mb-8 animate-fade-in" style={{ animationDelay: '400ms' }}>
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[1.4rem] border border-white/80 bg-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_18px_40px_rgba(0,122,255,0.12)] backdrop-blur-2xl">
            <UserPlus className="w-7 h-7 text-[#007aff]" />
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-slate-950">创建账户</h1>
          <p className="text-muted-foreground mt-2 text-sm">填写信息以继续</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="text-sm text-red-600 bg-red-50/70 border border-red-100/80 rounded-2xl px-4 py-3 animate-fade-in backdrop-blur-xl">
              {serverError}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="username">用户名</Label>
            <Input id="username" placeholder="你的用户名" {...register('username')} />
            {errors.username && <p className="text-xs text-red-500">{errors.username.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">邮箱</Label>
            <Input id="email" type="email" placeholder="your@email.com" {...register('email')} />
            {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">密码</Label>
            <Input id="password" type="password" placeholder="至少 6 个字符" {...register('password')} />
            {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">确认密码</Label>
            <Input id="confirmPassword" type="password" placeholder="再次输入密码" {...register('confirmPassword')} />
            {errors.confirmPassword && (
              <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-12 text-[15px]"
          >
            {submitting ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              '注 册'
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-8 animate-fade-in" style={{ animationDelay: '600ms' }}>
          已有账户？{' '}
          <Link to="/login" className="text-[#007aff] hover:text-[#0a84ff] font-medium transition-colors">
            去登录
          </Link>
        </p>
      </GlassCard>
      </div>
    </div>
  );
}
