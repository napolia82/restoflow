import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { EMPLOYEE_COLORS } from "@shared/colors";
import { Users, Plus, Edit, Mail, Phone, Clock, DollarSign } from "lucide-react";
import { toast } from "sonner";

export default function Employees() {
  const { user } = useAuth();

  // 獲取員工列表
  const { data: employees, isLoading } = trpc.users.list.useQuery();

  // 獲取員工顏色
  const getEmployeeColor = (index: number) => {
    return EMPLOYEE_COLORS[index % EMPLOYEE_COLORS.length];
  };

  // 獲取角色顯示名稱
  const getRoleDisplay = (role: string) => {
    switch (role) {
      case "owner":
        return "老闆";
      case "manager":
        return "經理";
      case "staff":
        return "員工";
      default:
        return role;
    }
  };

  // 獲取僱傭類型顯示
  const getEmploymentTypeDisplay = (type: string | null) => {
    switch (type) {
      case "full_time":
        return "全職";
      case "part_time":
        return "兼職";
      default:
        return "未設定";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900">員工管理</h1>
          <p className="text-slate-600 mt-1">管理公司員工資料和權限</p>
        </div>
        {user?.role !== "staff" && (
          <Button
            onClick={() => toast.info("新增員工功能開發中")}
            className="bg-orange-500 hover:bg-orange-600"
          >
            <Plus className="mr-2" size={16} />
            新增員工
          </Button>
        )}
      </div>

      {/* Employee Statistics */}
      {user?.role !== "staff" && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <Users className="text-orange-600" size={24} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">總員工數</p>
                  <p className="text-2xl font-black text-slate-900">
                    {employees?.length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Clock className="text-green-600" size={24} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">全職員工</p>
                  <p className="text-2xl font-black text-slate-900">
                    {employees?.filter(e => e.employmentType === "full_time").length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Clock className="text-blue-600" size={24} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">兼職員工</p>
                  <p className="text-2xl font-black text-slate-900">
                    {employees?.filter(e => e.employmentType === "part_time").length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Employee List */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-slate-600">載入中...</p>
        </div>
      ) : employees && employees.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {employees.map((employee, index) => {
            const color = getEmployeeColor(index);
            
            return (
              <Card key={employee.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-black text-lg ${color.bg}`}
                      >
                        {employee.name?.charAt(0) || "?"}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{employee.name}</CardTitle>
                        <p className="text-sm text-slate-500">
                          {getRoleDisplay(employee.role)}
                        </p>
                      </div>
                    </div>
                    {user?.role !== "staff" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toast.info("編輯員工功能開發中")}
                      >
                        <Edit size={16} />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Email */}
                    {employee.email && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Mail size={16} className="text-slate-400" />
                        <span className="text-slate-600">{employee.email}</span>
                      </div>
                    )}

                    {/* Employment Type */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">僱傭類型</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        employee.employmentType === "full_time"
                          ? "bg-green-100 text-green-700"
                          : employee.employmentType === "part_time"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-700"
                      }`}>
                        {getEmploymentTypeDisplay(employee.employmentType)}
                      </span>
                    </div>

                    {/* Hourly Rate */}
                    {user?.role !== "staff" && employee.hourlyRate && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-500">時薪</span>
                        <span className="font-semibold text-orange-600">
                          HK$ {employee.hourlyRate}
                        </span>
                      </div>
                    )}

                    {/* Color Badge */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                      <span className="text-sm text-slate-500">員工顏色</span>
                      <div className="flex items-center space-x-2">
                        <div className={`w-6 h-6 rounded-full ${color.bg}`}></div>
                        <span className="text-sm font-medium">{color.name}</span>
                      </div>
                    </div>

                    {/* Join Date */}
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>加入日期</span>
                      <span>{new Date(employee.createdAt).toLocaleDateString("zh-TW")}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="mx-auto text-slate-300" size={48} />
            <p className="mt-4 text-slate-600">尚未有員工記錄</p>
            {user?.role !== "staff" && (
              <Button
                onClick={() => toast.info("新增員工功能開發中")}
                className="mt-4 bg-orange-500 hover:bg-orange-600"
              >
                立即新增
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Employee Color Legend */}
      <Card>
        <CardHeader>
          <CardTitle>員工顏色系統</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-600 mb-4">
            系統會自動為每位員工分配一個顏色,方便在排更日曆中快速識別。
          </p>
          <div className="grid grid-cols-5 md:grid-cols-10 gap-3">
            {EMPLOYEE_COLORS.map((color, index) => (
              <div key={index} className="flex flex-col items-center space-y-1">
                <div className={`w-10 h-10 rounded-full ${color.bg}`}></div>
                <span className="text-xs text-slate-600">{color.name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
