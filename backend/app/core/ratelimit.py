# app/core/ratelimit.py
"""Rate limiter simples em memória (por processo).

Suficiente para conter abuso do onboarding self-service em uma instância.
Para múltiplas instâncias/replicas, trocar por um backend compartilhado
(Redis, etc.).
"""
from __future__ import annotations

import threading
import time
from collections import defaultdict

_lock = threading.Lock()
_buckets: dict[str, list[float]] = defaultdict(list)


def check_rate_limit(key: str, limit: int, window_seconds: int) -> bool:
    """Retorna True se a requisição está dentro do limite; False se excedeu."""
    now = time.time()
    with _lock:
        timestamps = [t for t in _buckets[key] if now - t < window_seconds]
        _buckets[key] = timestamps
        if len(timestamps) >= limit:
            return False
        timestamps.append(now)
        return True