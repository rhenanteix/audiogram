# app/api/v1/router.py
from fastapi import APIRouter
from app.api.v1 import auth, exames, home, tenants, prontuarios, system, onboarding
from app.api.v1 import empresas, trabalhadores, asos, vencimentos

api_router = APIRouter()

# Módulo 0 — Home (Dashboard)
api_router.include_router(home.router)

# Módulo 1 — Autenticação
api_router.include_router(auth.router)

# Módulo 1b — Onboarding self-service (Tenant + admin + JWT)
api_router.include_router(onboarding.router)

# Módulo 2 — Exames audiológicos (Audiometria)
api_router.include_router(exames.router)

# Módulo 2b — Prontuários clínicos (Prontuário Clínico, Acuidade Visual)
api_router.include_router(prontuarios.router)

# Módulo 2c — System / Licenciamento (feature flags)
api_router.include_router(system.router)

# Módulo 3 — Tenants / White-label
api_router.include_router(tenants.router)

# Módulo 4 — SST: Empresas, Trabalhadores e ASO (Fase 1)
api_router.include_router(empresas.router)
api_router.include_router(trabalhadores.router)
api_router.include_router(asos.router)

# Módulo 5 — SST: Vencimentos do periódico & PCMSO (Fase 2)
api_router.include_router(vencimentos.router)
