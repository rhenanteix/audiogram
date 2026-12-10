# app/api/v1/router.py
from fastapi import APIRouter
from app.api.v1 import auth, exames, home, tenants, prontuarios, system, onboarding, pacientes, triagem, imitanciometria, dispositivos, contato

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

# Módulo 2c — Pacientes & Longitudinal (Pacientes, Timeline, Comparação, Queixas, Retornos, Encaminhamentos, Planos)
api_router.include_router(pacientes.router)

# Módulo 2d — Triagem Auditiva
api_router.include_router(triagem.router)

# Módulo 2e — Imitanciometria
api_router.include_router(imitanciometria.router)

# Módulo 2f — Fase 3: Reabilitação Auditiva e Aparelhos (Dispositivos, Adaptações, Ajustes, Devoluções, Acompanhamentos, Revisões)
api_router.include_router(dispositivos.router)

# Módulo 2g — System / Licenciamento (feature flags)
api_router.include_router(system.router)

# Módulo 3 — Tenants / White-label
api_router.include_router(tenants.router)

# Módulo 4 — Contato / Lead da Landing Page
api_router.include_router(contato.router)
