import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Loader2, Plus, Edit2, Trash2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function Maintenance() {
  const [isRecordOpen, setIsRecordOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [recordFormData, setRecordFormData] = useState({
    truckId: "",
    maintenanceType: "",
    date: "",
    cost: "",
    workshop: "",
    downtimeDays: "0",
    notes: "",
  });
  const [alertFormData, setAlertFormData] = useState({
    truckId: "",
    alertType: "",
    dueDate: "",
  });

  const trucksQuery = trpc.trucks.list.useQuery();
  const maintenanceQuery = trpc.maintenance.records.list.useQuery();
  const alertsQuery = trpc.maintenance.alerts.byTruck.useQuery(
    { truckId: recordFormData.truckId ? parseInt(recordFormData.truckId) : 0 },
    { enabled: !!recordFormData.truckId }
  );
  const createRecordMutation = trpc.maintenance.records.create.useMutation();
  const updateRecordMutation = trpc.maintenance.records.update.useMutation();
  const deleteRecordMutation = trpc.maintenance.records.delete.useMutation();
  const createAlertMutation = trpc.maintenance.alerts.create.useMutation();
  const utils = trpc.useUtils();

  const trucks = trucksQuery.data || [];
  const maintenance = maintenanceQuery.data || [];
  const alerts = alertsQuery.data || [];

  const handleSubmitRecord = async () => {
    if (!recordFormData.truckId || !recordFormData.maintenanceType || !recordFormData.date || !recordFormData.cost || !recordFormData.workshop) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    try {
      if (editingId) {
        await updateRecordMutation.mutateAsync({
          id: editingId,
          maintenanceType: recordFormData.maintenanceType,
          cost: recordFormData.cost,
          workshop: recordFormData.workshop,
          downtimeDays: parseInt(recordFormData.downtimeDays),
          notes: recordFormData.notes,
        });
        toast.success("تم تحديث سجل الصيانة بنجاح");
      } else {
        await createRecordMutation.mutateAsync({
          truckId: parseInt(recordFormData.truckId),
          maintenanceType: recordFormData.maintenanceType,
          date: new Date(recordFormData.date),
          cost: recordFormData.cost,
          workshop: recordFormData.workshop,
          downtimeDays: parseInt(recordFormData.downtimeDays),
          notes: recordFormData.notes,
        });
        toast.success("تم إضافة سجل الصيانة بنجاح");
      }

      setRecordFormData({
        truckId: "",
        maintenanceType: "",
        date: "",
        cost: "",
        workshop: "",
        downtimeDays: "0",
        notes: "",
      });
      setEditingId(null);
      setIsRecordOpen(false);
      await utils.maintenance.records.list.invalidate();
    } catch (error) {
      toast.error("حدث خطأ أثناء العملية");
    }
  };

  const handleSubmitAlert = async () => {
    if (!alertFormData.truckId || !alertFormData.alertType || !alertFormData.dueDate) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    try {
      await createAlertMutation.mutateAsync({
        truckId: parseInt(alertFormData.truckId),
        alertType: alertFormData.alertType,
        dueDate: new Date(alertFormData.dueDate),
      });
      toast.success("تم إضافة التنبيه بنجاح");

      setAlertFormData({
        truckId: "",
        alertType: "",
        dueDate: "",
      });
      setIsAlertOpen(false);
      await utils.maintenance.alerts.byTruck.invalidate();
    } catch (error) {
      toast.error("حدث خطأ أثناء العملية");
    }
  };

  const handleDeleteRecord = async (id: number) => {
    if (confirm("هل تريد حذف هذا السجل؟")) {
      try {
        await deleteRecordMutation.mutateAsync({ id });
        toast.success("تم حذف السجل بنجاح");
        await utils.maintenance.records.list.invalidate();
      } catch (error) {
        toast.error("حدث خطأ أثناء الحذف");
      }
    }
  };

  const handleCloseRecord = () => {
    setIsRecordOpen(false);
    setEditingId(null);
    setRecordFormData({
      truckId: "",
      maintenanceType: "",
      date: "",
      cost: "",
      workshop: "",
      downtimeDays: "0",
      notes: "",
    });
  };

  if (trucksQuery.isLoading || maintenanceQuery.isLoading) {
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
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">إدارة الصيانة</h1>
        </div>

        <Tabs defaultValue="records" className="w-full">
          <TabsList>
            <TabsTrigger value="records">سجلات الصيانة</TabsTrigger>
            <TabsTrigger value="alerts">التنبيهات</TabsTrigger>
          </TabsList>

          <TabsContent value="records" className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={isRecordOpen} onOpenChange={setIsRecordOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => handleCloseRecord()}>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة سجل صيانة
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{editingId ? "تعديل السجل" : "إضافة سجل صيانة"}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    <div>
                      <Label htmlFor="truckId">الشاحنة</Label>
                      <Select value={recordFormData.truckId} onValueChange={(value) => setRecordFormData({ ...recordFormData, truckId: value })} disabled={!!editingId}>
                        <SelectTrigger>
                          <SelectValue placeholder="اختر شاحنة" />
                        </SelectTrigger>
                        <SelectContent>
                          {trucks.map((truck) => (
                            <SelectItem key={truck.id} value={truck.id.toString()}>
                              {truck.licensePlate} - {truck.truckType}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="maintenanceType">نوع الصيانة</Label>
                        <Input
                          id="maintenanceType"
                          value={recordFormData.maintenanceType}
                          onChange={(e) =>
                            setRecordFormData({ ...recordFormData, maintenanceType: e.target.value })
                          }
                          placeholder="مثال: تغيير الزيت"
                        />
                      </div>
                      <div>
                        <Label htmlFor="date">التاريخ</Label>
                        <Input
                          id="date"
                          type="date"
                          value={recordFormData.date}
                          onChange={(e) =>
                            setRecordFormData({ ...recordFormData, date: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="cost">التكلفة</Label>
                        <Input
                          id="cost"
                          type="number"
                          step="0.01"
                          value={recordFormData.cost}
                          onChange={(e) =>
                            setRecordFormData({ ...recordFormData, cost: e.target.value })
                          }
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <Label htmlFor="workshop">الورشة</Label>
                        <Input
                          id="workshop"
                          value={recordFormData.workshop}
                          onChange={(e) =>
                            setRecordFormData({ ...recordFormData, workshop: e.target.value })
                          }
                          placeholder="اسم الورشة"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="downtimeDays">مدة التوقف (بالأيام)</Label>
                      <Input
                        id="downtimeDays"
                        type="number"
                        value={recordFormData.downtimeDays}
                        onChange={(e) =>
                          setRecordFormData({ ...recordFormData, downtimeDays: e.target.value })
                        }
                        placeholder="0"
                      />
                    </div>

                    <div>
                      <Label htmlFor="notes">ملاحظات</Label>
                      <Input
                        id="notes"
                        value={recordFormData.notes}
                        onChange={(e) =>
                          setRecordFormData({ ...recordFormData, notes: e.target.value })
                        }
                        placeholder="ملاحظات إضافية"
                      />
                    </div>

                    <Button onClick={handleSubmitRecord} className="w-full">
                      {editingId ? "تحديث" : "إضافة"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>سجلات الصيانة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right py-3 px-4">الشاحنة</th>
                        <th className="text-right py-3 px-4">نوع الصيانة</th>
                        <th className="text-right py-3 px-4">التاريخ</th>
                        <th className="text-right py-3 px-4">التكلفة</th>
                        <th className="text-right py-3 px-4">الورشة</th>
                        <th className="text-right py-3 px-4">التوقف</th>
                        <th className="text-right py-3 px-4">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {maintenance.map((record) => (
                        <tr key={record.id} className="border-b hover:bg-muted">
                          <td className="py-3 px-4">{trucks.find(t => t.id === record.truckId)?.licensePlate}</td>
                          <td className="py-3 px-4">{record.maintenanceType}</td>
                          <td className="py-3 px-4">{new Date(record.date).toLocaleDateString("ar-SA")}</td>
                          <td className="py-3 px-4">{record.cost} ر.ع</td>
                          <td className="py-3 px-4">{record.workshop}</td>
                          <td className="py-3 px-4">{record.downtimeDays} أيام</td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteRecord(record.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة تنبيه
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>إضافة تنبيه صيانة دورية</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="alertTruckId">الشاحنة</Label>
                      <Select value={alertFormData.truckId} onValueChange={(value) => setAlertFormData({ ...alertFormData, truckId: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="اختر شاحنة" />
                        </SelectTrigger>
                        <SelectContent>
                          {trucks.map((truck) => (
                            <SelectItem key={truck.id} value={truck.id.toString()}>
                              {truck.licensePlate} - {truck.truckType}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="alertType">نوع التنبيه</Label>
                      <Input
                        id="alertType"
                        value={alertFormData.alertType}
                        onChange={(e) =>
                          setAlertFormData({ ...alertFormData, alertType: e.target.value })
                        }
                        placeholder="مثال: صيانة 10000 كم"
                      />
                    </div>

                    <div>
                      <Label htmlFor="dueDate">تاريخ الاستحقاق</Label>
                      <Input
                        id="dueDate"
                        type="date"
                        value={alertFormData.dueDate}
                        onChange={(e) =>
                          setAlertFormData({ ...alertFormData, dueDate: e.target.value })
                        }
                      />
                    </div>

                    <Button onClick={handleSubmitAlert} className="w-full">
                      إضافة التنبيه
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>تنبيهات الصيانة الدورية</CardTitle>
              </CardHeader>
              <CardContent>
                {alerts.length === 0 ? (
                  <div className="flex items-center justify-center py-8 text-muted-foreground">
                    <AlertCircle className="w-5 h-5 ml-2" />
                    لا توجد تنبيهات
                  </div>
                ) : (
                  <div className="space-y-4">
                    {alerts.map((alert) => (
                      <div key={alert.id} className="border rounded-lg p-4 flex items-center justify-between">
                        <div>
                          <p className="font-medium">{alert.alertType}</p>
                          <p className="text-sm text-muted-foreground">
                            {trucks.find(t => t.id === alert.truckId)?.licensePlate}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm">{new Date(alert.dueDate).toLocaleDateString("ar-SA")}</p>
                          <span className={`px-2 py-1 rounded text-xs ${
                            alert.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                          }`}>
                            {alert.isActive ? "نشط" : "معطل"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
