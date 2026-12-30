"""Read-only CentralDark telemetry via the existing Hermes status handler."""
from fastapi import APIRouter
from hermes_cli.web_routers.status import get_system_stats

router = APIRouter()

@router.get("/system/stats")
def read_system_stats():
    return get_system_stats()
