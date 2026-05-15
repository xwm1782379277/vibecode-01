import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import { BookOpen, LogOut, User as UserIcon, Mail, Calendar, ShieldCheck } from 'lucide-react';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const joinedAt = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('zh-CN')
    : '尚未同步';

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-5xl flex-col">
        <header className="liquid-glass flex items-center justify-between rounded-[1.75rem] px-5 py-4 animate-card-enter">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#007aff]">Account</p>
            <p className="mt-1 text-sm text-slate-500">Apple Glass 账户中心</p>
          </div>
          <Button
            onClick={logout}
            variant="outline"
            className="h-10"
          >
            <LogOut className="w-4 h-4" />
            退出
          </Button>
        </header>

        <main className="flex flex-1 flex-col justify-center py-8">
          <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch">
            <div className="liquid-glass relative min-h-[22rem] rounded-[2.25rem] p-8 animate-card-enter">
              <div className="absolute -right-20 -top-24 h-56 w-56 rounded-full bg-[#5ac8fa]/30 blur-3xl" />
              <div className="absolute -bottom-24 left-12 h-52 w-52 rounded-full bg-white/80 blur-3xl" />
              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/42 px-3 py-1.5 text-sm font-semibold text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-2xl">
                  <ShieldCheck className="h-4 w-4 text-[#007aff]" />
                  会话已保护
                </div>
                <h1 className="mt-8 text-5xl font-semibold leading-[1.03] tracking-[-0.055em] text-slate-950 sm:text-6xl">
                  你好，{user?.username}
                </h1>
                <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
                  你的账户会话已经恢复。这个面板采用液态玻璃层叠效果，适合继续扩展个人资料和系统设置。
                </p>
              </div>
            </div>

            <div className="liquid-glass rounded-[2.25rem] p-7 animate-card-enter" style={{ animationDelay: '120ms' }}>
              <div className="flex items-center gap-4">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-[1.35rem] border border-white/80 bg-white/48 text-[#007aff] shadow-[inset_0_1px_0_rgba(255,255,255,0.82),0_18px_40px_rgba(0,122,255,0.11)] backdrop-blur-2xl">
                  <span className="text-2xl font-semibold">
                    {user?.username?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{user?.username}</p>
                  <p className="mt-1 text-sm text-slate-500">当前登录用户</p>
                </div>
              </div>

              <div className="mt-7 space-y-3">
                <InfoRow icon={<UserIcon />} label="用户名" value={user?.username || '暂无'} />
                <InfoRow icon={<Mail />} label="邮箱" value={user?.email || '暂无'} />
                <InfoRow icon={<Calendar />} label="注册日期" value={joinedAt} />
              </div>
            </div>
          </section>

          <section className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              ['认证方式', 'JWT 会话'],
              ['会话刷新', '自动续期'],
              ['账户状态', '正常'],
            ].map(([label, value], index) => (
              <div
                key={label}
                className="liquid-glass rounded-[1.75rem] p-5 animate-card-enter"
                style={{ animationDelay: `${220 + index * 80}ms` }}
              >
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-2 font-semibold text-slate-900">{value}</p>
              </div>
            ))}
          </section>

          <section className="mt-6">
            <Link
              to="/knowledge"
              className="liquid-glass group flex items-center justify-between rounded-[1.75rem] p-5 transition hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-[1.1rem] border border-white/80 bg-white/48 text-[#007aff] shadow-[inset_0_1px_0_rgba(255,255,255,0.82)] backdrop-blur-2xl">
                  <BookOpen className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-slate-950">Obsidian 知识库</p>
                  <p className="mt-1 text-sm text-slate-500">同步 GitHub vault，浏览笔记、标签和双链关系</p>
                </div>
              </div>
              <span className="text-sm font-medium text-[#007aff] group-hover:text-[#0a84ff]">打开</span>
            </Link>
          </section>
        </main>
      </div>
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: ReactElement;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-[1.35rem] border border-white/68 bg-white/38 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-2xl">
      <span className="text-slate-400 [&_svg]:h-4 [&_svg]:w-4">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="truncate text-sm font-medium text-slate-800">{value}</p>
      </div>
    </div>
  );
}
