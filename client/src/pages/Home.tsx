import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import {
  Calendar,
  DollarSign,
  Package,
  TrendingUp,
  Users,
  AlertTriangle,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user } = useAuth();
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  // 獲取今日班次
  const { data: shifts } = trpc.shifts.list.useQuery({
    startDate: currentDate.toISOString().split("T")[0],
    endDate: currentDate.toISOString().split("T")[0],
  });

  // 獲取本月薪酬統計
  const { data: payrolls } = trpc.payroll.list.useQuery({
    year: currentYear,
    month: currentMonth,
  });

  // 獲取庫存數據
  const { data: inventory } = trpc.inventory.list.useQuery();

  // 獲取最新公告
  const { data: announcements } = trpc.announcements.list.useQuery();

  // 計算統計數據
  const todayShiftsCount = shifts?.length || 0;
  const lowStockItems = inventory?.filter(
    (item) => parseFloat(item.quantity || "0") <= parseFloat(item.lowStockThreshold || "10")
  ).length || 0;
  
  const totalPayroll = payrolls?.reduce((sum, p) => {
    return sum + parseFloat(p.baseSalary || "0") + parseFloat(p.totalBonus || "0");
  }, 0) || 0;

  const latestAnnouncements = announcements?.slice(0, 3) || [];

  // 根據角色顯示不同的歡迎訊息
  const getRoleDisplay = () => {
    switch (user?.role) {
      case "owner":
        return "老闆";
      case "manager":
        return "經理";
      case "staff":
        return "員工";
      default:
        return "用戶";
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-3xl p-8 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-black mb-2">
              歡迎回來, {user?.name || "用戶"}!
            </h1>
            <p className="text-orange-100 text-lg">
              {getRoleDisplay()} · {currentDate.toLocaleDateString("zh-TW", {
                year: "numeric",
                month: "long",
                day: "numeric",
                weekday: "long",
              })}
            </p>
          </div>
          <div className="hidden md:block">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Calendar className="w-12 h-12" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              今日班次
            </CardTitle>
            <Calendar className="h-5 w-5 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900">{todayShiftsCount}</div>
            <p className="text-xs text-slate-500 mt-1">
              {todayShiftsCount > 0 ? "進行中" : "今日無班次"}
            </p>
          </CardContent>
        </Card>

        {user?.role !== "staff" && (
          <>
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  本月薪酬
                </CardTitle>
                <DollarSign className="h-5 w-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-slate-900">
                  HK$ {totalPayroll.toFixed(0)}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {payrolls?.length || 0} 位員工
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  庫存警告
                </CardTitle>
                <Package className="h-5 w-5 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-slate-900">{lowStockItems}</div>
                <p className="text-xs text-slate-500 mt-1">
                  {lowStockItems > 0 ? "項目需要補貨" : "庫存充足"}
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  系統狀態
                </CardTitle>
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-green-600">正常</div>
                <p className="text-xs text-slate-500 mt-1">所有功能運作中</p>
              </CardContent>
            </Card>
          </>
        )}

        {user?.role === "staff" && (
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                我的薪酬
              </CardTitle>
              <DollarSign className="h-5 w-5 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-slate-900">
                HK$ {
                  payrolls
                    ?.filter(p => p.userId === user.id)
                    .reduce((sum, p) => sum + parseFloat(p.baseSalary || "0"), 0)
                    .toFixed(0) || "0"
                }
              </div>
              <p className="text-xs text-slate-500 mt-1">本月薪酬</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Schedule */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="text-orange-500" />
              <span>今日班次</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {shifts && shifts.length > 0 ? (
              <div className="space-y-3">
                {shifts.slice(0, 5).map((shift) => (
                  <div
                    key={shift.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        員工 ID: {shift.userId}
                      </p>
                      <p className="text-sm text-slate-500">
                        {shift.startTime} - {shift.endTime}
                      </p>
                    </div>
                    <div className="text-sm font-medium text-orange-600">
                      {(() => {
                        const start = new Date(`2000-01-01T${shift.startTime}`);
                        const end = new Date(`2000-01-01T${shift.endTime}`);
                        const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
                        return `${hours.toFixed(1)} 小時`;
                      })()}
                    </div>
                  </div>
                ))}
                {shifts.length > 5 && (
                  <Link href="/roster">
                    <a className="block text-center text-sm text-orange-600 hover:text-orange-700 font-medium mt-2">
                      查看全部 {shifts.length} 個班次 →
                    </a>
                  </Link>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="mx-auto text-slate-300 mb-3" size={48} />
                <p className="text-slate-500">今日沒有排班</p>
                <Link href="/roster">
                  <a className="inline-block mt-3 text-sm text-orange-600 hover:text-orange-700 font-medium">
                    前往排更 →
                  </a>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Latest Announcements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="text-orange-500" />
              <span>最新公告</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {latestAnnouncements.length > 0 ? (
              <div className="space-y-3">
                {latestAnnouncements.map((announcement) => (
                  <div
                    key={announcement.id}
                    className="p-3 bg-slate-50 rounded-lg"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900 mb-1">
                          {announcement.title}
                        </p>
                        <p className="text-sm text-slate-600 line-clamp-2">
                          {announcement.content}
                        </p>
                        <p className="text-xs text-slate-400 mt-2">
                          {new Date(announcement.createdAt).toLocaleDateString("zh-TW")}
                        </p>
                      </div>
                      {announcement.priority === "high" && (
                        <AlertTriangle className="text-red-500 ml-2" size={20} />
                      )}
                    </div>
                  </div>
                ))}
                <Link href="/announcements">
                  <a className="block text-center text-sm text-orange-600 hover:text-orange-700 font-medium mt-2">
                    查看所有公告 →
                  </a>
                </Link>
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="mx-auto text-slate-300 mb-3" size={48} />
                <p className="text-slate-500">暫無公告</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alert (Only for managers and owners) */}
      {user?.role !== "staff" && lowStockItems > 0 && (
        <Card className="border-amber-300 bg-amber-50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-amber-900">
              <AlertTriangle className="text-amber-600" />
              <span>庫存警告</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-amber-800 mb-3">
              有 {lowStockItems} 項食材庫存不足,請及時補貨
            </p>
            <Link href="/inventory">
              <a className="inline-block px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium">
                前往查看 →
              </a>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>快速操作</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-3">
            <Link href="/roster">
              <a className="flex items-center space-x-3 p-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl hover:shadow-lg transition-all">
                <Calendar size={24} />
                <div>
                  <p className="font-bold">排更管理</p>
                  <p className="text-xs text-orange-100">管理員工班次</p>
                </div>
              </a>
            </Link>
            <Link href="/payroll">
              <a className="flex items-center space-x-3 p-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:shadow-lg transition-all">
                <DollarSign size={24} />
                <div>
                  <p className="font-bold">薪酬管理</p>
                  <p className="text-xs text-green-100">查看薪酬記錄</p>
                </div>
              </a>
            </Link>
            <Link href="/inventory">
              <a className="flex items-center space-x-3 p-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:shadow-lg transition-all">
                <Package size={24} />
                <div>
                  <p className="font-bold">食材管理</p>
                  <p className="text-xs text-blue-100">管理庫存</p>
                </div>
              </a>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
