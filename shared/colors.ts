/**
 * 員工顏色系統 - 10 種預設顏色
 * 根據員工的 colorIndex (0-9) 自動分配顏色
 */
export const EMPLOYEE_COLORS = [
  {
    name: "藍色",
    bg: "bg-blue-500",
    text: "text-white",
    border: "border-blue-600",
    hover: "hover:bg-blue-600",
    className: "employee-color-0",
  },
  {
    name: "綠色",
    bg: "bg-green-500",
    text: "text-white",
    border: "border-green-600",
    hover: "hover:bg-green-600",
    className: "employee-color-1",
  },
  {
    name: "紫色",
    bg: "bg-purple-500",
    text: "text-white",
    border: "border-purple-600",
    hover: "hover:bg-purple-600",
    className: "employee-color-2",
  },
  {
    name: "粉紅",
    bg: "bg-pink-500",
    text: "text-white",
    border: "border-pink-600",
    hover: "hover:bg-pink-600",
    className: "employee-color-3",
  },
  {
    name: "琥珀",
    bg: "bg-amber-500",
    text: "text-slate-900",
    border: "border-amber-600",
    hover: "hover:bg-amber-600",
    className: "employee-color-4",
  },
  {
    name: "紅色",
    bg: "bg-red-500",
    text: "text-white",
    border: "border-red-600",
    hover: "hover:bg-red-600",
    className: "employee-color-5",
  },
  {
    name: "靛藍",
    bg: "bg-indigo-500",
    text: "text-white",
    border: "border-indigo-600",
    hover: "hover:bg-indigo-600",
    className: "employee-color-6",
  },
  {
    name: "青色",
    bg: "bg-teal-500",
    text: "text-white",
    border: "border-teal-600",
    hover: "hover:bg-teal-600",
    className: "employee-color-7",
  },
  {
    name: "橙色",
    bg: "bg-orange-500",
    text: "text-white",
    border: "border-orange-600",
    hover: "hover:bg-orange-600",
    className: "employee-color-8",
  },
  {
    name: "天藍",
    bg: "bg-cyan-500",
    text: "text-white",
    border: "border-cyan-600",
    hover: "hover:bg-cyan-600",
    className: "employee-color-9",
  },
] as const;

/**
 * 根據員工索引獲取顏色配置
 */
export function getEmployeeColor(colorIndex: number) {
  return EMPLOYEE_COLORS[colorIndex % EMPLOYEE_COLORS.length];
}
