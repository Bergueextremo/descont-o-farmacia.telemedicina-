
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import UserManagement from "@/components/UserManagement";
import AccessCodesAdmin from "@/components/AccessCodesAdmin";
import PartnerManagement from "@/components/PartnerManagement";
import ProntuarioManagement from "@/components/ProntuarioManagement";
import SellerManagement from "@/components/SellerManagement";
import {
  LayoutDashboard,
  Users,
  Handshake,
  FileText,
  Key,
  LogOut,
  ChevronRight,
  Contact,
  Eye,
  EyeOff,
  BarChart3
} from "lucide-react";
import Reports from "@/components/Reports";

// --- Sub-componente: Formulário de Login ---
function AdminLogin({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);
    if (error) {
      setError("Usuário ou senha inválidos. Tente novamente.");
    } else {
      onLoginSuccess();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md border">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Acesso Administrativo</h2>
          <p className="text-muted-foreground">Área restrita de gestão</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          {error && <p className="text-sm text-center text-red-600 bg-red-50 p-2 rounded">{error}</p>}
          <Button type="submit" className="w-full bg-green-700 hover:bg-green-800" disabled={loading}>
            {loading ? "Entrando..." : "Entrar"}
          </Button>
        </form>
      </div>
    </div>
  );
}

// --- Sub-componente: Dashboard com métricas ---
function DashboardMetrics() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeCodes: 0,
    pendingPartners: 0,
    totalProntuarios: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { count: usersCount } = await supabase.from('users').select('*', { count: 'exact', head: true });
      const { count: codesCount } = await supabase.from('access_codes').select('*', { count: 'exact', head: true }).eq('is_active', true);
      const { count: partnersCount } = await supabase.from('users').select('*', { count: 'exact', head: true }).eq('profile_type', 'partner').eq('approval_status', 'pending');
      const { count: prontuariosCount } = await supabase.from('partner_prontuarios').select('*', { count: 'exact', head: true });

      setStats({
        totalUsers: usersCount || 0,
        activeCodes: codesCount || 0,
        pendingPartners: partnersCount || 0,
        totalProntuarios: prontuariosCount || 0
      });
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Carregando estatísticas...</div>;

  const dashboardItems = [
    { title: "Total de Usuários", value: stats.totalUsers, description: "Usuários cadastrados", icon: Users, color: "text-blue-600" },
    { title: "Parceiros Pendentes", value: stats.pendingPartners, description: "Aguardando aprovação", icon: Handshake, color: "text-orange-600" },
    { title: "Total Prontuários", value: stats.totalProntuarios, description: "Registrados por parceiros", icon: FileText, color: "text-green-600" },
    { title: "Códigos Ativos", value: stats.activeCodes, description: "Códigos disponíveis", icon: Key, color: "text-purple-600" },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {dashboardItems.map((item, i) => (
        <Card key={i}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
            <item.icon className={`h-4 w-4 ${item.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{item.value}</div>
            <p className="text-xs text-muted-foreground">{item.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// --- Componente Principal do Dashboard Administrativo ---
function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "reports", label: "Relatórios", icon: BarChart3 },
    { id: "users", label: "Gestão Usuários", icon: Users },
    { id: "partners", label: "Parceiros / Contratos", icon: Handshake },
    { id: "sellers", label: "Vendedores", icon: Contact },
    { id: "prontuarios", label: "Prontuarios", icon: FileText },
    { id: "codes", label: "Códigos Acesso", icon: Key },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r hidden md:flex flex-col sticky top-0 h-screen shadow-sm">
        <div className="p-8 border-b">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-green-600 rounded-lg">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-black text-gray-900 tracking-tighter">Painel Admin</h1>
          </div>
          <p className="text-[10px] uppercase font-bold text-muted-foreground mt-2 tracking-widest bg-gray-100 px-2 py-0.5 rounded-full w-fit">Produção</p>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200 ${activeTab === item.id
                ? "bg-green-600 text-white shadow-lg shadow-green-200 scale-[1.02]"
                : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                }`}
            >
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-white' : 'text-gray-400'}`} />
              {item.label}
              {activeTab === item.id && <ChevronRight className="w-4 h-4 ml-auto opacity-50" />}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t">
          <Button onClick={handleLogout} variant="ghost" className="w-full flex justify-start gap-3 text-red-600 font-bold hover:text-red-700 hover:bg-red-50 rounded-xl">
            <LogOut className="w-5 h-5" /> Sair do Sistema
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-4 md:p-10">
          {activeTab === "dashboard" && (
            <div className="space-y-10">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">Resumo Geral</h2>
                  <p className="text-muted-foreground font-medium mt-1">Bem-vindo de volta ao centro de comando operacional.</p>
                </div>
                <Button onClick={() => setActiveTab('reports')} className="bg-gray-900 hover:bg-black rounded-xl px-6 h-11 font-bold shadow-lg">
                  <BarChart3 className="w-4 h-4 mr-2" /> Ver Estatísticas Detalhadas
                </Button>
              </div>
              <DashboardMetrics />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <Card className="border-none shadow-xl bg-white rounded-2xl overflow-hidden hover:scale-[1.01] transition-transform">
                  <CardHeader className="bg-green-50/50 pb-4"><CardTitle className="text-lg font-bold">Ações Prioritárias</CardTitle></CardHeader>
                  <CardContent className="space-y-3 pt-6">
                    <Button variant="outline" className="w-full justify-start rounded-xl border-gray-100 hover:bg-green-50 hover:text-green-700 font-bold" onClick={() => setActiveTab('partners')}>
                      <Handshake className="w-4 h-4 mr-2" /> Novos Parceiros Pendentes
                    </Button>
                    <Button variant="outline" className="w-full justify-start rounded-xl border-gray-100 hover:bg-green-50 hover:text-green-700 font-bold" onClick={() => setActiveTab('prontuarios')}>
                      <FileText className="w-4 h-4 mr-2" /> Auditar Prontuários
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "reports" && <Reports />}
          {activeTab === "users" && <UserManagement />}
          {activeTab === "partners" && <PartnerManagement />}
          {activeTab === "sellers" && <SellerManagement />}
          {activeTab === "prontuarios" && <ProntuarioManagement />}
          {activeTab === "codes" && <AccessCodesAdmin />}
        </div>
      </main>
    </div>
  );
}

export default function AdminPanelPage() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) return <div className="text-center py-20 flex flex-col items-center gap-4">
    <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
    Carregando...
  </div>;

  if (!session) {
    return <AdminLogin onLoginSuccess={() => window.location.reload()} />;
  }

  return <AdminDashboard />;
}
