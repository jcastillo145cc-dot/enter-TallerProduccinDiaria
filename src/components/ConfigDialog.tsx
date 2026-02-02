import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Config {
  price_per_piece: number;
  weekly_salary: number;
  monthly_insurance: number;
  monthly_maintenance: number;
}

interface ConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: Config | null;
  onUpdate: () => void;
}

const ConfigDialog = ({ open, onOpenChange, config, onUpdate }: ConfigDialogProps) => {
  const [formData, setFormData] = useState({
    price_per_piece: "0",
    weekly_salary: "0",
    monthly_insurance: "0",
    monthly_maintenance: "0",
  });

  useEffect(() => {
    if (config) {
      setFormData({
        price_per_piece: String(config.price_per_piece),
        weekly_salary: String(config.weekly_salary),
        monthly_insurance: String(config.monthly_insurance),
        monthly_maintenance: String(config.monthly_maintenance),
      });
    }
  }, [config]);

  const handleSave = async () => {
    try {
      const { error } = await supabase
        .from("configuration")
        .update({
          price_per_piece: parseFloat(formData.price_per_piece) || 0,
          weekly_salary: parseFloat(formData.weekly_salary) || 0,
          monthly_insurance: parseFloat(formData.monthly_insurance) || 0,
          monthly_maintenance: parseFloat(formData.monthly_maintenance) || 0,
        })
        .eq("id", (await supabase.from("configuration").select("id").single()).data?.id);

      if (error) throw error;

      toast.success("Configuración actualizada");
      onUpdate();
      onOpenChange(false);
    } catch (error) {
      console.error("Error guardando configuración:", error);
      toast.error("Error al guardar la configuración");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Configuración Global</DialogTitle>
          <DialogDescription>
            Edita los valores globales que se usan para calcular la utilidad mensual.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="precio">Precio por Pieza ($)</Label>
            <Input
              id="precio"
              type="number"
              min="0"
              step="0.01"
              value={formData.price_per_piece}
              onChange={(e) =>
                setFormData({ ...formData, price_per_piece: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sueldo">Sueldo Semanal ($)</Label>
            <Input
              id="sueldo"
              type="number"
              min="0"
              step="0.01"
              value={formData.weekly_salary}
              onChange={(e) =>
                setFormData({ ...formData, weekly_salary: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="seguro">Seguro Mensual ($)</Label>
            <Input
              id="seguro"
              type="number"
              min="0"
              step="0.01"
              value={formData.monthly_insurance}
              onChange={(e) =>
                setFormData({ ...formData, monthly_insurance: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mantenimiento">Mantenimiento Mensual ($)</Label>
            <Input
              id="mantenimiento"
              type="number"
              min="0"
              step="0.01"
              value={formData.monthly_maintenance}
              onChange={(e) =>
                setFormData({ ...formData, monthly_maintenance: e.target.value })
              }
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Guardar Cambios</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfigDialog;
