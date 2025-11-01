import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, Truck, Users, Package, Wrench, TrendingUp } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  
  // Fetch statistics
  const trucksQuery = trpc.trucks.list.useQuery();
  const driversQuery = trpc.drivers.list.useQuery();
  const shipmentsQuery = trpc.shipments.list.useQuery();
  const maintenanceQuery = trpc.maintenance.records.list.useQuery();
  const revenueQuery = trpc.reports.revenue.useQuery({});
  const profitQuery = trpc.reports.profit.useQuery({});

  const isLoading = trucksQuery.isLoading || driversQuery.isLoading || shipmentsQuery.isLoading;

  const trucks = trucksQuery.data || [];
  const drivers = driversQuery.data || [];
  const shipments = shipmentsQuery.data || [];
  const maintenance = maintenanceQuery.data || [];
  const revenue = revenueQuery.data || 0;
  const profit = profitQuery.data || 0;

  const activeTrucks = trucks.filter((t) => t.status === "active").length;
  const inProgressShipments = shipments.filter((s) => s.status === "in_progress").length;

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="animate-spin w-8 h-8" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">مرحباً {user?.name || "المستخدم"}</h1>
          <p className="text-muted-foreground mt-2">لوحة التحكم الرئيسية لنظام إدارة القواطر</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي الشاحنات</CardTitle>
              <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{trucks.length}</div>
              <p className="text-xs text-muted-foreground">{activeTrucks} نشطة</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">السائقون</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{drivers.length}</div>
              <p className="text-xs text-muted-foreground">جميع السائقين</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">الشحنات</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{shipments.length}</div>
              <p className="text-xs text-muted-foreground">{inProgressShipments} قيد التنفيذ</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">الصيانة</CardTitle>
              <Wrench className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{maintenance.length}</div>
              <p className="text-xs text-muted-foreground">سجلات الصيانة</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">الإيرادات</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{revenue?.toFixed(2) || "0.00"} ر.ع</div>
              <p className="text-xs text-muted-foreground">إجمالي الإيرادات</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">الربح</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{profit?.toFixed(2) || "0.00"} ر.ع</div>
              <p className="text-xs text-muted-foreground">صافي الربح</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>آخر الشحنات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {shipments.slice(0, 5).map((shipment) => (
                <div key={shipment.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                  <div>
                    <p className="font-medium">{shipment.shipmentNumber}</p>
                    <p className="text-sm text-muted-foreground">
                      من {shipment.originCity} إلى {shipment.destinationCity}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{shipment.revenue} ر.ع</p>
                    <p className="text-xs text-muted-foreground">{shipment.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
