import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import GlassCard from '../components/GlassCard';
import { LogOut, User as UserIcon, Mail, Calendar } from 'lucide-react';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <GlassCard className="w-full max-w-lg" delay={200}>
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-violet-500/30 to-cyan-400/30 border border-white/10 mb-6">
            <span className="font-display text-3xl font-bold text-violet-300">
              {user?.username?.charAt(0).toUpperCase()}
            </span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-foreground">
            你好，{user?.username}
          </h1>
          <p className="text-muted-foreground mt-2">欢迎回来</p>
        </div>

        <div className="space-y-3 mb-8">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <UserIcon className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-foreground">{user?.username}</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <Mail className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-foreground">{user?.email}</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString('zh-CN')
                : '—'}
            </span>
          </div>
        </div>

        <Button
          onClick={logout}
          variant="outline"
          className="w-full border-white/10 hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors"
        >
          <LogOut className="w-4 h-4 mr-2" />
          退出登录
        </Button>
      </GlassCard>
    </div>
  );
}
