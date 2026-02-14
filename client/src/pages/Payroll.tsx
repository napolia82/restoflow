import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { DollarSign, Download, Calendar as CalendarIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Payroll() {
  const { user } = useAuth();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  // 獲取薪酬記錄
  const { data: payrolls, isLoading } = trpc.payroll.list.useQuery({
    year: selectedYear,
    month: selectedMonth,
  });

  // 計算薪酬
  const calculateMutation = trpc.payroll.calculate.useMutation({
    onSuccess: () => {
      toast.success("薪酬已計算");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const handleGenerate = () => {
    // 這裡需要為每個員工計算薪酬
    // 簡化版本:只顯示提示
    toast.info("薪酬計算功能開發中");
  };

  // 如果是員工,只顯示自己的薪酬
  const displayPayrolls = user?.role === "staff" 
    ? payrolls?.filter(p => p.userId === user.id)
    : payrolls;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900">薪酬管理</h1>
          <p className="text-slate-600 mt-1">管理員工薪酬和強積金</p>
        </div>
        {user?.role !== "staff" && (
          <Button
            onClick={handleGenerate}
          disabled={calculateMutation.isPending}
          className="bg-orange-500 hover:bg-orange-600"
        >
          <DollarSign className="mr-2" size={16} />
          {calculateMutation.isPending ? "計算中..." : "計算薪酬"}
          </Button>
        )}
      </div>

      {/* Month Selector */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <CalendarIcon className="text-slate-400" size={20} />
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="px-4 py-2 border border-slate-200 rounded-lg"
            >
              {[2024, 2025, 2026].map((year) => (
                <option key={year} value={year}>
                  {year} 年
                </option>
              ))}
            </select>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="px-4 py-2 border border-slate-200 rounded-lg"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                <option key={month} value={month}>
                  {month} 月
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Payroll List */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-slate-600">載入中...</p>
        </div>
      ) : displayPayrolls && displayPayrolls.length > 0 ? (
        <div className="grid gap-4">
          {displayPayrolls.map((payroll) => (
            <Card key={payroll.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>員工 ID: {payroll.userId}</span>
                  <span className="text-2xl font-black text-orange-500">
                    HK$ {(
                      parseFloat(payroll.baseSalary || "0") +
                      parseFloat(payroll.totalBonus || "0")
                    ).toFixed(2)}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-slate-500">總工時</p>
                    <p className="text-lg font-semibold">{payroll.totalHours} 小時</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">基本薪金</p>
                    <p className="text-lg font-semibold">HK$ {payroll.baseSalary}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">僱主強積金</p>
                    <p className="text-lg font-semibold">HK$ {payroll.employerMPF}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">僱員強積金</p>
                    <p className="text-lg font-semibold">HK$ {payroll.employeeMPF}</p>
                  </div>
                  {payroll.totalBonus && parseFloat(payroll.totalBonus) > 0 && (
                    <div>
                      <p className="text-sm text-slate-500">獎金</p>
                      <p className="text-lg font-semibold text-green-600">
                        HK$ {payroll.totalBonus}
                      </p>
                    </div>
                  )}
                </div>
                {user?.role !== "staff" && (
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <Button variant="outline" size="sm">
                      <Download size={16} className="mr-2" />
                      下載薪酬單
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <DollarSign className="mx-auto text-slate-300" size={48} />
            <p className="mt-4 text-slate-600">
              {user?.role === "staff" 
                ? "本月尚未有薪酬記錄"
                : "尚未生成本月薪酬記錄"}
            </p>
            {user?.role !== "staff" && (
              <Button
                onClick={handleGenerate}
                className="mt-4 bg-orange-500 hover:bg-orange-600"
              >
                立即生成
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
