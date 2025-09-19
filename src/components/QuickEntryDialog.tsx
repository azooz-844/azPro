import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Building2, User, FileText, ArrowRight, ArrowLeft } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { toast } from "@/hooks/use-toast";

interface QuickEntryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickEntryDialog({ open, onOpenChange }: QuickEntryDialogProps) {
  const { properties, clients, addProperty, addClient, addContract, updateProperty, currency } = useApp();
  const [step, setStep] = useState(1);
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [isAddingProperty, setIsAddingProperty] = useState(false);
  const [isAddingClient, setIsAddingClient] = useState(false);

  // Property form data
  const [propertyData, setPropertyData] = useState({
    name: "",
    type: "",
    location: "",
    floors: "1",
    totalUnits: "",
    price: "",
    status: "available",
  });

  // Client form data
  const [clientData, setClientData] = useState({
    name: "",
    phone: "",
    email: "",
    idNumber: "",
    nationality: "",
    address: "",
    type: "tenant",
  });

  // Contract form data
  const [contractData, setContractData] = useState({
    unitNumber: "",
    startDate: "",
    endDate: "",
    monthlyRent: "",
    paymentMethod: "",
    paymentSchedule: "",
  });

  const resetForm = () => {
    setStep(1);
    setSelectedProperty(null);
    setSelectedClient(null);
    setIsAddingProperty(false);
    setIsAddingClient(false);
    setPropertyData({ name: "", type: "", location: "", floors: "1", totalUnits: "", price: "", status: "available" });
    setClientData({ name: "", phone: "", email: "", idNumber: "", nationality: "", address: "", type: "tenant" });
    setContractData({ unitNumber: "", startDate: "", endDate: "", monthlyRent: "", paymentMethod: "", paymentSchedule: "" });
  };

  const handlePropertySubmit = () => {
    if (!propertyData.name || !propertyData.type || !propertyData.location || !propertyData.totalUnits || !propertyData.price) {
      toast({ title: "خطأ", description: "يرجى ملء جميع الحقول المطلوبة", variant: "destructive" });
      return;
    }

    const totalUnits = Math.max(0, parseInt(propertyData.totalUnits, 10) || 0);
    const floors = Math.max(1, parseInt(propertyData.floors, 10) || 1);
    const price = Math.max(0, parseFloat(propertyData.price) || 0);

    const newProperty = {
      name: propertyData.name,
      type: propertyData.type,
      location: propertyData.location,
      floors,
      totalUnits,
      rentedUnits: 0,
      availableUnits: totalUnits,
      price,
      currency,
      status: propertyData.status,
    };

    const propertyId = addProperty(newProperty);
    setSelectedProperty({ ...newProperty, id: propertyId });
    setIsAddingProperty(false);
    setStep(2);
  };

  const handleClientSubmit = () => {
    if (!clientData.name || !clientData.phone || !clientData.type) {
      toast({ title: "خطأ", description: "يرجى إدخال الاسم ورقم الجوال ونوع العميل", variant: "destructive" });
      return;
    }

    const newClient = {
      name: clientData.name,
      phone: clientData.phone,
      email: clientData.email,
      idNumber: clientData.idNumber,
      nationality: clientData.nationality,
      address: clientData.address,
      type: clientData.type,
      properties: [],
    };

    const clientId = addClient(newClient);
    setSelectedClient({ ...newClient, id: clientId });
    setIsAddingClient(false);
    setStep(3);
  };

  const handleContractSubmit = () => {
    if (!contractData.startDate || !contractData.endDate || !contractData.monthlyRent || !contractData.paymentMethod || !contractData.paymentSchedule) {
      toast({ title: "خطأ", description: "يرجى ملء جميع الحقول المطلوبة", variant: "destructive" });
      return;
    }

    const startDate = new Date(contractData.startDate);
    const endDate = new Date(contractData.endDate);

    if (endDate <= startDate) {
      toast({ title: "خطأ", description: "تاريخ نهاية العقد يجب أن يكون بعد تاريخ البداية", variant: "destructive" });
      return;
    }

    const newContract = {
      propertyId: selectedProperty.id,
      clientId: selectedClient.id,
      startDate: contractData.startDate,
      endDate: contractData.endDate,
      monthlyRent: parseFloat(contractData.monthlyRent),
      currency: currency,
      paymentSchedule: contractData.paymentSchedule,
      paymentMethod: contractData.paymentMethod,
      unitNumber: contractData.unitNumber,
    };

    addContract(newContract);

    // تحديث عدد الوحدات المتاحة والمستأجرة
    updateProperty(selectedProperty.id, {
      rentedUnits: selectedProperty.rentedUnits + 1,
      availableUnits: selectedProperty.availableUnits - 1
    });

    toast({ title: "تم بنجاح", description: "تم إنشاء العقد بنجاح" });
    resetForm();
    onOpenChange(false);
  };

  const availableProperties = properties.filter(property => property.availableUnits > 0);

  return (
    <Dialog open={open} onOpenChange={(openState) => {
      if (!openState) resetForm();
      onOpenChange(openState);
    }}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            إدخال سريع - الخطوة {step} من 3
          </DialogTitle>
        </DialogHeader>

        {/* Step 1: Property Selection */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Building2 className="h-4 w-4" />
              اختيار أو إضافة عقار
            </div>

            {!isAddingProperty ? (
              <div className="space-y-4">
                <div>
                  <Label>اختر عقار موجود</Label>
                  <Select value={selectedProperty?.id?.toString() || ""} onValueChange={(value) => {
                    const property = availableProperties.find(p => p.id.toString() === value);
                    setSelectedProperty(property);
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر العقار" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableProperties.map((property) => (
                        <SelectItem key={property.id} value={property.id.toString()}>
                          {property.name} - وحدات متاحة: {property.availableUnits}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-center">
                  <span className="text-sm text-muted-foreground">أو</span>
                </div>

                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsAddingProperty(true)}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  إضافة عقار جديد
                </Button>

                <div className="flex gap-2 pt-4">
                  <Button 
                    onClick={() => setStep(2)} 
                    disabled={!selectedProperty}
                    className="flex-1 bg-gradient-primary"
                  >
                    التالي <ArrowLeft className="h-4 w-4 mr-2" />
                  </Button>
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
                    إلغاء
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">اسم العقار *</Label>
                  <Input id="name" value={propertyData.name} onChange={(e) => setPropertyData(p => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">النوع *</Label>
                    <Select value={propertyData.type} onValueChange={(v) => setPropertyData(p => ({ ...p, type: v }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر النوع" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="residential">سكني</SelectItem>
                        <SelectItem value="commercial">تجاري</SelectItem>
                        <SelectItem value="industrial">صناعي</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="status">الحالة</Label>
                    <Select value={propertyData.status} onValueChange={(v) => setPropertyData(p => ({ ...p, status: v }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الحالة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="available">متاح</SelectItem>
                        <SelectItem value="rented">مؤجر</SelectItem>
                        <SelectItem value="maintenance">صيانة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="location">الموقع *</Label>
                  <Input id="location" value={propertyData.location} onChange={(e) => setPropertyData(p => ({ ...p, location: e.target.value }))} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="floors">عدد الطوابق</Label>
                    <Input id="floors" type="number" min="1" value={propertyData.floors} onChange={(e) => setPropertyData(p => ({ ...p, floors: e.target.value }))} />
                  </div>
                  <div>
                    <Label htmlFor="totalUnits">إجمالي الوحدات *</Label>
                    <Input id="totalUnits" type="number" min="0" value={propertyData.totalUnits} onChange={(e) => setPropertyData(p => ({ ...p, totalUnits: e.target.value }))} />
                  </div>
                  <div>
                    <Label htmlFor="price">السعر (بالـ {currency}) *</Label>
                    <Input id="price" type="number" min="0" step="0.01" value={propertyData.price} onChange={(e) => setPropertyData(p => ({ ...p, price: e.target.value }))} />
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button type="button" onClick={handlePropertySubmit} className="flex-1 bg-gradient-primary">حفظ العقار</Button>
                  <Button type="button" variant="outline" onClick={() => setIsAddingProperty(false)} className="flex-1">رجوع</Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Client Selection */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="h-4 w-4" />
              اختيار أو إضافة عميل
            </div>

            {!isAddingClient ? (
              <div className="space-y-4">
                <div>
                  <Label>اختر عميل موجود</Label>
                  <Select value={selectedClient?.id?.toString() || ""} onValueChange={(value) => {
                    const client = clients.find(c => c.id.toString() === value);
                    setSelectedClient(client);
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر العميل" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((client) => (
                        <SelectItem key={client.id} value={client.id.toString()}>
                          {client.name} - {client.phone}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-center">
                  <span className="text-sm text-muted-foreground">أو</span>
                </div>

                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsAddingClient(true)}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  إضافة عميل جديد
                </Button>

                <div className="flex gap-2 pt-4">
                  <Button 
                    onClick={() => setStep(3)} 
                    disabled={!selectedClient}
                    className="flex-1 bg-gradient-primary"
                  >
                    التالي <ArrowLeft className="h-4 w-4 mr-2" />
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">
                    السابق <ArrowRight className="h-4 w-4 mr-2" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">الاسم *</Label>
                    <Input id="name" value={clientData.name} onChange={(e) => setClientData(p => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div>
                    <Label htmlFor="phone">الجوال *</Label>
                    <Input id="phone" value={clientData.phone} onChange={(e) => setClientData(p => ({ ...p, phone: e.target.value }))} />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">البريد</Label>
                    <Input id="email" type="email" value={clientData.email} onChange={(e) => setClientData(p => ({ ...p, email: e.target.value }))} />
                  </div>
                  <div>
                    <Label htmlFor="idNumber">رقم الهوية</Label>
                    <Input id="idNumber" value={clientData.idNumber} onChange={(e) => setClientData(p => ({ ...p, idNumber: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <Label htmlFor="nationality">الجنسية</Label>
                  <Input id="nationality" value={clientData.nationality} onChange={(e) => setClientData(p => ({ ...p, nationality: e.target.value }))} />
                </div>
                <div>
                  <Label htmlFor="address">العنوان</Label>
                  <Input id="address" value={clientData.address} onChange={(e) => setClientData(p => ({ ...p, address: e.target.value }))} />
                </div>
                <div>
                  <Label htmlFor="type">نوع العميل *</Label>
                  <Select value={clientData.type} onValueChange={(v) => setClientData(p => ({ ...p, type: v }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر النوع" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tenant">مستأجر</SelectItem>
                      <SelectItem value="owner">مالك</SelectItem>
                      <SelectItem value="buyer">مشتري</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button type="button" onClick={handleClientSubmit} className="flex-1 bg-gradient-primary">حفظ العميل</Button>
                  <Button type="button" variant="outline" onClick={() => setIsAddingClient(false)} className="flex-1">رجوع</Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Contract Creation */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FileText className="h-4 w-4" />
              إنشاء العقد
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">ملخص البيانات:</h4>
                <p className="text-sm text-muted-foreground">العقار: {selectedProperty?.name}</p>
                <p className="text-sm text-muted-foreground">العميل: {selectedClient?.name}</p>
              </div>

              <div>
                <Label htmlFor="unitNumber">رقم الوحدة</Label>
                <Input
                  id="unitNumber"
                  value={contractData.unitNumber}
                  onChange={(e) => setContractData(p => ({ ...p, unitNumber: e.target.value }))}
                  placeholder="مثال: A-101"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">تاريخ بداية العقد *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={contractData.startDate}
                    onChange={(e) => setContractData(p => ({ ...p, startDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">تاريخ نهاية العقد *</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={contractData.endDate}
                    onChange={(e) => setContractData(p => ({ ...p, endDate: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="monthlyRent">قيمة الإيجار الشهري *</Label>
                <Input
                  id="monthlyRent"
                  type="number"
                  min="0"
                  step="0.01"
                  value={contractData.monthlyRent}
                  onChange={(e) => setContractData(p => ({ ...p, monthlyRent: e.target.value }))}
                  placeholder="5000"
                />
              </div>

              <div>
                <Label htmlFor="paymentMethod">طريقة الدفع *</Label>
                <Select value={contractData.paymentMethod} onValueChange={(value) => setContractData(p => ({ ...p, paymentMethod: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر طريقة الدفع" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">نقدي</SelectItem>
                    <SelectItem value="cheque">شيك</SelectItem>
                    <SelectItem value="bank_transfer">حوالة بنكية</SelectItem>
                    <SelectItem value="card">بطاقة ائتمان</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="paymentSchedule">جدولة الدفع *</Label>
                <Select value={contractData.paymentSchedule} onValueChange={(value) => setContractData(p => ({ ...p, paymentSchedule: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر جدولة الدفع" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">شهري</SelectItem>
                    <SelectItem value="quarterly">ربع سنوي</SelectItem>
                    <SelectItem value="semi_annual">نصف سنوي</SelectItem>
                    <SelectItem value="annually">سنوي</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 pt-4">
                <Button onClick={handleContractSubmit} className="flex-1 bg-gradient-primary">
                  إنشاء العقد
                </Button>
                <Button type="button" variant="outline" onClick={() => setStep(2)} className="flex-1">
                  السابق <ArrowRight className="h-4 w-4 mr-2" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}