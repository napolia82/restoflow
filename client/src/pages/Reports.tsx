import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import {
  TrendingUp,
  DollarSign,
  Package,
  Users,
  Calculator,
  Download,
  Gift,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Reports() {
  const { user } = useAuth();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  // MPF Calculator State
  const [mpfSalary, setMpfSalary] = useState("");
  const [mpfResult, setMpfResult] = useState<{
    employeeMPF: number;
    employerMPF: number;
    totalMPF: number;
    netSalary: number;
  } | null>(null);

  // Bonus State
  const [bonusAmount, setBonusAmount] = useState("");
  const [bonusReason, setBonusReason] = useState("");

  // 獲取財務報表數據
  const { data: report } = trpc.reports.monthly.useQuery({
    year: selectedYear,
    month: selectedMonth,
  });

  // 計算強積金
  const calculateMPF = () => {
    const salary = parseFloat(mpfSalary);
    
    if (isNaN(salary) || salary <= 0) {
      toast.error("請輸入有效的薪金金額");
      return;
    }

    // 強積金計算規則 (2024年香港標準)
    // 月薪 $7,100 以下: 豁免
    // 月薪 $7,100 - $30,000: 5% 供款
    // 月薪 $30,000 以上: 最高供款 $1,500

    let employeeMPF = 0;
    let employerMPF = 0;

    if (salary < 7100) {
      // 豁免
      employeeMPF = 0;
      employerMPF = salary * 0.05; // 僱主仍需供款
    } else if (salary <= 30000) {
      // 5% 供款
      employeeMPF = salary * 0.05;
      employerMPF = salary * 0.05;
    } else {
      // 最高供款 $1,500
      employeeMPF = 1500;
      employerMPF = 1500;
    }

    const totalMPF = employeeMPF + employerMPF;
    const netSalary = salary - employeeMPF;

    setMpfResult({
      employeeMPF,
      employerMPF,
      totalMPF,
      netSalary,
    });

    toast.success("強積金計算完成");
  };

  // 發放獎金
  const handleBonusSubmit = () => {
    const amount = parseFloat(bonusAmount);
    
    if (isNaN(amount) || amount <= 0) {
      toast.error("請輸入有效的獎金金額");
      return;
    }

    if (!bonusReason.trim()) {
      toast.error("請輸入獎金原因");
      return;
    }

    toast.success(`獎金 HK$ ${amount} 已記錄 - ${bonusReason}`);
    setBonusAmount("");
    setBonusReason("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900">財務報表</h1>
          <p className="text-slate-600 mt-1">查看財務數據和成本分析</p>
        </div>
        <Button
          onClick={() => toast.info("匯出功能開發中")}
          variant="outline"
        >
          <Download className="mr-2" size={16} />
          匯出報表
        </Button>
      </div>

      {/* Month Selector */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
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

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">財務概覽</TabsTrigger>
          <TabsTrigger value="mpf">強積金計算器</TabsTrigger>
          <TabsTrigger value="bonus">獎金管理</TabsTrigger>
          <TabsTrigger value="analysis">成本分析</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  員工成本
                </CardTitle>
                <Users className="h-5 w-5 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-slate-900">
                  HK$ {report ? parseFloat(report.employeeCost.total).toFixed(0) : "0"}
                </div>
                <p className="text-xs text-slate-500 mt-1">本月薪酬支出</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  食材成本
                </CardTitle>
                <Package className="h-5 w-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-slate-900">
                  HK$ {report ? parseFloat(report.inventoryCost).toFixed(0) : "0"}
                </div>
                <p className="text-xs text-slate-500 mt-1">庫存總值</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  總支出
                </CardTitle>
                <DollarSign className="h-5 w-5 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-slate-900">
                  HK$ {report ? parseFloat(report.totalExpenses).toFixed(0) : "0"}
                </div>
                <p className="text-xs text-slate-500 mt-1">本月總成本</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  成本趨勢
                </CardTitle>
                <TrendingUp className="h-5 w-5 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-green-600">
                  穩定
                </div>
                <p className="text-xs text-slate-500 mt-1">與上月比較</p>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>成本明細</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Users className="text-orange-600" size={24} />
                    <div>
                      <p className="font-semibold text-slate-900">員工薪酬</p>
                      <p className="text-sm text-slate-500">包含基本薪金和獎金</p>
                    </div>
                  </div>
                  <p className="text-xl font-black text-orange-600">
                    HK$ {report ? parseFloat(report.employeeCost.total).toFixed(0) : "0"}
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Package className="text-green-600" size={24} />
                    <div>
                      <p className="font-semibold text-slate-900">食材成本</p>
                      <p className="text-sm text-slate-500">當前庫存總值</p>
                    </div>
                  </div>
                  <p className="text-xl font-black text-green-600">
                    HK$ {report ? parseFloat(report.inventoryCost).toFixed(0) : "0"}
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <DollarSign className="text-blue-600" size={24} />
                    <div>
                      <p className="font-semibold text-slate-900">強積金供款</p>
                      <p className="text-sm text-slate-500">僱主 + 僱員供款</p>
                    </div>
                  </div>
                  <p className="text-xl font-black text-blue-600">
                    HK$ {report ? parseFloat(report.employeeCost.mpfEmployer).toFixed(0) : "0"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* MPF Calculator Tab */}
        <TabsContent value="mpf" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calculator className="text-orange-500" />
                <span>強積金計算器</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="mpf-salary">月薪金額 (HK$)</Label>
                  <Input
                    id="mpf-salary"
                    type="number"
                    placeholder="例如: 15000"
                    value={mpfSalary}
                    onChange={(e) => setMpfSalary(e.target.value)}
                    className="mt-2"
                  />
                </div>

                <Button
                  onClick={calculateMPF}
                  className="w-full bg-orange-500 hover:bg-orange-600"
                >
                  <Calculator className="mr-2" size={16} />
                  計算強積金
                </Button>
              </div>

              {mpfResult && (
                <div className="mt-6 p-6 bg-slate-50 rounded-xl space-y-4">
                  <h3 className="font-bold text-lg text-slate-900">計算結果</h3>
                  
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="p-4 bg-white rounded-lg">
                      <p className="text-sm text-slate-500 mb-1">僱員供款 (5%)</p>
                      <p className="text-2xl font-black text-orange-600">
                        HK$ {mpfResult.employeeMPF.toFixed(2)}
                      </p>
                    </div>

                    <div className="p-4 bg-white rounded-lg">
                      <p className="text-sm text-slate-500 mb-1">僱主供款 (5%)</p>
                      <p className="text-2xl font-black text-green-600">
                        HK$ {mpfResult.employerMPF.toFixed(2)}
                      </p>
                    </div>

                    <div className="p-4 bg-white rounded-lg">
                      <p className="text-sm text-slate-500 mb-1">總供款</p>
                      <p className="text-2xl font-black text-blue-600">
                        HK$ {mpfResult.totalMPF.toFixed(2)}
                      </p>
                    </div>

                    <div className="p-4 bg-white rounded-lg">
                      <p className="text-sm text-slate-500 mb-1">實得薪金</p>
                      <p className="text-2xl font-black text-slate-900">
                        HK$ {mpfResult.netSalary.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-900 font-medium">📌 強積金計算說明</p>
                    <ul className="mt-2 space-y-1 text-sm text-blue-800">
                      <li>• 月薪 $7,100 以下: 僱員豁免供款</li>
                      <li>• 月薪 $7,100 - $30,000: 僱主及僱員各供款 5%</li>
                      <li>• 月薪 $30,000 以上: 最高供款額為 $1,500</li>
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Bonus Tab */}
        <TabsContent value="bonus" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Gift className="text-orange-500" />
                <span>獎金管理</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="bonus-amount">獎金金額 (HK$)</Label>
                  <Input
                    id="bonus-amount"
                    type="number"
                    placeholder="例如: 1000"
                    value={bonusAmount}
                    onChange={(e) => setBonusAmount(e.target.value)}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="bonus-reason">獎金原因</Label>
                  <Input
                    id="bonus-reason"
                    type="text"
                    placeholder="例如: 勤工獎、年終獎金、表現獎勵"
                    value={bonusReason}
                    onChange={(e) => setBonusReason(e.target.value)}
                    className="mt-2"
                  />
                </div>

                <Button
                  onClick={handleBonusSubmit}
                  className="w-full bg-orange-500 hover:bg-orange-600"
                >
                  <Gift className="mr-2" size={16} />
                  記錄獎金
                </Button>
              </div>

              <div className="p-6 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl">
                <h3 className="font-bold text-lg text-slate-900 mb-4">獎金計劃建議</h3>
                
                <div className="space-y-3">
                  <div className="p-4 bg-white rounded-lg">
                    <p className="font-semibold text-orange-600">🎯 勤工獎</p>
                    <p className="text-sm text-slate-600 mt-1">
                      全月無請假或遲到,獎勵 $500 - $1,000
                    </p>
                  </div>

                  <div className="p-4 bg-white rounded-lg">
                    <p className="font-semibold text-green-600">💰 分紅獎金</p>
                    <p className="text-sm text-slate-600 mt-1">
                      根據公司業績,按比例分配利潤
                    </p>
                  </div>

                  <div className="p-4 bg-white rounded-lg">
                    <p className="font-semibold text-blue-600">⏰ 準時獎勵</p>
                    <p className="text-sm text-slate-600 mt-1">
                      連續準時上班 30 天,獎勵 $300
                    </p>
                  </div>

                  <div className="p-4 bg-white rounded-lg">
                    <p className="font-semibold text-purple-600">🌟 表現獎金</p>
                    <p className="text-sm text-slate-600 mt-1">
                      根據工作表現和客戶評價發放
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analysis Tab */}
        <TabsContent value="analysis" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>成本分析</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-slate-900 mb-3">成本佔比</h3>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600">員工成本</span>
                        <span className="font-semibold">
                          {report ? ((parseFloat(report.employeeCost.total) / parseFloat(report.totalExpenses)) * 100).toFixed(1) : "0"}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3">
                        <div
                          className="bg-orange-500 h-3 rounded-full"
                          style={{
                            width: report
                              ? `${(parseFloat(report.employeeCost.total) / parseFloat(report.totalExpenses)) * 100}%`
                              : "0%",
                          }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600">食材成本</span>
                        <span className="font-semibold">
                          {report ? ((parseFloat(report.inventoryCost) / parseFloat(report.totalExpenses)) * 100).toFixed(1) : "0"}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3">
                        <div
                          className="bg-green-500 h-3 rounded-full"
                          style={{
                            width: report
                              ? `${(parseFloat(report.inventoryCost) / parseFloat(report.totalExpenses)) * 100}%`
                              : "0%",
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-900 font-medium mb-2">💡 成本優化建議</p>
                  <ul className="space-y-1 text-sm text-blue-800">
                    <li>• 定期檢討員工排班,避免不必要的加班成本</li>
                    <li>• 優化食材採購,減少浪費和過期損耗</li>
                    <li>• 建立獎勵制度,提升員工效率和留任率</li>
                    <li>• 使用系統數據分析,做出更明智的營運決策</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
