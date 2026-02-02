import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Save } from "lucide-react";

interface DailyRecord {
  id: string;
  dia_semana: string;
  semana: number;
  cantidad_piezas: number;
  gasto_gasolina: number;
  usuario_edito: string | null;
}

interface WeekViewProps {
  week: number;
  records: DailyRecord[];
  userName: string;
  onUpdate: () => void;
}

const dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

const WeekView = ({ week, records, userName, onUpdate }: WeekViewProps) => {
  const [editData, setEditData] = useState<Record<string, { piezas: string; gasolina: string }>>({});

  useEffect(() => {
    const initialData: Record<string, { piezas: string; gasolina: string }> = {};
    dias.forEach((dia) => {
      const record = records.find((r) => r.dia_semana === dia && r.semana === week);
      initialData[dia] = {
        piezas: record ? String(record.cantidad_piezas) : "0",
        gasolina: record ? String(record.gasto_gasolina) : "0",
      };
    });
    setEditData(initialData);
  }, [week, records]);

  const handleSave = async (dia: string) => {
    const data = editData[dia];
    if (!data) return;

    const piezas = parseInt(data.piezas) || 0;
    const gasolina = parseFloat(data.gasolina) || 0;

    try {
      const existingRecord = records.find((r) => r.dia_semana === dia && r.semana === week);

      if (existingRecord) {
        // Actualizar
        const { error } = await supabase
          .from("daily_records")
          .update({
            cantidad_piezas: piezas,
            gasto_gasolina: gasolina,
            usuario_edito: userName,
          })
          .eq("id", existingRecord.id);

        if (error) throw error;
      } else {
        // Insertar
        const { error } = await supabase
          .from("daily_records")
          .insert({
            dia_semana: dia,
            semana: week,
            cantidad_piezas: piezas,
            gasto_gasolina: gasolina,
            usuario_edito: userName,
          });

        if (error) throw error;
      }

      toast.success(`${dia} actualizado`);
      onUpdate();
    } catch (error) {
      console.error("Error guardando:", error);
      toast.error("Error al guardar");
    }
  };

  const handleInputChange = (dia: string, field: "piezas" | "gasolina", value: string) => {
    setEditData((prev) => ({
      ...prev,
      [dia]: {
        ...prev[dia],
        [field]: value,
      },
    }));
  };

  return (
    <div className="space-y-4">
      {dias.map((dia) => {
        const record = records.find((r) => r.dia_semana === dia && r.semana === week);
        const data = editData[dia] || { piezas: "0", gasolina: "0" };

        return (
          <div
            key={dia}
            className="flex flex-col md:flex-row gap-4 p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <div className="flex-1 min-w-[120px]">
              <div className="font-semibold text-foreground">{dia}</div>
              {record?.usuario_edito && (
                <div className="text-xs text-muted-foreground mt-1">
                  Editado por: {record.usuario_edito}
                </div>
              )}
            </div>

            <div className="flex-1">
              <Label htmlFor={`${dia}-piezas`} className="text-sm">
                Cantidad de Piezas
              </Label>
              <Input
                id={`${dia}-piezas`}
                type="number"
                min="0"
                value={data.piezas}
                onChange={(e) => handleInputChange(dia, "piezas", e.target.value)}
                className="mt-1"
              />
            </div>

            <div className="flex-1">
              <Label htmlFor={`${dia}-gasolina`} className="text-sm">
                Gasto de Gasolina ($)
              </Label>
              <Input
                id={`${dia}-gasolina`}
                type="number"
                min="0"
                step="0.01"
                value={data.gasolina}
                onChange={(e) => handleInputChange(dia, "gasolina", e.target.value)}
                className="mt-1"
              />
            </div>

            <div className="flex items-end">
              <Button onClick={() => handleSave(dia)} size="sm">
                <Save className="w-4 h-4 mr-2" />
                Guardar
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default WeekView;
