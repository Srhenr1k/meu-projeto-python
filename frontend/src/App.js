import React, { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Textarea } from "./components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./components/ui/table";
import { Badge } from "./components/ui/badge";
import { Separator } from "./components/ui/separator";
import { Calendar, FileSpreadsheet, User, Users, CheckCircle, XCircle, Download, Upload } from "lucide-react";
import { toast, Toaster } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Página inicial
const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-800 mb-4 font-serif">
            Sistema de Formulários
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Gerencie relatórios de células de forma organizada e eficiente
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-8 max-w-4xl mx-auto">
          <Card 
            className="flex-1 hover:shadow-xl transition-all duration-300 cursor-pointer border-2 hover:border-emerald-200"
            onClick={() => navigate('/supervisor')}
          >
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                <FileSpreadsheet className="w-8 h-8 text-emerald-600" />
              </div>
              <CardTitle className="text-2xl text-gray-800">Supervisor</CardTitle>
              <p className="text-gray-600">Acesse todos os relatórios e dados</p>
            </CardHeader>
            <CardContent className="pt-0">
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                Acessar Dashboard
              </Button>
            </CardContent>
          </Card>

          <Card 
            className="flex-1 hover:shadow-xl transition-all duration-300 cursor-pointer border-2 hover:border-teal-200"
            onClick={() => navigate('/secretario')}
          >
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mb-4">
                <User className="w-8 h-8 text-teal-600" />
              </div>
              <CardTitle className="text-2xl text-gray-800">Secretário</CardTitle>
              <p className="text-gray-600">Preencha formulários e veja histórico</p>
            </CardHeader>
            <CardContent className="pt-0">
              <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white">
                Acessar Formulários
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

// Login do Supervisor
const LoginSupervisor = () => {
  const [nome, setNome] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post(`${API}/login-supervisor`, {
        nome: nome,
        senha: senha
      });
      
      if (response.data.success) {
        toast.success("Login realizado com sucesso!");
        navigate('/dashboard-supervisor');
      }
    } catch (error) {
      toast.error("Credenciais inválidas!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
            <FileSpreadsheet className="w-8 h-8 text-emerald-600" />
          </div>
          <CardTitle className="text-2xl text-gray-800">Login Supervisor</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="nome">Nome</Label>
              <Input 
                id="nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Digite seu nome"
                required
              />
            </div>
            <div>
              <Label htmlFor="senha">Senha</Label>
              <Input 
                id="senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Digite sua senha"
                required
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-emerald-600 hover:bg-emerald-700"
              disabled={loading}
            >
              {loading ? "Entrando..." : "Entrar"}
            </Button>
          </form>
          <div className="mt-4 text-center">
            <Button 
              variant="outline" 
              onClick={() => navigate('/')}
              className="text-sm"
            >
              Voltar ao Início
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Seleção de Secretário
const SelecionarSecretario = () => {
  const [secretarios, setSecretarios] = useState([]);
  const [selectedSecretario, setSelectedSecretario] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSecretarios = async () => {
      try {
        const response = await axios.get(`${API}/secretarios`);
        setSecretarios(response.data.secretarios);
      } catch (error) {
        toast.error("Erro ao carregar secretários");
      }
    };
    fetchSecretarios();
  }, []);

  const handleSelect = () => {
    if (selectedSecretario) {
      navigate(`/formulario/${selectedSecretario}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50 flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mb-4">
            <Users className="w-8 h-8 text-teal-600" />
          </div>
          <CardTitle className="text-2xl text-gray-800">Selecionar Secretário</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label>Escolha seu nome</Label>
              <Select value={selectedSecretario} onValueChange={setSelectedSecretario}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione seu nome" />
                </SelectTrigger>
                <SelectContent>
                  {secretarios.map((secretario) => (
                    <SelectItem key={secretario} value={secretario}>
                      {secretario}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={handleSelect}
              className="w-full bg-teal-600 hover:bg-teal-700"
              disabled={!selectedSecretario}
            >
              Continuar
            </Button>
          </div>
          <div className="mt-4 text-center">
            <Button 
              variant="outline" 
              onClick={() => navigate('/')}
              className="text-sm"
            >
              Voltar ao Início
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Formulário de Células
const FormularioCelula = () => {
  const [formData, setFormData] = useState({
    nome_celula: "",
    setor: "",
    lider_celula: "",
    data: "",
    lider_treinamento: "",
    secretario: "",
    membros_presentes: "",
    membros_faltantes: "",
    visitantes: "",
    resumo: "",
    dificuldades: "",
    observacoes: "",
    foto_base64: ""
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const secretario = window.location.pathname.split('/').pop();

  useEffect(() => {
    if (secretario) {
      setFormData(prev => ({ ...prev, secretario: secretario }));
    }
  }, [secretario]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, foto_base64: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${API}/formulario`, formData);
      toast.success("Formulário enviado com sucesso!");
      navigate(`/historico/${secretario}`);
    } catch (error) {
      toast.error("Erro ao enviar formulário");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Formulário de Célula</h1>
          <p className="text-gray-600">Secretário: <strong>{secretario}</strong></p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Relatório Semanal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nome_celula">Nome da Célula *</Label>
                  <Input 
                    id="nome_celula"
                    value={formData.nome_celula}
                    onChange={(e) => handleInputChange('nome_celula', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="setor">Setor *</Label>
                  <Input 
                    id="setor"
                    value={formData.setor}
                    onChange={(e) => handleInputChange('setor', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lider_celula">Líder de Célula *</Label>
                  <Input 
                    id="lider_celula"
                    value={formData.lider_celula}
                    onChange={(e) => handleInputChange('lider_celula', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="data">Data *</Label>
                  <Input 
                    id="data"
                    type="date"
                    value={formData.data}
                    onChange={(e) => handleInputChange('data', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lider_treinamento">Líder em Treinamento *</Label>
                  <Input 
                    id="lider_treinamento"
                    value={formData.lider_treinamento}
                    onChange={(e) => handleInputChange('lider_treinamento', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="membros_presentes">Membros Presentes *</Label>
                  <Input 
                    id="membros_presentes"
                    value={formData.membros_presentes}
                    onChange={(e) => handleInputChange('membros_presentes', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="membros_faltantes">Membros Faltantes *</Label>
                  <Input 
                    id="membros_faltantes"
                    value={formData.membros_faltantes}
                    onChange={(e) => handleInputChange('membros_faltantes', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="visitantes">Visitantes *</Label>
                  <Input 
                    id="visitantes"
                    value={formData.visitantes}
                    onChange={(e) => handleInputChange('visitantes', e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="resumo">Resumo *</Label>
                  <Textarea 
                    id="resumo"
                    value={formData.resumo}
                    onChange={(e) => handleInputChange('resumo', e.target.value)}
                    rows={3}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="dificuldades">Dificuldades *</Label>
                  <Textarea 
                    id="dificuldades"
                    value={formData.dificuldades}
                    onChange={(e) => handleInputChange('dificuldades', e.target.value)}
                    rows={3}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="observacoes">Observações *</Label>
                  <Textarea 
                    id="observacoes"
                    value={formData.observacoes}
                    onChange={(e) => handleInputChange('observacoes', e.target.value)}
                    rows={3}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="foto">Foto</Label>
                  <Input 
                    id="foto"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="cursor-pointer"
                  />
                </div>
              </div>

              <Separator />

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  type="submit"
                  className="flex-1 bg-teal-600 hover:bg-teal-700"
                  disabled={loading}
                >
                  {loading ? "Enviando..." : "Enviar Formulário"}
                </Button>
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => navigate(`/historico/${secretario}`)}
                >
                  Ver Histórico
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Dashboard do Supervisor
const DashboardSupervisor = () => {
  const [formularios, setFormularios] = useState([]);
  const [formulariosAgrupados, setFormulariosAgrupados] = useState({});
  const [semanaAtiva, setSemanaAtiva] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFormularios = async () => {
      try {
        const response = await axios.get(`${API}/formularios`);
        const forms = response.data;
        setFormularios(forms);
        
        // Agrupar formulários por semana/ano
        const agrupados = {};
        forms.forEach(form => {
          const chave = `${form.ano}-S${form.semana.toString().padStart(2, '0')}`;
          if (!agrupados[chave]) {
            agrupados[chave] = [];
          }
          agrupados[chave].push(form);
        });
        
        // Ordenar as chaves por ano e semana (mais recente primeiro)
        const chavesOrdenadas = Object.keys(agrupados).sort((a, b) => {
          const [anoA, semanaA] = a.split('-S');
          const [anoB, semanaB] = b.split('-S');
          if (anoA !== anoB) return parseInt(anoB) - parseInt(anoA);
          return parseInt(semanaB) - parseInt(semanaA);
        });
        
        const agrupadosOrdenados = {};
        chavesOrdenadas.forEach(chave => {
          agrupadosOrdenados[chave] = agrupados[chave];
        });
        
        setFormulariosAgrupados(agrupadosOrdenados);
        
        // Definir a primeira semana como ativa
        if (chavesOrdenadas.length > 0) {
          setSemanaAtiva(chavesOrdenadas[0]);
        }
      } catch (error) {
        toast.error("Erro ao carregar formulários");
      } finally {
        setLoading(false);
      }
    };
    fetchFormularios();
  }, []);

  const exportarCSV = async () => {
    try {
      const response = await axios.get(`${API}/export-csv`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'formularios.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success("Arquivo exportado com sucesso!");
    } catch (error) {
      toast.error("Erro ao exportar arquivo");
    }
  };

  const exportarSemanaCsv = (semana) => {
    const formsData = formulariosAgrupados[semana] || [];
    if (formsData.length === 0) {
      toast.error("Não há dados para exportar nesta semana");
      return;
    }

    // Criar CSV manualmente
    const headers = [
      "ID", "Nome da Célula", "Setor", "Líder de Célula", "Data", 
      "Líder em Treinamento", "Secretário", "Membros Presentes", 
      "Membros Faltantes", "Visitantes", "Resumo", "Dificuldades", 
      "Observações", "Semana", "Ano"
    ];
    
    let csvContent = headers.join(",") + "\n";
    
    formsData.forEach(form => {
      const row = [
        form.id,
        `"${form.nome_celula}"`,
        `"${form.setor}"`,
        `"${form.lider_celula}"`,
        form.data,
        `"${form.lider_treinamento}"`,
        form.secretario,
        form.membros_presentes,
        form.membros_faltantes,
        form.visitantes,
        `"${form.resumo}"`,
        `"${form.dificuldades}"`,
        `"${form.observacoes}"`,
        form.semana,
        form.ano
      ];
      csvContent += row.join(",") + "\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `formularios_${semana}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    toast.success(`Arquivo da ${semana} exportado com sucesso!`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dados...</p>
        </div>
      </div>
    );
  }

  const semanas = Object.keys(formulariosAgrupados);
  const formulariosAtivos = formulariosAgrupados[semanaAtiva] || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Dashboard do Supervisor</h1>
            <p className="text-gray-600">Relatórios organizados por semana</p>
          </div>
          <div className="flex gap-4">
            <Button onClick={exportarCSV} className="bg-emerald-600 hover:bg-emerald-700">
              <Download className="w-4 h-4 mr-2" />
              Exportar Tudo (CSV)
            </Button>
            <Button variant="outline" onClick={() => navigate('/')}>
              Voltar ao Início
            </Button>
          </div>
        </div>

        {semanas.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <FileSpreadsheet className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-gray-600 mb-2">Nenhum formulário encontrado</h3>
              <p className="text-gray-500">Os relatórios aparecerão aqui quando forem enviados.</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Relatórios por Semana ({formularios.length} total)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Navegação por semanas */}
              <div className="flex flex-wrap gap-2 mb-6 p-4 bg-gray-50 rounded-lg">
                {semanas.map((semana) => {
                  const [ano, semanaNum] = semana.split('-S');
                  const qtdForms = formulariosAgrupados[semana].length;
                  return (
                    <Button
                      key={semana}
                      variant={semanaAtiva === semana ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSemanaAtiva(semana)}
                      className={`${
                        semanaAtiva === semana 
                          ? "bg-emerald-600 hover:bg-emerald-700" 
                          : "hover:bg-emerald-50"
                      }`}
                    >
                      Semana {semanaNum}/{ano}
                      <Badge variant="secondary" className="ml-2">
                        {qtdForms}
                      </Badge>
                    </Button>
                  );
                })}
              </div>

              {/* Cabeçalho da semana ativa */}
              {semanaAtiva && (
                <div className="flex justify-between items-center mb-4 p-4 bg-emerald-50 rounded-lg">
                  <div>
                    <h3 className="text-lg font-semibold text-emerald-800">
                      {semanaAtiva.replace('-S', ' - Semana ')}
                    </h3>
                    <p className="text-emerald-600">
                      {formulariosAtivos.length} formulário(s) enviado(s)
                    </p>
                  </div>
                  <Button 
                    onClick={() => exportarSemanaCsv(semanaAtiva)}
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Exportar Semana
                  </Button>
                </div>
              )}

              {/* Tabela dos formulários */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Secretário</TableHead>
                      <TableHead>Célula</TableHead>
                      <TableHead>Setor</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead>Líder</TableHead>
                      <TableHead>Membros Presentes</TableHead>
                      <TableHead>Visitantes</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formulariosAtivos.map((form) => (
                      <TableRow key={form.id} className="hover:bg-emerald-50">
                        <TableCell>
                          <Badge variant="outline" className="bg-white">
                            {form.secretario}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">{form.nome_celula}</TableCell>
                        <TableCell>{form.setor}</TableCell>
                        <TableCell>{form.data}</TableCell>
                        <TableCell>{form.lider_celula}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary">{form.membros_presentes}</Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary">{form.visitantes}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              const detalhes = `
RESUMO: ${form.resumo}

DIFICULDADES: ${form.dificuldades}

OBSERVAÇÕES: ${form.observacoes}

LÍDER EM TREINAMENTO: ${form.lider_treinamento}
MEMBROS FALTANTES: ${form.membros_faltantes}
                              `.trim();
                              alert(detalhes);
                            }}
                          >
                            Ver Detalhes
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {formulariosAtivos.length === 0 && semanaAtiva && (
                <div className="text-center py-8 text-gray-500">
                  Nenhum formulário encontrado para esta semana
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

// Histórico do Secretário
const HistoricoSecretario = () => {
  const [dados, setDados] = useState({ formularios: [], relatorio_semanas: [] });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const secretario = window.location.pathname.split('/').pop();

  useEffect(() => {
    const fetchDados = async () => {
      try {
        const response = await axios.get(`${API}/formularios/secretario/${secretario}`);
        setDados(response.data);
      } catch (error) {
        toast.error("Erro ao carregar histórico");
      } finally {
        setLoading(false);
      }
    };
    fetchDados();
  }, [secretario]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando histórico...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Histórico de {secretario}</h1>
            <p className="text-gray-600">Visualize seus relatórios e status semanal</p>
          </div>
          <div className="flex gap-4">
            <Button 
              onClick={() => navigate(`/formulario/${secretario}`)}
              className="bg-teal-600 hover:bg-teal-700"
            >
              Novo Formulário
            </Button>
            <Button variant="outline" onClick={() => navigate('/')}>
              Voltar ao Início
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Status das Semanas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Status das Semanas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dados.relatorio_semanas.map((semana) => (
                  <div key={semana.key} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      {semana.status === "Feito" ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                      <span className="font-medium">
                        Semana {semana.semana}/{semana.ano}
                      </span>
                    </div>
                    <Badge 
                      variant={semana.status === "Feito" ? "default" : "destructive"}
                      className={semana.status === "Feito" ? "bg-green-100 text-green-800" : ""}
                    >
                      {semana.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Últimos Formulários */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5" />
                Últimos Formulários ({dados.formularios.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dados.formularios.slice(0, 5).map((form) => (
                  <div key={form.id} className="p-4 rounded-lg border">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium">{form.nome_celula}</h4>
                      <Badge>S{form.semana}/{form.ano}</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{form.setor}</p>
                    <p className="text-sm text-gray-500">Data: {form.data}</p>
                  </div>
                ))}
                {dados.formularios.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    Nenhum formulário encontrado
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/supervisor" element={<LoginSupervisor />} />
          <Route path="/secretario" element={<SelecionarSecretario />} />
          <Route path="/dashboard-supervisor" element={<DashboardSupervisor />} />
          <Route path="/formulario/:secretario" element={<FormularioCelula />} />
          <Route path="/historico/:secretario" element={<HistoricoSecretario />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </div>
  );
}

export default App;