import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Package, Plus, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export default function Inventory() {
  const { user } = useAuth();

  // 獲取食材列表
  const { data: inventory, isLoading } = trpc.inventory.list.useQuery();

  // 獲取供應商列表
  const { data: suppliers } = trpc.suppliers.list.useQuery();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900">食材管理</h1>
          <p className="text-slate-600 mt-1">管理食材庫存和供應商</p>
        </div>
        {user?.role !== "staff" && (
          <Button
            onClick={() => toast.info("新增食材功能開發中")}
            className="bg-orange-500 hover:bg-orange-600"
          >
            <Plus className="mr-2" size={16} />
            新增食材
          </Button>
        )}
      </div>

      {/* Inventory List */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-slate-600">載入中...</p>
        </div>
      ) : inventory && inventory.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {inventory.map((item) => {
            const isLowStock = parseFloat(item.quantity || "0") <= parseFloat(item.lowStockThreshold || "10");
            
            return (
              <Card key={item.id} className={isLowStock ? "border-red-300 bg-red-50" : ""}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{item.name}</span>
                    {isLowStock && (
                      <AlertTriangle className="text-red-500" size={20} />
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-500">庫存數量</span>
                      <span className={`font-semibold ${isLowStock ? "text-red-600" : ""}`}>
                        {item.quantity} {item.unit}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-500">單位成本</span>
                      <span className="font-semibold">HK$ {item.costPerUnit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-500">總值</span>
                      <span className="font-semibold text-orange-600">
                        HK$ {(parseFloat(item.quantity || "0") * parseFloat(item.costPerUnit || "0")).toFixed(2)}
                      </span>
                    </div>
                    {item.supplierId && (
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">供應商</span>
                        <span className="text-sm">
                          {suppliers?.find(s => s.id === item.supplierId)?.name || "未知"}
                        </span>
                      </div>
                    )}
                    {isLowStock && (
                      <div className="pt-2 border-t border-red-200">
                        <p className="text-xs text-red-600">⚠️ 庫存不足,請及時補貨</p>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toast.info("更新庫存功能開發中")}
                      className="flex-1"
                    >
                      更新庫存
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Package className="mx-auto text-slate-300" size={48} />
            <p className="mt-4 text-slate-600">尚未有食材記錄</p>
            {user?.role !== "staff" && (
              <Button
                onClick={() => toast.info("新增食材功能開發中")}
                className="mt-4 bg-orange-500 hover:bg-orange-600"
              >
                立即新增
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Suppliers Section */}
      {user?.role !== "staff" && (
        <div className="mt-8">
          <h2 className="text-2xl font-black text-slate-900 mb-4">供應商列表</h2>
          {suppliers && suppliers.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {suppliers.map((supplier) => (
                <Card key={supplier.id}>
                  <CardHeader>
                    <CardTitle>{supplier.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      {supplier.contact && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">聯絡人</span>
                          <span>{supplier.contact}</span>
                        </div>
                      )}
                      {supplier.phone && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">電話</span>
                          <span>{supplier.phone}</span>
                        </div>
                      )}
                      {supplier.email && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">電郵</span>
                          <span>{supplier.email}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-slate-600">尚未有供應商記錄</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
