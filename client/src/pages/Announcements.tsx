import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Bell, Plus, AlertCircle, Info, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function Announcements() {
  const { user } = useAuth();

  // 獲取公告列表
  const { data: announcements, isLoading } = trpc.announcements.list.useQuery();

  // 獲取優先級圖標和顏色
  const getPriorityDisplay = (priority: string) => {
    switch (priority) {
      case "high":
        return {
          icon: <Bell size={16} />,
          label: "重要",
          className: "bg-orange-100 text-orange-700",
        };
      case "normal":
        return {
          icon: <Info size={16} />,
          label: "一般",
          className: "bg-blue-100 text-blue-700",
        };
      case "low":
        return {
          icon: <CheckCircle size={16} />,
          label: "低",
          className: "bg-slate-100 text-slate-700",
        };
      default:
        return {
          icon: <Info size={16} />,
          label: "一般",
          className: "bg-blue-100 text-blue-700",
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900">公告管理</h1>
          <p className="text-slate-600 mt-1">發布和查看公司公告及通知</p>
        </div>
        {user?.role !== "staff" && (
          <Button
            onClick={() => toast.info("發布公告功能開發中")}
            className="bg-orange-500 hover:bg-orange-600"
          >
            <Plus className="mr-2" size={16} />
            發布公告
          </Button>
        )}
      </div>

      {/* Announcements List */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-slate-600">載入中...</p>
        </div>
      ) : announcements && announcements.length > 0 ? (
        <div className="space-y-4">
          {announcements.map((announcement) => {
            const priority = getPriorityDisplay(announcement.priority);
            
            return (
              <Card
                key={announcement.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${priority.className}`}>
                          {priority.icon}
                          <span>{priority.label}</span>
                        </span>
                        <span className="text-xs text-slate-500">
                          {new Date(announcement.createdAt).toLocaleString("zh-TW")}
                        </span>
                      </div>
                      <CardTitle className="text-xl">{announcement.title}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                    {announcement.content}
                  </p>
                  
                  <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-sm text-slate-500">
                      <span>發布者 ID:</span>
                      <span className="font-medium text-slate-700">
                        {announcement.createdBy}
                      </span>
                    </div>
                    {user?.role !== "staff" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toast.info("編輯公告功能開發中")}
                      >
                        編輯
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Bell className="mx-auto text-slate-300" size={48} />
            <p className="mt-4 text-slate-600">目前沒有公告</p>
            {user?.role !== "staff" && (
              <Button
                onClick={() => toast.info("發布公告功能開發中")}
                className="mt-4 bg-orange-500 hover:bg-orange-600"
              >
                發布第一則公告
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quick Templates */}
      {user?.role !== "staff" && (
        <Card>
          <CardHeader>
            <CardTitle>公告範本</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2">
              <Button
                variant="outline"
                className="justify-start h-auto py-4"
                onClick={() => toast.info("使用範本功能開發中")}
              >
                <div className="text-left">
                  <p className="font-semibold">📅 排班通知</p>
                  <p className="text-xs text-slate-500 mt-1">
                    提醒員工查看最新排班表
                  </p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="justify-start h-auto py-4"
                onClick={() => toast.info("使用範本功能開發中")}
              >
                <div className="text-left">
                  <p className="font-semibold">🎉 獎金通知</p>
                  <p className="text-xs text-slate-500 mt-1">
                    公布獎金發放詳情
                  </p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="justify-start h-auto py-4"
                onClick={() => toast.info("使用範本功能開發中")}
              >
                <div className="text-left">
                  <p className="font-semibold">⚠️ 重要提醒</p>
                  <p className="text-xs text-slate-500 mt-1">
                    緊急事項通知
                  </p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="justify-start h-auto py-4"
                onClick={() => toast.info("使用範本功能開發中")}
              >
                <div className="text-left">
                  <p className="font-semibold">📦 庫存提醒</p>
                  <p className="text-xs text-slate-500 mt-1">
                    食材庫存不足警告
                  </p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
