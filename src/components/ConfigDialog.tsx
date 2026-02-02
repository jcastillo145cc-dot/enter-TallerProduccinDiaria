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
  precio_por_pieza: number;
  sueldo_semanal: number;
  seguro_mensual: number;
  mantenimiento_mensual: number;
}

interface ConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: Config | null;
  onUpdate: () => void;
}

const ConfigDialog = ({ open, onOpenChange, config, onUpdate }: ConfigDialogProps) => {
  const [formData, setFormData] = useState({
    precio_por_pieza: "0",
    sueldo_semanal: "0",
    seguro_mensual: "0",
    mantenimiento_mensual: "0",
  });

  useEffect(() => {
    if (config) {
      setFormData({
        precio_por_pieza: String(config.precio_por_pieza),
        sueldo_semanal: String(config.sueldo_semanal),
        seguro_mensual: String(config.seguro_mensual),
        mantenimiento_mensual: String(config.mantenimiento_mensual),
      });
    }
  }, [config]);

  const handleSave = async () => {
    try {
      const { error } = await supabase
        .from("config")
        .update({
          precio_por_pieza: parseFloat(formData.precio_por_pieza) || 0,
          sueldo_semanal: parseFloat(formData.sueldo_semanal) || 0,
          seguro_mensual: parseFloat(formData.seguro_mensual) || 0,
          mantenimiento_mensual: parseFloat(formData.mantenimiento_mensual) || 0,
        })
        .eq("id", (await supabase.from("config").select("id").single()).data?.id);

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
              value={formData.precio_por_pieza}
              onChange={(e) =>
                setFormData({ ...formData, precio_por_pieza: e.target.value })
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
              value={formData.sueldo_semanal}
              onChange={(e) =>
                setFormData({ ...formData, sueldo_semanal: e.target.value })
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
              value={formData.seguro_mensual}
              onChange={(e) =>
                setFormData({ ...formData, seguro_mensual: e.target.value })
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
              value={formData.mantenimiento_mensual}
              onChange={(e) =>
                setFormData({ ...formData, mantenimiento_mensual: e.target.value })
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
