import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Calendar,
  DollarSign,
  Package,
  TrendingUp,
  Bell,
  Users,
  HelpCircle,
  CheckCircle,
} from "lucide-react";

export default function Guide() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-900">使用說明</h1>
        <p className="text-slate-600 mt-1">RestoFlow 餐飲管理系統完整操作指南</p>
      </div>

      {/* Quick Start */}
      <Card className="bg-gradient-to-r from-orange-50 to-amber-50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="text-orange-500" />
            <span>快速開始</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <p className="font-semibold text-slate-900">登入系統</p>
                <p className="text-sm text-slate-600">
                  使用您的帳戶登入 RestoFlow 系統
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <p className="font-semibold text-slate-900">查看首頁概覽</p>
                <p className="text-sm text-slate-600">
                  首頁顯示今日班次、本月薪酬統計和庫存警告
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <p className="font-semibold text-slate-900">開始使用各項功能</p>
                <p className="text-sm text-slate-600">
                  透過左側選單進入不同功能模組
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feature Guides */}
      <Tabs defaultValue="roster" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
          <TabsTrigger value="roster">排更</TabsTrigger>
          <TabsTrigger value="payroll">薪酬</TabsTrigger>
          <TabsTrigger value="inventory">食材</TabsTrigger>
          <TabsTrigger value="reports">報表</TabsTrigger>
          <TabsTrigger value="announcements">公告</TabsTrigger>
          <TabsTrigger value="employees">員工</TabsTrigger>
        </TabsList>

        {/* Roster Guide */}
        <TabsContent value="roster" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="text-orange-500" />
                <span>排更管理系統</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-3">功能介紹</h3>
                <p className="text-slate-700 leading-relaxed">
                  排更管理系統是 RestoFlow 的核心功能,採用類似 Google Calendar 的設計,讓您輕鬆管理員工班次。
                  系統自動為每位員工分配獨特的顏色標識,方便在日曆上快速識別。
                </p>
              </div>

              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-3">如何使用</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">📅 新增單個班次</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                      <li>在月曆上點擊任意日期</li>
                      <li>系統會自動打開排班中心並填入該日期</li>
                      <li>選擇員工、輸入開始和結束時間</li>
                      <li>點擊「新增班次」按鈕</li>
                    </ol>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">📋 批量排班</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                      <li>點擊右上角「排班中心」按鈕</li>
                      <li>選擇「批量新增班次」標籤</li>
                      <li>設定日期範圍(例如: 2月1日 - 2月7日)</li>
                      <li>選擇重複星期(例如: 逢星期一、三、五)</li>
                      <li>選擇員工和時間</li>
                      <li>點擊「批量新增」</li>
                    </ol>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">🗑️ 刪除班次</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                      <li>點擊日曆上的班次卡片</li>
                      <li>如果是單次班次,直接確認刪除</li>
                      <li>如果是連續系列班次,選擇「僅刪除此班次」或「刪除整個系列」</li>
                    </ol>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">🔍 員工篩選</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                      <li>點擊左側員工面板中的員工名字</li>
                      <li>日曆只會顯示該員工的班次</li>
                      <li>點擊「全部員工」返回完整視圖</li>
                      <li>員工面板會顯示每個員工本月的總工時</li>
                    </ol>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-900 font-medium mb-2">💡 實用技巧</p>
                <ul className="space-y-1 text-sm text-blue-800">
                  <li>• 員工顏色是自動分配的,系統提供 10 種不同顏色</li>
                  <li>• 連續班次會顯示 🔗 圖標,方便識別</li>
                  <li>• 批量排班時,系統會自動生成系列 ID</li>
                  <li>• 可以隨時切換月份查看不同時期的排班</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payroll Guide */}
        <TabsContent value="payroll" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="text-orange-500" />
                <span>薪酬管理系統</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-3">功能介紹</h3>
                <p className="text-slate-700 leading-relaxed">
                  薪酬管理系統自動計算員工工時和薪金,支援 Part-time 和 Full-time 混合管理。
                  系統會根據排更記錄自動統計工時,並計算應付薪金。
                </p>
              </div>

              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-3">如何使用</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">📊 查看薪酬記錄</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                      <li>進入「薪酬管理」頁面</li>
                      <li>選擇年份和月份</li>
                      <li>查看所有員工的薪酬記錄</li>
                      <li>點擊「查看詳情」查看個別員工的詳細資料</li>
                    </ol>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">💰 薪酬計算規則</p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                      <li>基本薪金 = 工時 × 時薪</li>
                      <li>加班費 = 超時工時 × 時薪 × 1.5</li>
                      <li>獎金根據設定的獎金計劃發放</li>
                      <li>強積金自動計算(僱主和僱員各 5%)</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-900 font-medium mb-2">💡 實用技巧</p>
                <ul className="space-y-1 text-sm text-blue-800">
                  <li>• Full-time 員工通常設定每月工時上限(例如 160 小時)</li>
                  <li>• Part-time 員工按實際工時計算</li>
                  <li>• 系統會自動標記超時工作的員工</li>
                  <li>• 可以匯出薪酬報表為 PDF 或 Excel</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Inventory Guide */}
        <TabsContent value="inventory" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="text-orange-500" />
                <span>食材管理系統</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-3">功能介紹</h3>
                <p className="text-slate-700 leading-relaxed">
                  食材管理系統幫助您追蹤庫存、管理供應商和控制成本。
                  員工可以輸入食材數量,經理可以查看供應商資料和價格。
                </p>
              </div>

              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-3">如何使用</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">📦 更新庫存</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                      <li>進入「食材管理」頁面</li>
                      <li>找到要更新的食材</li>
                      <li>點擊「更新庫存」按鈕</li>
                      <li>輸入新的數量</li>
                      <li>系統會自動記錄更新時間和操作人員</li>
                    </ol>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">🏪 管理供應商</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                      <li>切換到「供應商」標籤</li>
                      <li>查看所有供應商的聯絡資料</li>
                      <li>點擊「新增供應商」添加新的供應商</li>
                      <li>記錄供應商的產品和價格</li>
                    </ol>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">⚠️ 低庫存警告</p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                      <li>系統會自動標記低於最低庫存量的食材</li>
                      <li>首頁會顯示低庫存警告</li>
                      <li>可以設定每種食材的最低庫存量</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-900 font-medium mb-2">💡 實用技巧</p>
                <ul className="space-y-1 text-sm text-blue-800">
                  <li>• 定期盤點庫存,確保數據準確</li>
                  <li>• 記錄每次進貨的日期和數量</li>
                  <li>• 比較不同供應商的價格,選擇最優方案</li>
                  <li>• 設定合理的最低庫存量,避免缺貨</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Guide */}
        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="text-orange-500" />
                <span>財務報表系統</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-3">功能介紹</h3>
                <p className="text-slate-700 leading-relaxed">
                  財務報表系統提供完整的成本分析和財務數據,包括員工成本、食材成本和營運支出。
                  系統還內建強積金計算器和獎金管理功能。
                </p>
              </div>

              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-3">主要功能</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">📊 財務概覽</p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                      <li>查看本月員工成本、食材成本和總支出</li>
                      <li>成本趨勢分析(與上月比較)</li>
                      <li>成本明細和佔比分析</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">🧮 強積金計算器</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                      <li>輸入員工的月薪金額</li>
                      <li>點擊「計算強積金」</li>
                      <li>系統會顯示僱員供款、僱主供款和實得薪金</li>
                      <li>計算規則符合香港強積金標準</li>
                    </ol>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">🎁 獎金管理</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                      <li>輸入獎金金額和原因</li>
                      <li>系統會記錄獎金發放記錄</li>
                      <li>查看獎金計劃建議(勤工獎、分紅、準時獎勵等)</li>
                    </ol>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">📈 成本分析</p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                      <li>查看各項成本的佔比</li>
                      <li>視覺化圖表顯示成本分布</li>
                      <li>成本優化建議</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-900 font-medium mb-2">💡 強積金計算規則</p>
                <ul className="space-y-1 text-sm text-blue-800">
                  <li>• 月薪 $7,100 以下: 僱員豁免供款,僱主仍需供款 5%</li>
                  <li>• 月薪 $7,100 - $30,000: 僱主及僱員各供款 5%</li>
                  <li>• 月薪 $30,000 以上: 最高供款額為 $1,500</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Announcements Guide */}
        <TabsContent value="announcements" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="text-orange-500" />
                <span>公告管理系統</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-3">功能介紹</h3>
                <p className="text-slate-700 leading-relaxed">
                  公告管理系統讓管理層可以發布重要通知給所有員工,支援不同優先級的公告。
                  員工可以查看所有公告和每日備注。
                </p>
              </div>

              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-3">如何使用</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">📢 發布公告</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                      <li>點擊「發布公告」按鈕</li>
                      <li>輸入公告標題和內容</li>
                      <li>選擇優先級(重要/一般/低)</li>
                      <li>點擊「發布」</li>
                    </ol>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">📋 使用範本</p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                      <li>排班通知: 提醒員工查看最新排班表</li>
                      <li>獎金通知: 公布獎金發放詳情</li>
                      <li>重要提醒: 緊急事項通知</li>
                      <li>庫存提醒: 食材庫存不足警告</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-900 font-medium mb-2">💡 實用技巧</p>
                <ul className="space-y-1 text-sm text-blue-800">
                  <li>• 重要公告會以紅色邊框標示</li>
                  <li>• 定期發布公告保持團隊溝通暢順</li>
                  <li>• 使用範本可以快速發布常見類型的公告</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Employees Guide */}
        <TabsContent value="employees" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="text-orange-500" />
                <span>員工管理系統</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-3">功能介紹</h3>
                <p className="text-slate-700 leading-relaxed">
                  員工管理系統讓您管理所有員工的基本資料、僱傭類型和時薪。
                  系統會自動為每位員工分配一個顏色,方便在排更日曆中識別。
                </p>
              </div>

              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-3">如何使用</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">👤 新增員工</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                      <li>點擊「新增員工」按鈕</li>
                      <li>輸入員工姓名、電郵和聯絡資料</li>
                      <li>選擇僱傭類型(全職/兼職)</li>
                      <li>設定時薪</li>
                      <li>分配角色(老闆/經理/員工)</li>
                    </ol>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">✏️ 編輯員工資料</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
                      <li>在員工卡片上點擊「編輯」按鈕</li>
                      <li>更新員工資料</li>
                      <li>儲存變更</li>
                    </ol>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-semibold text-slate-900 mb-2">🎨 員工顏色系統</p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                      <li>系統自動為每位員工分配 10 種顏色之一</li>
                      <li>顏色會在排更日曆和所有相關頁面顯示</li>
                      <li>方便快速識別不同員工的班次</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-900 font-medium mb-2">💡 角色權限說明</p>
                <ul className="space-y-1 text-sm text-blue-800">
                  <li>• <strong>老闆</strong>: 可以查看所有數據和管理所有功能</li>
                  <li>• <strong>經理</strong>: 可以管理排班、查看供應商資料</li>
                  <li>• <strong>員工</strong>: 只能查看自己的班次和薪酬,更新食材庫存</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* FAQ */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <HelpCircle className="text-orange-500" />
            <span>常見問題</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="font-semibold text-slate-900 mb-2">Q: 如何修改員工的時薪?</p>
              <p className="text-sm text-slate-700">
                A: 進入「員工管理」頁面,點擊員工卡片上的「編輯」按鈕,即可修改時薪和其他資料。
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="font-semibold text-slate-900 mb-2">Q: 批量排班時,如何設定重複星期?</p>
              <p className="text-sm text-slate-700">
                A: 在批量新增班次時,可以勾選「逢星期幾」的選項,系統會自動在指定日期範圍內的這些星期幾新增班次。
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="font-semibold text-slate-900 mb-2">Q: 強積金計算器的計算規則是什麼?</p>
              <p className="text-sm text-slate-700">
                A: 系統按照香港強積金標準計算:月薪 $7,100 以下僱員豁免供款;$7,100-$30,000 各供款 5%;$30,000 以上最高供款 $1,500。
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="font-semibold text-slate-900 mb-2">Q: 如何查看某個員工的所有班次?</p>
              <p className="text-sm text-slate-700">
                A: 在排更頁面,點擊左側員工面板中的員工名字,日曆會只顯示該員工的班次。點擊「全部員工」返回完整視圖。
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="font-semibold text-slate-900 mb-2">Q: 系統支援多店舖管理嗎?</p>
              <p className="text-sm text-slate-700">
                A: 是的,系統支援多店舖管理。每間店舖可以獨立管理員工、排班和庫存,老闆可以查看所有店舖的數據。
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Support */}
      <Card className="bg-gradient-to-r from-orange-50 to-amber-50">
        <CardContent className="py-6">
          <div className="text-center">
            <h3 className="font-bold text-lg text-slate-900 mb-2">需要更多幫助?</h3>
            <p className="text-slate-700 mb-4">
              如果您在使用過程中遇到任何問題,歡迎聯絡我們的技術支援團隊。
            </p>
            <div className="flex items-center justify-center space-x-4 text-sm text-slate-600">
              <span>📧 support@restoflow.com</span>
              <span>📞 +852 1234 5678</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
