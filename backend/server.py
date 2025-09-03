from fastapi import FastAPI, APIRouter, HTTPException, Form, File, UploadFile
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import csv
import io
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import base64


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Secretários pré-definidos
SECRETARIOS = [
    "CAROL", "LAIS", "ELIANDRA", "ELIETE", "HELOISA", "DANIELY", 
    "LORRANE", "LUCIMAR", "MAILA", "YASMIN", "PIETRA", "SARA", "VAL", "ALICE"
]

# Define Models
class FormularioCreate(BaseModel):
    nome_celula: str
    setor: str
    lider_celula: str
    data: str
    lider_treinamento: str
    secretario: str
    membros_presentes: str
    membros_faltantes: str
    visitantes: str
    resumo: str
    dificuldades: str
    observacoes: str
    foto_base64: Optional[str] = None
    semana: Optional[int] = None
    ano: Optional[int] = None

class Formulario(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nome_celula: str
    setor: str
    lider_celula: str
    data: str
    lider_treinamento: str
    secretario: str
    membros_presentes: str
    membros_faltantes: str
    visitantes: str
    resumo: str
    dificuldades: str
    observacoes: str
    foto_base64: Optional[str] = None
    semana: int
    ano: int
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LoginRequest(BaseModel):
    nome: str
    senha: str

def get_week_number(date_str: str):
    """Retorna o número da semana do ano para uma data"""
    try:
        date_obj = datetime.strptime(date_str, "%Y-%m-%d")
        return date_obj.isocalendar()[1]
    except:
        return datetime.now().isocalendar()[1]

# Rotas
@api_router.post("/login-supervisor")
async def login_supervisor(login: LoginRequest):
    if login.nome == "MARIANA MOTA" and login.senha == "marisupervisora":
        return {"success": True, "message": "Login realizado com sucesso"}
    else:
        raise HTTPException(status_code=401, detail="Credenciais inválidas")

@api_router.get("/secretarios")
async def get_secretarios():
    return {"secretarios": SECRETARIOS}

@api_router.post("/formulario", response_model=Formulario)
async def criar_formulario(formulario_data: FormularioCreate):
    # Calcular semana automaticamente baseado na data
    semana = get_week_number(formulario_data.data)
    ano = datetime.strptime(formulario_data.data, "%Y-%m-%d").year
    
    formulario_data.semana = semana
    formulario_data.ano = ano
    
    formulario_obj = Formulario(**formulario_data.dict())
    
    # Preparar dados para MongoDB
    form_dict = formulario_obj.dict()
    form_dict['timestamp'] = form_dict['timestamp'].isoformat()
    
    await db.formularios.insert_one(form_dict)
    return formulario_obj

@api_router.get("/formularios", response_model=List[Formulario])
async def get_formularios():
    formularios = await db.formularios.find().sort("timestamp", -1).to_list(1000)
    
    for form in formularios:
        if isinstance(form.get('timestamp'), str):
            form['timestamp'] = datetime.fromisoformat(form['timestamp'])
    
    return [Formulario(**form) for form in formularios]

@api_router.get("/formularios/secretario/{secretario}")
async def get_formularios_secretario(secretario: str):
    formularios = await db.formularios.find({"secretario": secretario}).sort("timestamp", -1).to_list(1000)
    
    for form in formularios:
        if isinstance(form.get('timestamp'), str):
            form['timestamp'] = datetime.fromisoformat(form['timestamp'])
    
    # Agrupar por semana/ano
    semanas_feitas = {}
    for form in formularios:
        key = f"{form['ano']}-W{form['semana']:02d}"
        if key not in semanas_feitas:
            semanas_feitas[key] = []
        semanas_feitas[key].append(form)
    
    # Gerar relatório de semanas (últimas 12 semanas)
    ano_atual = datetime.now().year
    semana_atual = datetime.now().isocalendar()[1]
    
    relatorio_semanas = []
    for i in range(12):
        semana = semana_atual - i
        ano = ano_atual
        if semana <= 0:
            semana = 52 + semana
            ano = ano_atual - 1
        
        key = f"{ano}-W{semana:02d}"
        status = "Feito" if key in semanas_feitas else "Não feito"
        relatorio_semanas.append({
            "semana": semana,
            "ano": ano,
            "status": status,
            "key": key,
            "formularios": semanas_feitas.get(key, [])
        })
    
    return {
        "formularios": [Formulario(**form) for form in formularios],
        "relatorio_semanas": relatorio_semanas
    }

@api_router.get("/export-csv")
async def export_csv():
    formularios = await db.formularios.find().sort("timestamp", -1).to_list(1000)
    
    # Criar CSV
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Cabeçalho
    headers = [
        "ID", "Nome da Célula", "Setor", "Líder de Célula", "Data", 
        "Líder em Treinamento", "Secretário", "Membros Presentes", 
        "Membros Faltantes", "Visitantes", "Resumo", "Dificuldades", 
        "Observações", "Semana", "Ano", "Data de Criação"
    ]
    writer.writerow(headers)
    
    # Dados
    for form in formularios:
        row = [
            form.get('id', ''),
            form.get('nome_celula', ''),
            form.get('setor', ''),
            form.get('lider_celula', ''),
            form.get('data', ''),
            form.get('lider_treinamento', ''),
            form.get('secretario', ''),
            form.get('membros_presentes', ''),
            form.get('membros_faltantes', ''),
            form.get('visitantes', ''),
            form.get('resumo', ''),
            form.get('dificuldades', ''),
            form.get('observacoes', ''),
            form.get('semana', ''),
            form.get('ano', ''),
            form.get('timestamp', '')
        ]
        writer.writerow(row)
    
    output.seek(0)
    
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode('utf-8')),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=formularios.csv"}
    )

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()