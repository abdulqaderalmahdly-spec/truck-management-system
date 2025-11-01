import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";

export default function AuditLog() {
  const auditLogsQuery = trpc.auditLog.list.useQuery({ limit: 500 });

  const auditLogs = auditLogsQuery.data || [];

  if (auditLogsQuery.isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="animate-spin w-8 h-8" />
        </div>
      </DashboardLayout>
    );
  }

  const getActionColor = (action: string) => {
    switch (action) {
      case "CREATE":
        return "bg-green-100 text-green-800";
      case "UPDATE":
        return "bg-blue-100 text-blue-800";
      case "DELETE":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case "CREATE":
        return "إنشاء";
      case "UPDATE":
        return "تحديث";
      case "DELETE":
        return "حذف";
      default:
        return action;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">سجل التدقيق</h1>

        <Card>
          <CardHeader>
            <CardTitle>آخر العمليات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-right py-3 px-4">الوقت</th>
                    <th className="text-right py-3 px-4">المستخدم</th>
                    <th className="text-right py-3 px-4">العملية</th>
                    <th className="text-right py-3 px-4">النموذج</th>
                    <th className="text-right py-3 px-4">المعرف</th>
                    <th className="text-right py-3 px-4">التفاصيل</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="border-b hover:bg-muted">
                      <td className="py-3 px-4 text-xs">
                        {new Date(log.actionTime).toLocaleString("ar-SA")}
                      </td>
                      <td className="py-3 px-4">المستخدم #{log.userId}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getActionColor(log.action)}`}>
                          {getActionLabel(log.action)}
                        </span>
                      </td>
                      <td className="py-3 px-4">{log.modelName}</td>
                      <td className="py-3 px-4">{log.objectId || "-"}</td>
                      <td className="py-3 px-4 text-xs text-muted-foreground max-w-xs truncate">
                        {log.changeDetails ? JSON.stringify(JSON.parse(log.changeDetails)).substring(0, 50) : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
