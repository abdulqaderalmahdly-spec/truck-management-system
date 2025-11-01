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
import { trpc } from "@/lib/trpc";
import { Loader2, Plus, Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Shipments() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    shipmentNumber: "",
    originCity: "",
    destinationCity: "",
    truckId: "",
    driverId: "",
    loadDate: "",
    transportCost: "",
    revenue: "",
  });

  const shipmentsQuery = trpc.shipments.list.useQuery();
  const trucksQuery = trpc.trucks.list.useQuery();
  const driversQuery = trpc.drivers.list.useQuery();
  const createMutation = trpc.shipments.create.useMutation();
  const updateMutation = trpc.shipments.update.useMutation();
  const deleteMutation = trpc.shipments.delete.useMutation();
  const utils = trpc.useUtils();

  const shipments = shipmentsQuery.data || [];
  const trucks = trucksQuery.data || [];
  const drivers = driversQuery.data || [];

  const handleSubmit = async () => {
    if (!formData.shipmentNumber || !formData.originCity || !formData.destinationCity || !formData.truckId || !formData.driverId || !formData.loadDate || !formData.transportCost || !formData.revenue) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          status: "in_progress",
        });
        toast.success("تم تحديث الشحنة بنجاح");
      } else {
        await createMutation.mutateAsync({
          ...formData,
          truckId: parseInt(formData.truckId),
          driverId: parseInt(formData.driverId),
          loadDate: new Date(formData.loadDate),
        });
        toast.success("تم إضافة الشحنة بنجاح");
      }

      setFormData({
        shipmentNumber: "",
        originCity: "",
        destinationCity: "",
        truckId: "",
        driverId: "",
        loadDate: "",
        transportCost: "",
        revenue: "",
      });
      setEditingId(null);
      setIsOpen(false);
      await utils.shipments.list.invalidate();
    } catch (error) {
      toast.error("حدث خطأ أثناء العملية");
    }
  };

  const handleEdit = (shipment: any) => {
    setFormData({
      shipmentNumber: shipment.shipmentNumber,
      originCity: shipment.originCity,
      destinationCity: shipment.destinationCity,
      truckId: shipment.truckId.toString(),
      driverId: shipment.driverId.toString(),
      loadDate: new Date(shipment.loadDate).toISOString().split('T')[0],
      transportCost: shipment.transportCost,
      revenue: shipment.revenue,
    });
    setEditingId(shipment.id);
    setIsOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("هل تريد حذف هذه الشحنة؟")) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast.success("تم حذف الشحنة بنجاح");
        await utils.shipments.list.invalidate();
      } catch (error) {
        toast.error("حدث خطأ أثناء الحذف");
      }
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setEditingId(null);
    setFormData({
      shipmentNumber: "",
      originCity: "",
      destinationCity: "",
      truckId: "",
      driverId: "",
      loadDate: "",
      transportCost: "",
      revenue: "",
    });
  };

  if (shipmentsQuery.isLoading || trucksQuery.isLoading || driversQuery.isLoading) {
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
          <h1 className="text-3xl font-bold">إدارة الشحنات</h1>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleClose()}>
                <Plus className="w-4 h-4 ml-2" />
                إضافة شحنة جديدة
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingId ? "تعديل الشحنة" : "إضافة شحنة جديدة"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="shipmentNumber">رقم الشحنة</Label>
                    <Input
                      id="shipmentNumber"
                      value={formData.shipmentNumber}
                      onChange={(e) =>
                        setFormData({ ...formData, shipmentNumber: e.target.value })
                      }
                      placeholder="مثال: SHP-001"
                      disabled={!!editingId}
                    />
                  </div>
                  <div>
                    <Label htmlFor="loadDate">تاريخ التحميل</Label>
                    <Input
                      id="loadDate"
                      type="date"
                      value={formData.loadDate}
                      onChange={(e) =>
                        setFormData({ ...formData, loadDate: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="originCity">مدينة الانطلاق</Label>
                    <Input
                      id="originCity"
                      value={formData.originCity}
                      onChange={(e) =>
                        setFormData({ ...formData, originCity: e.target.value })
                      }
                      placeholder="مثال: مسقط"
                      disabled={!!editingId}
                    />
                  </div>
                  <div>
                    <Label htmlFor="destinationCity">مدينة الوصول</Label>
                    <Input
                      id="destinationCity"
                      value={formData.destinationCity}
                      onChange={(e) =>
                        setFormData({ ...formData, destinationCity: e.target.value })
                      }
                      placeholder="مثال: صلالة"
                      disabled={!!editingId}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="truckId">الشاحنة</Label>
                    <Select value={formData.truckId} onValueChange={(value) => setFormData({ ...formData, truckId: value })} disabled={!!editingId}>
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
                    <Label htmlFor="driverId">السائق</Label>
                    <Select value={formData.driverId} onValueChange={(value) => setFormData({ ...formData, driverId: value })} disabled={!!editingId}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر سائق" />
                      </SelectTrigger>
                      <SelectContent>
                        {drivers.map((driver) => (
                          <SelectItem key={driver.id} value={driver.id.toString()}>
                            {driver.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="transportCost">تكلفة النقل</Label>
                    <Input
                      id="transportCost"
                      type="number"
                      step="0.01"
                      value={formData.transportCost}
                      onChange={(e) =>
                        setFormData({ ...formData, transportCost: e.target.value })
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="revenue">الإيرادات</Label>
                    <Input
                      id="revenue"
                      type="number"
                      step="0.01"
                      value={formData.revenue}
                      onChange={(e) =>
                        setFormData({ ...formData, revenue: e.target.value })
                      }
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <Button onClick={handleSubmit} className="w-full">
                  {editingId ? "تحديث" : "إضافة"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>قائمة الشحنات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-right py-3 px-4">رقم الشحنة</th>
                    <th className="text-right py-3 px-4">من - إلى</th>
                    <th className="text-right py-3 px-4">الشاحنة</th>
                    <th className="text-right py-3 px-4">السائق</th>
                    <th className="text-right py-3 px-4">الحالة</th>
                    <th className="text-right py-3 px-4">الإيرادات</th>
                    <th className="text-right py-3 px-4">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {shipments.map((shipment) => (
                    <tr key={shipment.id} className="border-b hover:bg-muted">
                      <td className="py-3 px-4">{shipment.shipmentNumber}</td>
                      <td className="py-3 px-4">{shipment.originCity} - {shipment.destinationCity}</td>
                      <td className="py-3 px-4">{trucks.find(t => t.id === shipment.truckId)?.licensePlate}</td>
                      <td className="py-3 px-4">{drivers.find(d => d.id === shipment.driverId)?.name}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs ${
                          shipment.status === "in_progress"
                            ? "bg-blue-100 text-blue-800"
                            : shipment.status === "arrived"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}>
                          {shipment.status === "in_progress" ? "قيد التنفيذ" : shipment.status === "arrived" ? "وصلت" : "ملغاة"}
                        </span>
                      </td>
                      <td className="py-3 px-4">{shipment.revenue} ر.ع</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(shipment)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(shipment.id)}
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
      </div>
    </DashboardLayout>
  );
}
