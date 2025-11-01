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
import { Loader2, Plus, Edit2, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";

export default function Drivers() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLedgerOpen, setIsLedgerOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedDriverId, setSelectedDriverId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    phoneNumber: "",
    status: "available" as const,
  });

  const driversQuery = trpc.drivers.list.useQuery();
  const ledgerQuery = trpc.drivers.getLedger.useQuery(
    { driverId: selectedDriverId || 0 },
    { enabled: !!selectedDriverId }
  );
  const createMutation = trpc.drivers.create.useMutation();
  const updateMutation = trpc.drivers.update.useMutation();
  const deleteMutation = trpc.drivers.delete.useMutation();
  const utils = trpc.useUtils();

  const drivers = driversQuery.data || [];
  const ledger = ledgerQuery.data || [];

  const handleSubmit = async () => {
    if (!formData.name || !formData.phoneNumber) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          ...formData,
        });
        toast.success("تم تحديث السائق بنجاح");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("تم إضافة السائق بنجاح");
      }

      setFormData({ name: "", phoneNumber: "", status: "available" });
      setEditingId(null);
      setIsOpen(false);
      await utils.drivers.list.invalidate();
    } catch (error) {
      toast.error("حدث خطأ أثناء العملية");
    }
  };

  const handleEdit = (driver: any) => {
    setFormData({
      name: driver.name,
      phoneNumber: driver.phoneNumber,
      status: driver.status,
    });
    setEditingId(driver.id);
    setIsOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("هل تريد حذف هذا السائق؟")) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast.success("تم حذف السائق بنجاح");
        await utils.drivers.list.invalidate();
      } catch (error) {
        toast.error("حدث خطأ أثناء الحذف");
      }
    }
  };

  const handleViewLedger = (driverId: number) => {
    setSelectedDriverId(driverId);
    setIsLedgerOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setEditingId(null);
    setFormData({ name: "", phoneNumber: "", status: "available" });
  };

  if (driversQuery.isLoading) {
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
          <h1 className="text-3xl font-bold">إدارة السائقين</h1>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleClose()}>
                <Plus className="w-4 h-4 ml-2" />
                إضافة سائق جديد
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "تعديل السائق" : "إضافة سائق جديد"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">الاسم</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="أدخل اسم السائق"
                  />
                </div>
                <div>
                  <Label htmlFor="phoneNumber">رقم الهاتف</Label>
                  <Input
                    id="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, phoneNumber: e.target.value })
                    }
                    placeholder="أدخل رقم الهاتف"
                  />
                </div>
                <div>
                  <Label htmlFor="status">الحالة</Label>
                  <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">متاح</SelectItem>
                      <SelectItem value="on_trip">في رحلة</SelectItem>
                      <SelectItem value="on_leave">في إجازة</SelectItem>
                    </SelectContent>
                  </Select>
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
            <CardTitle>قائمة السائقين</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right py-3 px-4">الاسم</th>
                    <th className="text-right py-3 px-4">الهاتف</th>
                    <th className="text-right py-3 px-4">الحالة</th>
                    <th className="text-right py-3 px-4">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {drivers.map((driver) => (
                    <tr key={driver.id} className="border-b hover:bg-muted">
                      <td className="py-3 px-4">{driver.name}</td>
                      <td className="py-3 px-4">{driver.phoneNumber}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-sm ${
                          driver.status === "available"
                            ? "bg-green-100 text-green-800"
                            : driver.status === "on_trip"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}>
                          {driver.status === "available" ? "متاح" : driver.status === "on_trip" ? "في رحلة" : "في إجازة"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewLedger(driver.id)}
                            title="عرض كشف الحساب"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(driver)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(driver.id)}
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

        {/* Ledger Dialog */}
        <Dialog open={isLedgerOpen} onOpenChange={setIsLedgerOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>كشف حساب السائق</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {ledgerQuery.isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="animate-spin w-8 h-8" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right py-2 px-4">التاريخ</th>
                        <th className="text-right py-2 px-4">النوع</th>
                        <th className="text-right py-2 px-4">المبلغ</th>
                        <th className="text-right py-2 px-4">الوصف</th>
                        <th className="text-right py-2 px-4">الرصيد</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ledger.map((entry) => (
                        <tr key={entry.id} className="border-b">
                          <td className="py-2 px-4">{new Date(entry.date).toLocaleDateString("ar-SA")}</td>
                          <td className="py-2 px-4">
                            <span className={`px-2 py-1 rounded text-xs ${
                              entry.transactionType === "credit"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}>
                              {entry.transactionType === "credit" ? "دائن" : "مدين"}
                            </span>
                          </td>
                          <td className="py-2 px-4">{entry.amount}</td>
                          <td className="py-2 px-4 text-xs">{entry.description}</td>
                          <td className="py-2 px-4 font-medium">{entry.balanceAfter}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
