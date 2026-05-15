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
import { Fingerprint, LogIn, ShieldCheck } from 'lucide-react';

const schema = z.object({
  email: z.string().min(1, '请输入邮箱').email('邮箱格式不正确'),
  password: z.string().min(1, '请输入密码'),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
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
      await login(data);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response: { data: { message: string } } }).response?.data?.message
          : undefined;
      setServerError(msg || '登录失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid gap-8 lg:grid-cols-[1fr_27rem] lg:items-center">
        <section className="hidden lg:block animate-card-enter">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/38 px-4 py-2 text-sm font-semibold text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.78),0_12px_32px_rgba(15,23,42,0.08)] backdrop-blur-2xl">
            <ShieldCheck className="h-4 w-4 text-[#007aff]" />
            Apple Glass
          </div>
          <h1 className="mt-8 max-w-xl text-6xl font-semibold leading-[1.02] tracking-[-0.055em] text-slate-950">
            轻盈进入你的账户空间。
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-slate-600">
            半透明层叠、细腻高光和系统级圆角，让登录界面更接近 iOS 的 Liquid Glass 质感。
          </p>
          <div className="mt-9 grid max-w-lg grid-cols-3 gap-3">
            {['安全会话', '自动续期', '本地验证'].map((item) => (
              <div key={item} className="rounded-[1.35rem] border border-white/70 bg-white/35 px-4 py-3 text-sm font-semibold text-slate-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.68),0_12px_32px_rgba(15,23,42,0.06)] backdrop-blur-2xl">
                {item}
              </div>
            ))}
          </div>
        </section>

        <GlassCard className="w-full" delay={200}>
        <div className="text-center mb-8 animate-fade-in" style={{ animationDelay: '400ms' }}>
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[1.4rem] border border-white/80 bg-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_18px_40px_rgba(0,122,255,0.12)] backdrop-blur-2xl">
            <LogIn className="w-7 h-7 text-[#007aff]" />
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-slate-950">欢迎回来</h1>
          <p className="text-muted-foreground mt-2 text-sm">使用你的账户继续</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {serverError && (
            <div className="text-sm text-red-600 bg-red-50/70 border border-red-100/80 rounded-2xl px-4 py-3 animate-fade-in backdrop-blur-xl">
              {serverError}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">邮箱</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              {...register('email')}
              className={errors.email ? 'border-red-300 focus-visible:border-red-400 focus-visible:ring-red-100' : ''}
            />
            {errors.email && (
              <p className="text-xs text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">密码</Label>
            <Input
              id="password"
              type="password"
              placeholder="密码"
              {...register('password')}
              className={errors.password ? 'border-red-300 focus-visible:border-red-400 focus-visible:ring-red-100' : ''}
            />
            {errors.password && (
              <p className="text-xs text-red-500">{errors.password.message}</p>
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
              '登 录'
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-8 animate-fade-in" style={{ animationDelay: '600ms' }}>
          还没有账户？{' '}
          <Link to="/register" className="text-[#007aff] hover:text-[#0a84ff] font-medium transition-colors">
            立即注册
          </Link>
        </p>

        <div className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-slate-400">
          <Fingerprint className="h-3.5 w-3.5" />
          受保护的本地会话
        </div>
      </GlassCard>
      </div>
    </div>
  );
}
