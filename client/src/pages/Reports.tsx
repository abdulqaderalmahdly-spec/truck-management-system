import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Loader2, Download, BarChart3, TrendingUp, TrendingDown } from "lucide-react";
import { toast } from "sonner";

export default function Reports() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const shipmentsQuery = trpc.shipments.list.useQuery();
  const revenueQuery = trpc.reports.revenue.useQuery({
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
  });
  const costsQuery = trpc.reports.costs.useQuery({
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
  });
  const profitQuery = trpc.reports.profit.useQuery({
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
  });

  const shipments = shipmentsQuery.data || [];
  const revenue = revenueQuery.data || 0;
  const costs = costsQuery.data || 0;
  const profit = profitQuery.data || 0;

  const handleExportPDF = () => {
    toast.info("سيتم إضافة ميزة تصدير PDF قريباً");
  };

  const handleExportExcel = () => {
    toast.info("سيتم إضافة ميزة تصدير Excel قريباً");
  };

  const isLoading = shipmentsQuery.isLoading || revenueQuery.isLoading || costsQuery.isLoading;

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="animate-spin w-8 h-8" />
        </div>
      </DashboardLayout>
    );
  }

  // Calculate statistics by driver
  const driverStats = shipments.reduce((acc: any, shipment) => {
    if (!acc[shipment.driverId]) {
      acc[shipment.driverId] = {
        revenue: 0,
        cost: 0,
        count: 0,
      };
    }
    acc[shipment.driverId].revenue += parseFloat(shipment.revenue.toString());
    acc[shipment.driverId].cost += parseFloat(shipment.transportCost.toString());
    acc[shipment.driverId].count += 1;
    return acc;
  }, {});

  // Calculate statistics by truck
  const truckStats = shipments.reduce((acc: any, shipment) => {
    if (!acc[shipment.truckId]) {
      acc[shipment.truckId] = {
        revenue: 0,
        cost: 0,
        count: 0,
      };
    }
    acc[shipment.truckId].revenue += parseFloat(shipment.revenue.toString());
    acc[shipment.truckId].cost += parseFloat(shipment.transportCost.toString());
    acc[shipment.truckId].count += 1;
    return acc;
  }, {});

  // Calculate statistics by route
  const routeStats = shipments.reduce((acc: any, shipment) => {
    const route = `${shipment.originCity} - ${shipment.destinationCity}`;
    if (!acc[route]) {
      acc[route] = {
        revenue: 0,
        cost: 0,
        count: 0,
      };
    }
    acc[route].revenue += parseFloat(shipment.revenue.toString());
    acc[route].cost += parseFloat(shipment.transportCost.toString());
    acc[route].count += 1;
    return acc;
  }, {});

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">التقارير والإيرادات</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExportPDF}>
              <Download className="w-4 h-4 ml-2" />
              تصدير PDF
            </Button>
            <Button variant="outline" onClick={handleExportExcel}>
              <Download className="w-4 h-4 ml-2" />
              تصدير Excel
            </Button>
          </div>
        </div>

        {/* Date Range Filter */}
        <Card>
          <CardHeader>
            <CardTitle>تصفية التقارير</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startDate">من التاريخ</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="endDate">إلى التاريخ</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي الإيرادات</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{revenue?.toFixed(2) || "0.00"} ر.ع</div>
              <p className="text-xs text-muted-foreground">من جميع الشحنات</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي التكاليف</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{costs?.toFixed(2) || "0.00"} ر.ع</div>
              <p className="text-xs text-muted-foreground">تكاليف النقل</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">صافي الربح</CardTitle>
              <BarChart3 className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{profit?.toFixed(2) || "0.00"} ر.ع</div>
              <p className="text-xs text-muted-foreground">الربح الإجمالي</p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Reports */}
        <Tabs defaultValue="summary" className="w-full">
          <TabsList>
            <TabsTrigger value="summary">الملخص</TabsTrigger>
            <TabsTrigger value="drivers">حسب السائق</TabsTrigger>
            <TabsTrigger value="trucks">حسب الشاحنة</TabsTrigger>
            <TabsTrigger value="routes">حسب الخط</TabsTrigger>
          </TabsList>

          <TabsContent value="summary">
            <Card>
              <CardHeader>
                <CardTitle>ملخص الشحنات</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="border rounded p-4">
                      <p className="text-sm text-muted-foreground">إجمالي الشحنات</p>
                      <p className="text-2xl font-bold">{shipments.length}</p>
                    </div>
                    <div className="border rounded p-4">
                      <p className="text-sm text-muted-foreground">قيد التنفيذ</p>
                      <p className="text-2xl font-bold">{shipments.filter(s => s.status === "in_progress").length}</p>
                    </div>
                    <div className="border rounded p-4">
                      <p className="text-sm text-muted-foreground">وصلت</p>
                      <p className="text-2xl font-bold">{shipments.filter(s => s.status === "arrived").length}</p>
                    </div>
                    <div className="border rounded p-4">
                      <p className="text-sm text-muted-foreground">ملغاة</p>
                      <p className="text-2xl font-bold">{shipments.filter(s => s.status === "canceled").length}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="drivers">
            <Card>
              <CardHeader>
                <CardTitle>الإيرادات حسب السائق</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right py-3 px-4">السائق</th>
                        <th className="text-right py-3 px-4">عدد الشحنات</th>
                        <th className="text-right py-3 px-4">الإيرادات</th>
                        <th className="text-right py-3 px-4">التكاليف</th>
                        <th className="text-right py-3 px-4">الربح</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(driverStats).map(([driverId, stats]: any) => (
                        <tr key={driverId} className="border-b hover:bg-muted">
                          <td className="py-3 px-4">سائق #{driverId}</td>
                          <td className="py-3 px-4">{stats.count}</td>
                          <td className="py-3 px-4">{stats.revenue.toFixed(2)} ر.ع</td>
                          <td className="py-3 px-4">{stats.cost.toFixed(2)} ر.ع</td>
                          <td className="py-3 px-4 font-medium">{(stats.revenue - stats.cost).toFixed(2)} ر.ع</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trucks">
            <Card>
              <CardHeader>
                <CardTitle>الإيرادات حسب الشاحنة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right py-3 px-4">الشاحنة</th>
                        <th className="text-right py-3 px-4">عدد الشحنات</th>
                        <th className="text-right py-3 px-4">الإيرادات</th>
                        <th className="text-right py-3 px-4">التكاليف</th>
                        <th className="text-right py-3 px-4">الربح</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(truckStats).map(([truckId, stats]: any) => (
                        <tr key={truckId} className="border-b hover:bg-muted">
                          <td className="py-3 px-4">شاحنة #{truckId}</td>
                          <td className="py-3 px-4">{stats.count}</td>
                          <td className="py-3 px-4">{stats.revenue.toFixed(2)} ر.ع</td>
                          <td className="py-3 px-4">{stats.cost.toFixed(2)} ر.ع</td>
                          <td className="py-3 px-4 font-medium">{(stats.revenue - stats.cost).toFixed(2)} ر.ع</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="routes">
            <Card>
              <CardHeader>
                <CardTitle>الإيرادات حسب خط السير</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right py-3 px-4">الخط</th>
                        <th className="text-right py-3 px-4">عدد الشحنات</th>
                        <th className="text-right py-3 px-4">الإيرادات</th>
                        <th className="text-right py-3 px-4">التكاليف</th>
                        <th className="text-right py-3 px-4">الربح</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(routeStats).map(([route, stats]: any) => (
                        <tr key={route} className="border-b hover:bg-muted">
                          <td className="py-3 px-4">{route}</td>
                          <td className="py-3 px-4">{stats.count}</td>
                          <td className="py-3 px-4">{stats.revenue.toFixed(2)} ر.ع</td>
                          <td className="py-3 px-4">{stats.cost.toFixed(2)} ر.ع</td>
                          <td className="py-3 px-4 font-medium">{(stats.revenue - stats.cost).toFixed(2)} ر.ع</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
