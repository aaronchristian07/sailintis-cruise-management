import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { DollarSign, PieChart, TrendingUp, Calendar, ShoppingBag, ArrowUpRight } from "react-feather";
import {
    ResponsiveContainer, PieChart as RechartsPie, Pie, Cell, Tooltip, Legend,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area
} from "recharts";
import { useSession } from "../../misc/SessionContext";
import { getPassengerId } from "../../util/Roles";

interface TransactionResponseDTO {
    transactionId: number;
    passengerId: number;
    voyageId: number;
    category: string;
    amount: number;
    transactionMade: string;
}

interface CategorySpendingDTO {
    category: string;
    amount: number;
}

const COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

const PassengerDashboardPage = () => {
    const { user } = useSession();
    const passengerId = useMemo(() => getPassengerId(user), [user]);

    const [transactions, setTransactions] = useState<TransactionResponseDTO[]>([]);
    const [totalSpending, setTotalSpending] = useState<number>(0);
    const [categorySpending, setCategorySpending] = useState<CategorySpendingDTO[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!passengerId) return;
            try {
                setLoading(true);
                const [txRes, totalRes, catRes] = await Promise.all([
                    invoke<TransactionResponseDTO[]>("get_passenger_transactions", { passengerId }),
                    invoke<number>("get_passenger_total_spending", { passengerId }),
                    invoke<CategorySpendingDTO[]>("get_passenger_category_spending", { passengerId })
                ]);
                setTransactions(txRes);
                setTotalSpending(totalRes);
                setCategorySpending(catRes);
            } catch (e) {
                console.error("Failed to load dashboard:", e);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [passengerId]);

    const transactionsToday = useMemo(() => {
        const todayStr = new Date().toISOString().split("T")[0];
        return transactions.filter(tx => tx.transactionMade.startsWith(todayStr));
    }, [transactions]);

    const totalSpendingToday = useMemo(() => {
        return transactionsToday.reduce((acc, curr) => acc + curr.amount, 0);
    }, [transactionsToday]);

    const chronologicalChartData = useMemo(() => {
        const groups: Record<string, number> = {};
        [...transactions].reverse().forEach(tx => {
            const dateLabel = new Date(tx.transactionMade).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric"
            });
            groups[dateLabel] = (groups[dateLabel] || 0) + tx.amount;
        });

        return Object.entries(groups).map(([date, amount]) => ({ date, amount }));
    }, [transactions]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] w-full animate-pulse">
                <p className="text-gray-400 font-medium">Assembling financial dashboard modules...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col p-6 max-w-6xl mx-auto w-full animate-fadeIn gap-6 text-black">

            <div>
                <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
                    <span>Financial Analytics</span>
                </h1>
                <p className="text-sm text-gray-500">Real-time expenditure summaries and interactive category allocations.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm relative overflow-hidden flex items-center gap-4">
                    <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                        <DollarSign size={24} />
                    </div>
                    <div>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Total Accumulative Outflow</span>
                        <h2 className="text-3xl font-black text-gray-900 mt-0.5">${totalSpending}</h2>
                    </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm relative overflow-hidden flex items-center gap-4">
                    <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Spent Today</span>
                        <h2 className="text-3xl font-black text-gray-900 mt-0.5">${totalSpendingToday}</h2>
                    </div>
                    {totalSpendingToday > 0 && (
                        <span className="absolute top-3 right-3 flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            Active Today <ArrowUpRight size={12} />
                        </span>
                    )}
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm relative overflow-hidden flex items-center gap-4">
                    <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
                        <ShoppingBag size={24} />
                    </div>
                    <div>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Transaction Count</span>
                        <h2 className="text-3xl font-black text-gray-900 mt-0.5">{transactions.length} Total</h2>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm lg:col-span-2 flex flex-col">
                    <div className="flex items-center gap-2 mb-4">
                        <TrendingUp size={18} className="text-blue-600" />
                        <h3 className="text-md font-bold text-gray-800">Spending Trends Over Time</h3>
                    </div>
                    <div className="w-full h-64 text-xs font-medium">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chronologicalChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="date" tickLine={false} stroke="#9ca3af" />
                                <YAxis tickLine={false} stroke="#9ca3af" />
                                <Tooltip formatter={(value) => [`$${value}`, 'Spent']} contentStyle={{ background: '#fff', borderRadius: '12px', border: '1px solid #e5e7eb' }} />
                                <Area type="monotone" dataKey="amount" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorAmount)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-col">
                    <div className="flex items-center gap-2 mb-4">
                        <PieChart size={18} className="text-blue-600" />
                        <h3 className="text-md font-bold text-gray-800">Category Allocations</h3>
                    </div>
                    <div className="w-full h-64 flex items-center justify-center text-xs">
                        {categorySpending.length === 0 ? (
                            <p className="text-gray-400">No categorizations found.</p>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <RechartsPie>
                                    <Pie
                                        data={categorySpending}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={4}
                                        dataKey="amount"
                                        nameKey="category"
                                    >
                                        {categorySpending.map((_, index) => (
                                            <Cell key={`pie-cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value) => [`$${value}`, 'Allocation']} />
                                    <Legend iconSize={8} iconType="circle" wrapperStyle={{ bottom: -5 }} />
                                </RechartsPie>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                    <h3 className="text-md font-bold text-gray-800 mb-4">Category Volume Contrast</h3>
                    <div className="w-full h-64 text-xs font-medium">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categorySpending} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="category" tickLine={false} stroke="#9ca3af" />
                                <YAxis tickLine={false} stroke="#9ca3af" />
                                <Tooltip formatter={(value) => [`$${value}`, 'Total Gross']} />
                                <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                                    {categorySpending.map((_, index) => (
                                        <Cell key={`bar-cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-col">
                    <h3 className="text-md font-bold text-gray-800 mb-2">Settlements Handled Today</h3>
                    <p className="text-xs text-gray-400 mb-4">Realtime audit logs matching standard active daily transactions.</p>

                    <div className="flex-1 overflow-y-auto max-h-[240px] flex flex-col gap-2 pr-1">
                        {transactionsToday.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full border border-dashed border-gray-200 rounded-xl py-12 text-gray-400">
                                <Calendar size={28} className="text-gray-300 mb-1" />
                                <p className="text-xs font-medium">No transactions executed yet today.</p>
                            </div>
                        ) : (
                            transactionsToday.map((tx) => (
                                <div key={tx.transactionId} className="flex items-center justify-between p-3 border border-gray-100 bg-gray-50 rounded-xl transition-all hover:bg-gray-100">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-gray-900 capitalize">{tx.category}</span>
                                        <span className="text-[10px] text-gray-400 font-medium">
                                            Time: {new Date(tx.transactionMade).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-sm font-black text-red-600">-${tx.amount}</span>
                                        <p className="text-[9px] text-gray-400 font-mono">ID #{tx.transactionId}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default PassengerDashboardPage;
