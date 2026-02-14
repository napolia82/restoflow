import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, ChevronRight, Plus, Users, Clock, Trash2, Link as LinkIcon } from "lucide-react";
import { getEmployeeColor } from "@shared/colors";
import { toast } from "sonner";

export default function Roster() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [modalTab, setModalTab] = useState<"add" | "cancel">("add");
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [showEmployeePanel, setShowEmployeePanel] = useState(true);
  const [filterUserId, setFilterUserId] = useState<number | null>(null);

  // 表單狀態
  const [form, setForm] = useState({
    userId: 0,
    date: "",
    startTime: "09:00",
    endTime: "18:00",
    startDate: "",
    endDate: "",
    repeatDays: [] as number[],
  });

  // 獲取數據
  const { data: users = [] } = trpc.users.list.useQuery();
  const { data: shifts = [], refetch: refetchShifts } = trpc.shifts.list.useQuery({
    startDate: `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-01`,
    endDate: `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 2).padStart(2, "0")}-01`,
  });

  // Mutations
  const createShift = trpc.shifts.create.useMutation({
    onSuccess: () => {
      toast.success("班次已新增");
      refetchShifts();
      setShowModal(false);
    },
  });

  const createBatch = trpc.shifts.createBatch.useMutation({
    onSuccess: (data) => {
      toast.success(`已新增 ${data.count} 個班次`);
      refetchShifts();
      setShowModal(false);
    },
  });

  const deleteShift = trpc.shifts.delete.useMutation({
    onSuccess: () => {
      toast.success("班次已刪除");
      refetchShifts();
    },
  });

  const deleteSeries = trpc.shifts.deleteSeries.useMutation({
    onSuccess: () => {
      toast.success("系列班次已刪除");
      refetchShifts();
    },
  });

  const deleteBatch = trpc.shifts.deleteBatch.useMutation({
    onSuccess: (data) => {
      toast.success(`已刪除 ${data.count} 個班次`);
      refetchShifts();
      setShowModal(false);
    },
  });

  // 過濾班次
  const filteredShifts = useMemo(() => {
    if (filterUserId === null) return shifts;
    return shifts.filter((s) => s.userId === filterUserId);
  }, [shifts, filterUserId]);

  // 計算每個員工的本月總工時
  const userHours = useMemo(() => {
    const hours: Record<number, number> = {};
    shifts.forEach((shift) => {
      const start = new Date(`2000-01-01T${shift.startTime}`);
      const end = new Date(`2000-01-01T${shift.endTime}`);
      const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      hours[shift.userId] = (hours[shift.userId] || 0) + duration;
    });
    return hours;
  }, [shifts]);

  // 生成月曆日期
  const monthDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startPadding = firstDay.getDay();
    const days: Date[] = [];

    // 前面的空白日期
    for (let i = startPadding - 1; i >= 0; i--) {
      days.push(new Date(year, month, -i));
    }

    // 當月日期
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    // 後面的空白日期
    while (days.length % 7 !== 0) {
      days.push(new Date(year, month + 1, days.length - startPadding - lastDay.getDate() + 1));
    }

    return days;
  }, [currentDate]);

  // 格式化日期
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // 處理日期點擊
  const handleDateClick = (date: Date) => {
    setForm({ ...form, date: formatDate(date), userId: users[0]?.id || 0 });
    setModalTab("add");
    setShowModal(true);
  };

  // 處理班次點擊
  const handleShiftClick = (shift: typeof shifts[0]) => {
    if (shift.seriesId) {
      const seriesCount = shifts.filter((s) => s.seriesId === shift.seriesId).length;
      if (
        confirm(
          `這是連續班次系列 (共 ${seriesCount} 個班次)\n\n` +
            `點擊「確定」僅刪除此班次\n` +
            `點擊「取消」返回`
        )
      ) {
        deleteShift.mutate({ shiftId: shift.id });
      }
    } else {
      if (confirm("確定要刪除此班次嗎?")) {
        deleteShift.mutate({ shiftId: shift.id });
      }
    }
  };

  // 處理批量新增
  const handleBatchAdd = () => {
    if (!form.startDate || !form.endDate || !form.userId) {
      toast.error("請填寫所有必填欄位");
      return;
    }

    const start = new Date(form.startDate);
    const end = new Date(form.endDate);
    const dates: string[] = [];

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      if (form.repeatDays.length === 0 || form.repeatDays.includes(d.getDay())) {
        dates.push(formatDate(d));
      }
    }

    if (dates.length === 0) {
      toast.error("沒有匹配的日期");
      return;
    }

    createBatch.mutate({
      userId: form.userId,
      dates,
      startTime: form.startTime,
      endTime: form.endTime,
      repeatDays: form.repeatDays,
    });
  };

  // 處理批量取消
  const handleBatchCancel = () => {
    if (!form.startDate || !form.endDate || !form.userId) {
      toast.error("請填寫所有必填欄位");
      return;
    }

    const start = new Date(form.startDate);
    const end = new Date(form.endDate);
    const dates: string[] = [];

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      if (form.repeatDays.length === 0 || form.repeatDays.includes(d.getDay())) {
        dates.push(formatDate(d));
      }
    }

    const matchCount = shifts.filter(
      (s) => s.userId === form.userId && dates.includes(s.date)
    ).length;

    if (matchCount === 0) {
      toast.error("沒有匹配的班次");
      return;
    }

    if (confirm(`將會刪除 ${matchCount} 個班次,確定要繼續嗎?`)) {
      deleteBatch.mutate({
        userId: form.userId,
        dates,
      });
    }
  };

  // 導航月份
  const navigateMonth = (direction: "prev" | "next") => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + (direction === "prev" ? -1 : 1));
    setCurrentDate(newDate);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        <div className="flex gap-6">
          {/* 左側員工面板 */}
          {showEmployeePanel && (
            <Card className="w-80 flex-shrink-0 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">公司員工</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowEmployeePanel(false)}
                >
                  ×
                </Button>
              </div>

              <div className="space-y-2">
                <Button
                  variant={filterUserId === null ? "default" : "outline"}
                  className="w-full justify-start"
                  onClick={() => setFilterUserId(null)}
                >
                  <Users className="w-4 h-4 mr-2" />
                  全部員工
                </Button>

                {users.map((user) => {
                  const color = getEmployeeColor(user.colorIndex || 0);
                  return (
                    <Button
                      key={user.id}
                      variant={filterUserId === user.id ? "default" : "outline"}
                      className="w-full justify-between"
                      onClick={() => setFilterUserId(user.id)}
                    >
                      <div className="flex items-center">
                        <div
                          className={`w-3 h-3 rounded-full mr-2 ${color.bg}`}
                        />
                        <span>{user.name}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {userHours[user.id]?.toFixed(1) || 0}h
                      </span>
                    </Button>
                  );
                })}
              </div>
            </Card>
          )}

          {/* 主要內容區 */}
          <div className="flex-1">
            {/* 頂部工具欄 */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                {!showEmployeePanel && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowEmployeePanel(true)}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    顯示員工
                  </Button>
                )}

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => navigateMonth("prev")}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>

                  <h2 className="text-2xl font-bold min-w-[200px] text-center">
                    {currentDate.getFullYear()} 年 {currentDate.getMonth() + 1} 月
                  </h2>

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => navigateMonth("next")}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>

                <Button
                  variant="outline"
                  onClick={() => setCurrentDate(new Date())}
                >
                  今天
                </Button>
              </div>

              <Button onClick={() => { setModalTab("add"); setShowModal(true); }}>
                <Plus className="w-4 h-4 mr-2" />
                排班中心
              </Button>
            </div>

            {/* 月曆 */}
            <Card className="p-6">
              <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
                {/* 星期標題 */}
                {["日", "一", "二", "三", "四", "五", "六"].map((day) => (
                  <div
                    key={day}
                    className="bg-muted p-3 text-center font-bold text-sm"
                  >
                    星期{day}
                  </div>
                ))}

                {/* 日期格子 */}
                {monthDays.map((date, idx) => {
                  const dateStr = formatDate(date);
                  const dayShifts = filteredShifts.filter((s) => s.date === dateStr);
                  const isToday = date.toDateString() === new Date().toDateString();
                  const isCurrentMonth = date.getMonth() === currentDate.getMonth();

                  return (
                    <div
                      key={idx}
                      onClick={() => isCurrentMonth && handleDateClick(date)}
                      className={`
                        bg-card p-2 min-h-[120px] cursor-pointer hover:bg-accent/50 transition-colors
                        ${!isCurrentMonth && "opacity-40"}
                        ${isToday && "ring-2 ring-primary"}
                      `}
                    >
                      <div className="text-sm font-medium mb-1">
                        {date.getDate()}
                      </div>

                      <div className="space-y-1">
                        {dayShifts.map((shift) => {
                          const user = users.find((u) => u.id === shift.userId);
                          const color = getEmployeeColor(user?.colorIndex || 0);

                          return (
                            <div
                              key={shift.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleShiftClick(shift);
                              }}
                              className={`
                                ${color.className}
                                text-xs px-2 py-1 rounded cursor-pointer
                                hover:opacity-80 transition-opacity
                                flex items-center justify-between
                              `}
                            >
                              <div className="flex items-center gap-1 truncate">
                                {shift.seriesId && <LinkIcon className="w-3 h-3 flex-shrink-0" />}
                                <span className="truncate">{user?.name}</span>
                              </div>
                              <span className="text-[10px] flex-shrink-0">
                                {shift.startTime}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* 排班中心彈窗 */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>排班中心</DialogTitle>
          </DialogHeader>

          <Tabs value={modalTab} onValueChange={(v) => setModalTab(v as "add" | "cancel")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="add">批量新增班次</TabsTrigger>
              <TabsTrigger value="cancel">批量取消班次</TabsTrigger>
            </TabsList>

            <TabsContent value="add" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>員工</Label>
                  <Select
                    value={String(form.userId)}
                    onValueChange={(v) => setForm({ ...form, userId: Number(v) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={String(user.id)}>
                          {user.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>開始日期</Label>
                  <Input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  />
                </div>

                <div>
                  <Label>結束日期</Label>
                  <Input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  />
                </div>

                <div>
                  <Label>開始時間</Label>
                  <Input
                    type="time"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  />
                </div>

                <div>
                  <Label>結束時間</Label>
                  <Input
                    type="time"
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label>重複星期 (不選則每天)</Label>
                <div className="flex gap-2 mt-2">
                  {["日", "一", "二", "三", "四", "五", "六"].map((day, idx) => (
                    <Button
                      key={idx}
                      variant={form.repeatDays.includes(idx) ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        const days = form.repeatDays.includes(idx)
                          ? form.repeatDays.filter((d) => d !== idx)
                          : [...form.repeatDays, idx];
                        setForm({ ...form, repeatDays: days });
                      }}
                    >
                      {day}
                    </Button>
                  ))}
                </div>
              </div>

              <DialogFooter>
                <Button onClick={handleBatchAdd} disabled={createBatch.isPending}>
                  確認新增
                </Button>
              </DialogFooter>
            </TabsContent>

            <TabsContent value="cancel" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>員工</Label>
                  <Select
                    value={String(form.userId)}
                    onValueChange={(v) => setForm({ ...form, userId: Number(v) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={String(user.id)}>
                          {user.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>開始日期</Label>
                  <Input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  />
                </div>

                <div>
                  <Label>結束日期</Label>
                  <Input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label>重複星期 (不選則每天)</Label>
                <div className="flex gap-2 mt-2">
                  {["日", "一", "二", "三", "四", "五", "六"].map((day, idx) => (
                    <Button
                      key={idx}
                      variant={form.repeatDays.includes(idx) ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        const days = form.repeatDays.includes(idx)
                          ? form.repeatDays.filter((d) => d !== idx)
                          : [...form.repeatDays, idx];
                        setForm({ ...form, repeatDays: days });
                      }}
                    >
                      {day}
                    </Button>
                  ))}
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="destructive"
                  onClick={handleBatchCancel}
                  disabled={deleteBatch.isPending}
                >
                  確認刪除
                </Button>
              </DialogFooter>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}
