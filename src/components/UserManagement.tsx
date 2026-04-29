import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  UserCheck,
  Eye,
  ChevronLeft,
  ChevronRight,
  Info
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";

interface LocalPatient {
  id: string;
  name: string;
  cpf: string;
  email: string;
  phone?: string;
  birthdate?: string;
  gender?: string;
  created_at: string;
  registration_source: string;
  seller_id: string | null;
  seller_name?: string;
  access_code?: string;
  observations?: string;
}

const ITEMS_PER_PAGE = 30;

export default function UserManagement() {
  const [localPatients, setLocalPatients] = useState<LocalPatient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPatient, setSelectedPatient] = useState<LocalPatient | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  useEffect(() => {
    fetchLocalPatientsData();
  }, []);

  const fetchLocalPatientsData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-actions', {
        body: { action: 'list_local_patients' }
      });

      if (error) throw error;

      if (!data.success) throw new Error(data.error || "Falha ao buscar pacientes");

      setLocalPatients(data.patients || []);
    } catch (err: any) {
      console.error("Erro em fetchLocalPatients:", err);
      setError("Erro ao carregar pacientes locais: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  const filteredLocal = localPatients.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.cpf.includes(searchTerm)
  );

  const totalPages = Math.ceil(filteredLocal.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedPatients = filteredLocal.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleOpenDetails = (patient: LocalPatient) => {
    setSelectedPatient(patient);
    setIsDetailsOpen(true);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full"
      />
      <p className="text-muted-foreground font-medium animate-pulse">Sincronizando base de dados...</p>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold flex items-center gap-3 text-gray-900 tracking-tight">
            <UserCheck className="w-8 h-8 text-green-600" /> Gestão de Usuários
          </h2>
          <p className="text-muted-foreground text-sm mt-1">Controle total de pacientes e integração TeleSaaS.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Nome, CPF ou E-mail..."
            className="pl-10 h-11 border-gray-200 rounded-xl shadow-sm focus:ring-green-500"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow className="border-b border-gray-100">
                <TableHead className="font-bold text-gray-700 py-4">Nome</TableHead>
                <TableHead className="font-bold text-gray-700">CPF</TableHead>
                <TableHead className="font-bold text-gray-700">Consultor / Código</TableHead>
                <TableHead className="font-bold text-gray-700">Origem</TableHead>
                <TableHead className="font-bold text-gray-700">Data de Cadastro</TableHead>
                <TableHead className="text-right font-bold text-gray-700 pr-6">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence mode="popLayout">
                {paginatedPatients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-20 text-muted-foreground">
                      <div className="flex flex-col items-center gap-2 opacity-40">
                        <UserCheck className="w-12 h-12" />
                        <p className="text-lg">Nenhum paciente encontrado.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedPatients.map((user, idx) => (
                    <motion.tr
                      key={user.id}
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.02 }}
                      className="hover:bg-green-50/30 transition-colors border-b border-gray-50 group"
                    >
                      <TableCell className="py-4">
                        <div className="font-semibold text-gray-900">{user.name}</div>
                        <div className="text-xs text-muted-foreground font-medium">{user.email}</div>
                      </TableCell>
                      <TableCell className="font-mono text-sm font-medium text-gray-600">{user.cpf}</TableCell>
                      <TableCell>
                        {user.access_code ? (
                          <div className="flex flex-col">
                            <Badge variant="outline" className="w-fit bg-green-50 text-green-700 border-green-200 font-bold mb-1">
                              {user.access_code}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground font-medium">Consultor: {user.seller_name || "---"}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs italic">Sem código</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.registration_source === 'lp' ? "default" : "secondary"} className={`text-[10px] uppercase font-bold px-2 ${user.registration_source === 'lp' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                          {user.registration_source === 'lp' ? 'LP Site' : 'Interno'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-gray-500">
                        {new Date(user.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDetails(user)}
                          className="h-9 w-9 p-0 rounded-full hover:bg-green-100 hover:text-green-700 transition-all active:scale-95"
                        >
                          <Eye className="w-5 h-5" />
                        </Button>
                      </TableCell>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </TableBody>
          </Table>
        </div>

        {/* Improved Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 bg-gray-50/50 border-t border-gray-100">
            <p className="text-sm text-gray-500 font-medium">
              Mostrando <span className="font-bold text-gray-900">{startIndex + 1}</span> a <span className="font-bold text-gray-900">{Math.min(startIndex + ITEMS_PER_PAGE, filteredLocal.length)}</span> de <span className="font-bold text-gray-900">{filteredLocal.length}</span> pacientes
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg h-9 px-3 font-semibold"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
              >
                <ChevronLeft className="w-4 h-4 mr-1" /> Anterior
              </Button>
              <div className="flex items-center gap-1 mx-2">
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`h-8 w-8 rounded-md text-xs font-bold transition-all ${currentPage === i + 1 ? 'bg-green-600 text-white shadow-md' : 'hover:bg-gray-200 text-gray-600'}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg h-9 px-3 font-semibold"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
              >
                Próximo <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl rounded-2xl overflow-hidden p-0 gap-0">
          <DialogHeader className="p-6 bg-green-600 text-white">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Info className="w-6 h-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold">Ficha do Paciente</DialogTitle>
                <DialogDescription className="text-green-100">
                  Dados detalhados do cadastro e integração.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {selectedPatient && (
            <div className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                <DetailItem label="Nome Completo" value={selectedPatient.name} isPrimary />
                <DetailItem label="CPF" value={selectedPatient.cpf} isMono />
                <DetailItem label="E-mail" value={selectedPatient.email} />
                <DetailItem label="Telefone" value={selectedPatient.phone || "---"} />
                <DetailItem label="Data de Nascimento" value={selectedPatient.birthdate ? new Date(selectedPatient.birthdate).toLocaleDateString('pt-BR') : "---"} />
                <DetailItem label="Gênero" value={selectedPatient.gender || "---"} />
                <DetailItem label="Origem" value={selectedPatient.registration_source === 'lp' ? 'Landing Page' : 'Cadastro Interno'} />
                <DetailItem label="Data Cadastro" value={new Date(selectedPatient.created_at).toLocaleString('pt-BR')} />
              </div>

              <div className="pt-6 border-t border-gray-100 flex flex-col md:flex-row gap-6">
                <div className="flex-1 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <h4 className="text-[10px] uppercase font-bold text-gray-400 mb-2">Vínculo de Acesso</h4>
                  <div className="flex items-center gap-3">
                    <div className="bg-green-100 p-2 rounded-lg">
                      <UserCheck className="w-5 h-5 text-green-700" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{selectedPatient.access_code || "Sem Código"}</p>
                      <p className="text-xs text-muted-foreground">{selectedPatient.seller_name || "Vendedor não identificado"}</p>
                    </div>
                  </div>
                </div>

                <div className="flex-1 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <h4 className="text-[10px] uppercase font-bold text-gray-400 mb-2">Status Integração</h4>
                  <div className="flex items-center gap-3">
                    <Badge className="bg-blue-100 text-blue-700 border-blue-200">TeleSaaS Ativo</Badge>
                  </div>
                </div>
              </div>

              {selectedPatient.observations && (
                <div className="pt-4">
                  <h4 className="text-[10px] uppercase font-bold text-gray-400 mb-2 tracking-widest">Observações</h4>
                  <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-100 text-sm text-gray-700 italic">
                    {selectedPatient.observations}
                  </div>
                </div>
              )}
            </div>
          )}
          <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end">
            <Button className="bg-gray-900 hover:bg-black rounded-lg px-8" onClick={() => setIsDetailsOpen(false)}>
              Fechar Ficha
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

function DetailItem({ label, value, isPrimary = false, isMono = false }: { label: string, value: string, isPrimary?: boolean, isMono?: boolean }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">{label}</p>
      <p className={`text-sm ${isPrimary ? 'text-lg font-extrabold text-gray-900' : 'font-semibold text-gray-700'} ${isMono ? 'font-mono' : ''}`}>
        {value}
      </p>
    </div>
  );
}
