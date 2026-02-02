import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Archive, Settings, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import WeekView from "@/components/WeekView";
import ConfigDialog from "@/components/ConfigDialog";
import HistoryDialog from "@/components/HistoryDialog";

interface Config {
  price_per_piece: number;
  weekly_salary: number;
  monthly_insurance: number;
  monthly_maintenance: number;
}

interface DailyRecord {
  id: string;
  day_of_week: string;
  week_number: number;
  pieces_count: number;
  gas_expense: number;
  edited_by: string | null;
}

const Dashboard = () => {
  const [config, setConfig] = useState<Config | null>(null);
  const [records, setRecords] = useState<DailyRecord[]>([]);
  const [userName, setUserName] = useState<string>("Usuario");
  const [loading, setLoading] = useState(true);
  const [configOpen, setConfigOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Cargar configuración
      const { data: configData, error: configError } = await supabase
        .from("configuration")
        .select("*")
        .single();
      
      if (configError) throw configError;
      setConfig(configData);

      // Cargar registros
      const { data: recordsData, error: recordsError } = await supabase
        .from("daily_records")
        .select("*")
        .order("week_number", { ascending: true })
        .order("day_of_week", { ascending: true });
      
      if (recordsError) throw recordsError;
      setRecords(recordsData || []);

      // Obtener usuario
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) {
        setUserName(user.email.split('@')[0]);
      }
    } catch (error) {
      console.error("Error cargando datos:", error);
      toast.error("Error al cargar los datos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const calculateMetrics = () => {
    if (!config) return { ingresosBrutos: 0, gastosTotales: 0, utilidadNeta: 0 };

    const totalPiezas = records.reduce((sum, r) => sum + r.pieces_count, 0);
    const totalGasolina = records.reduce((sum, r) => sum + r.gas_expense, 0);

    const ingresosBrutos = totalPiezas * config.price_per_piece;
    const gastosTotales = 
      totalGasolina + 
      (config.weekly_salary * 4) + 
      config.monthly_insurance + 
      config.monthly_maintenance;
    const utilidadNeta = ingresosBrutos - gastosTotales;

    return { ingresosBrutos, gastosTotales, utilidadNeta };
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      toast.success("Sesión cerrada");
      navigate("/auth");
    } catch (error) {
      console.error("Error cerrando sesión:", error);
      toast.error("Error al cerrar sesión");
    }
  };

  const handleArchiveMonth = async () => {
    if (!config) return;

    const { ingresosBrutos, gastosTotales, utilidadNeta } = calculateMetrics();

    try {
      // Guardar en historial
      const { error: historyError } = await supabase
        .from("monthly_history")
        .insert({
          final_profit: utilidadNeta,
          responsible: userName,
          gross_income: ingresosBrutos,
          total_expenses: gastosTotales,
          archive_date: new Date().toISOString(),
        });

      if (historyError) throw historyError;

      // Limpiar registros diarios
      const { error: deleteError } = await supabase
        .from("daily_records")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000");

      if (deleteError) throw deleteError;

      toast.success("Mes archivado correctamente");
      loadData();
    } catch (error) {
      console.error("Error archivando mes:", error);
      toast.error("Error al archivar el mes");
    }
  };

  const metrics = calculateMetrics();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Gestión de Producción</h1>
            <p className="text-muted-foreground">Usuario: {userName}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setHistoryOpen(true)}>
              <Archive className="w-4 h-4 mr-2" />
              Historial
            </Button>
            <Button variant="outline" onClick={() => setConfigOpen(true)}>
              <Settings className="w-4 h-4 mr-2" />
              Configuración
            </Button>
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Salir
            </Button>
          </div>
        </div>

        {/* Metrics Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950/50 dark:to-emerald-900/50 border-emerald-200 dark:border-emerald-800/50 shadow-lg">
            <div className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
              Ingresos Brutos
            </div>
            <div className="text-3xl font-bold text-emerald-900 dark:text-emerald-100 mt-2">
              ${metrics.ingresosBrutos.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-rose-50 to-rose-100 dark:from-rose-950/50 dark:to-rose-900/50 border-rose-200 dark:border-rose-800/50 shadow-lg">
            <div className="text-sm font-medium text-rose-700 dark:text-rose-300">
              Gastos Totales
            </div>
            <div className="text-3xl font-bold text-rose-900 dark:text-rose-100 mt-2">
              ${metrics.gastosTotales.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/50 dark:to-blue-900/50 border-blue-200 dark:border-blue-800/50 shadow-lg">
            <div className="text-sm font-medium text-blue-700 dark:text-blue-300">
              Utilidad Neta
            </div>
            <div className="text-3xl font-bold text-blue-900 dark:text-blue-100 mt-2">
              ${metrics.utilidadNeta.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </div>
          </Card>
        </div>

        {/* Week Tabs */}
        <Card className="p-6 shadow-lg">
          <Tabs defaultValue="1" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-6">
              <TabsTrigger value="1">Semana 1</TabsTrigger>
              <TabsTrigger value="2">Semana 2</TabsTrigger>
              <TabsTrigger value="3">Semana 3</TabsTrigger>
              <TabsTrigger value="4">Semana 4</TabsTrigger>
            </TabsList>

            {[1, 2, 3, 4].map((week) => (
              <TabsContent key={week} value={String(week)}>
                <WeekView 
                  week={week} 
                  records={records} 
                  userName={userName}
                  onUpdate={loadData}
                />
              </TabsContent>
            ))}
          </Tabs>
        </Card>

        {/* Archive Button */}
        <div className="flex justify-center">
          <Button 
            size="lg" 
            onClick={handleArchiveMonth}
            className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
          >
            <Archive className="w-5 h-5 mr-2" />
            Archivar Mes
          </Button>
        </div>
      </div>

      <ConfigDialog 
        open={configOpen} 
        onOpenChange={setConfigOpen}
        config={config}
        onUpdate={loadData}
      />

      <HistoryDialog
        open={historyOpen}
        onOpenChange={setHistoryOpen}
      />
    </div>
  );
};

export default Dashboard;
