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

export default function Trucks() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    licensePlate: "",
    truckType: "",
    status: "active" as const,
  });

  const trucksQuery = trpc.trucks.list.useQuery();
  const createMutation = trpc.trucks.create.useMutation();
  const updateMutation = trpc.trucks.update.useMutation();
  const deleteMutation = trpc.trucks.delete.useMutation();
  const utils = trpc.useUtils();

  const trucks = trucksQuery.data || [];

  const handleSubmit = async () => {
    if (!formData.licensePlate || !formData.truckType) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          ...formData,
        });
        toast.success("تم تحديث الشاحنة بنجاح");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("تم إضافة الشاحنة بنجاح");
      }

      setFormData({ licensePlate: "", truckType: "", status: "active" });
      setEditingId(null);
      setIsOpen(false);
      await utils.trucks.list.invalidate();
    } catch (error) {
      toast.error("حدث خطأ أثناء العملية");
    }
  };

  const handleEdit = (truck: any) => {
    setFormData({
      licensePlate: truck.licensePlate,
      truckType: truck.truckType,
      status: truck.status,
    });
    setEditingId(truck.id);
    setIsOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("هل تريد حذف هذه الشاحنة؟")) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast.success("تم حذف الشاحنة بنجاح");
        await utils.trucks.list.invalidate();
      } catch (error) {
        toast.error("حدث خطأ أثناء الحذف");
      }
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setEditingId(null);
    setFormData({ licensePlate: "", truckType: "", status: "active" });
  };

  if (trucksQuery.isLoading) {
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
          <h1 className="text-3xl font-bold">إدارة الشاحنات</h1>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleClose()}>
                <Plus className="w-4 h-4 ml-2" />
                إضافة شاحنة جديدة
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "تعديل الشاحنة" : "إضافة شاحنة جديدة"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="licensePlate">رقم اللوحة</Label>
                  <Input
                    id="licensePlate"
                    value={formData.licensePlate}
                    onChange={(e) =>
                      setFormData({ ...formData, licensePlate: e.target.value })
                    }
                    placeholder="مثال: 123-ABC"
                  />
                </div>
                <div>
                  <Label htmlFor="truckType">نوع الشاحنة</Label>
                  <Input
                    id="truckType"
                    value={formData.truckType}
                    onChange={(e) =>
                      setFormData({ ...formData, truckType: e.target.value })
                    }
                    placeholder="مثال: مرسيدس أكتروس"
                  />
                </div>
                <div>
                  <Label htmlFor="status">الحالة</Label>
                  <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">نشطة</SelectItem>
                      <SelectItem value="maintenance">صيانة</SelectItem>
                      <SelectItem value="stopped">متوقفة</SelectItem>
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
            <CardTitle>قائمة الشاحنات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right py-3 px-4">رقم اللوحة</th>
                    <th className="text-right py-3 px-4">النوع</th>
                    <th className="text-right py-3 px-4">الحالة</th>
                    <th className="text-right py-3 px-4">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {trucks.map((truck) => (
                    <tr key={truck.id} className="border-b hover:bg-muted">
                      <td className="py-3 px-4">{truck.licensePlate}</td>
                      <td className="py-3 px-4">{truck.truckType}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-sm ${
                          truck.status === "active"
                            ? "bg-green-100 text-green-800"
                            : truck.status === "maintenance"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}>
                          {truck.status === "active" ? "نشطة" : truck.status === "maintenance" ? "صيانة" : "متوقفة"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(truck)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(truck.id)}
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
