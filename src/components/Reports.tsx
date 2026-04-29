import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    Cell
} from "recharts";
import {
    TrendingUp,
    Users,
    Award,
    Calendar,
    ArrowUpRight,
    UserCheck,
    ShieldCheck
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";

export default function Reports() {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalPatients: 0,
        lpPatients: 0,
        internalPatients: 0,
        activeSellers: 0
    });
    const [chartData, setChartData] = useState<any[]>([]);
    const [sellerRanking, setSellerRanking] = useState<any[]>([]);

    useEffect(() => {
        fetchReportData();
    }, []);

    const fetchReportData = async () => {
        setLoading(true);
        try {
            // 1. Fetch patients for stats and charts
            const { data: patients, error: pError } = await supabase
                .from('seller_clients')
                .select('*');

            if (pError) throw pError;

            // 2. Fetch sellers for ranking
            const { data: sellersData, error: sError } = await supabase.functions.invoke('admin-actions', {
                body: { action: 'list_sellers' }
            });

            const sellersResult = typeof sellersData === 'string' ? JSON.parse(sellersData) : sellersData;
            const sellers = sellersResult?.sellers || [];

            // Calculate Stats
            const total = patients?.length || 0;
            const lp = patients?.filter(p => p.registration_source === 'lp').length || 0;
            const internal = total - lp;

            setStats({
                totalPatients: total,
                lpPatients: lp,
                internalPatients: internal,
                activeSellers: sellers.length
            });

            // Group by Date for Chart (Last 7 days)
            const last7Days = [...Array(7)].map((_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - i);
                return d.toISOString().split('T')[0];
            }).reverse();

            const dailyData = last7Days.map(date => {
                const count = patients?.filter(p => p.created_at?.startsWith(date)).length || 0;
                // Format date for display (DD/MM)
                const displayDate = date.split('-').reverse().slice(0, 2).join('/');
                return { name: displayDate, total: count };
            });

            setChartData(dailyData);

            // Seller Ranking
            const ranking = sellers.map((s: any) => {
                const count = patients?.filter(p => p.seller_id === s.id).length || 0;
                return {
                    id: s.id,
                    name: s.name,
                    code: s.access_codes?.[0]?.code || "S/C",
                    total: count
                };
            }).sort((a: any, b: any) => b.total - a.total).slice(0, 5);

            setSellerRanking(ranking);

        } catch (err) {
            console.error("Erro ao carregar relatórios:", err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-muted-foreground font-medium">Gerando relatórios analíticos...</p>
        </div>
    );

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8 pb-12"
        >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold flex items-center gap-3 text-gray-900 tracking-tight">
                        <TrendingUp className="w-8 h-8 text-green-600" /> Relatórios & Performance
                    </h2>
                    <p className="text-muted-foreground text-sm mt-1">Análise volumétrica de cadastros e ranking de consultores.</p>
                </div>
                <div className="flex items-center gap-2 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
                    <Badge variant="secondary" className="bg-green-50 text-green-700 hover:bg-green-100 px-3 py-1 font-bold">
                        Operação Online
                    </Badge>
                </div>
            </div>

            {/* Hero Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Pacientes"
                    value={stats.totalPatients}
                    icon={Users}
                    trend="+12%"
                    color="bg-blue-600"
                    description="Base total integrada"
                />
                <StatCard
                    title="Via Landing Page"
                    value={stats.lpPatients}
                    icon={ArrowUpRight}
                    trend="+8%"
                    color="bg-green-600"
                    description="Cadastros orgânicos"
                />
                <StatCard
                    title="Via Consultores"
                    value={stats.internalPatients}
                    icon={UserCheck}
                    trend="+15%"
                    color="bg-purple-600"
                    description="Vendas diretas"
                />
                <StatCard
                    title="Consultores Ativos"
                    value={stats.activeSellers}
                    icon={ShieldCheck}
                    color="bg-amber-600"
                    description="Equipe de vendas"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Chart Column */}
                <Card className="lg:col-span-2 border-none shadow-xl bg-white rounded-2xl overflow-hidden">
                    <CardHeader className="border-b border-gray-50 pb-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-lg font-bold text-gray-900">Volume de Cadastros</CardTitle>
                                <CardDescription>Evolução nos últimos 7 dias</CardDescription>
                            </div>
                            <Calendar className="w-5 h-5 text-gray-400" />
                        </div>
                    </CardHeader>
                    <CardContent className="pt-8">
                        <div className="h-[350px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                                        dy={10}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                                    />
                                    <Tooltip
                                        cursor={{ fill: '#f8fafc' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="total" radius={[6, 6, 0, 0]} barSize={40}>
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#16a34a' : '#22c55e80'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Ranking Column */}
                <Card className="border-none shadow-xl bg-white rounded-2xl overflow-hidden">
                    <CardHeader className="bg-gray-900 text-white pb-6">
                        <div className="flex items-center gap-2">
                            <Award className="w-6 h-6 text-amber-400" />
                            <div>
                                <CardTitle className="text-lg font-bold">Ranking de Vendas</CardTitle>
                                <CardDescription className="text-gray-400">Top 5 Consultores</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader className="bg-gray-50/50">
                                <TableRow className="border-none">
                                    <TableHead className="text-[10px] uppercase font-bold text-gray-500 pl-6 py-3">Consultor</TableHead>
                                    <TableHead className="text-[10px] uppercase font-bold text-gray-500 text-right pr-6">Total</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sellerRanking.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={2} className="text-center py-10 text-muted-foreground text-xs italic">
                                            Nenhum dado disponível.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    sellerRanking.map((seller, idx) => (
                                        <TableRow key={seller.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                            <TableCell className="pl-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${idx === 0 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'}`}>
                                                        {idx + 1}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-gray-900">{seller.name}</p>
                                                        <p className="text-[10px] font-mono text-muted-foreground font-bold">{seller.code}</p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right pr-6">
                                                <Badge className="bg-green-100 text-green-700 border-none font-bold">
                                                    {seller.total}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                        <div className="p-4 flex justify-center">
                            <p className="text-[10px] text-muted-foreground font-medium italic">Dados atualizados em tempo real.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </motion.div>
    );
}

function StatCard({ title, value, icon: Icon, trend, color, description }: any) {
    return (
        <Card className="border-none shadow-lg hover:shadow-xl transition-all duration-300 group cursor-default h-full overflow-hidden">
            <CardContent className="p-6 relative">
                <div className={`absolute top-0 right-0 w-24 h-24 ${color} opacity-[0.03] rounded-bl-full group-hover:opacity-[0.05] transition-opacity`} />
                <div className="flex items-start justify-between">
                    <div className="space-y-4">
                        <div className={`p-2 w-fit rounded-xl ${color} shadow-lg shadow-${color.split('-')[1]}-200/50`}>
                            <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{title}</p>
                            <h3 className="text-3xl font-black text-gray-900 mt-1">{value}</h3>
                            <p className="text-[10px] text-muted-foreground mt-1 font-medium">{description}</p>
                        </div>
                    </div>
                    {trend && (
                        <Badge className="bg-green-50 text-green-700 border-none font-bold text-[10px] px-1.5 py-0">
                            {trend}
                        </Badge>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
