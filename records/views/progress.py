import json
from django.http import HttpResponse
from django.views.decorators.http import require_GET
from .. import progress
from records.services import queue as queue_service


@require_GET
def get_progress(request):
    job_key = request.GET.get("jobKey")
    return HttpResponse(
        json.dumps(progress.get_progress(job_key) if job_key else {}),
        content_type="application/json",
    )


@require_GET
def get_sync_status(request, job_type, target):
    job_key = queue_service.make_job_key(job_type, target)
    status = queue_service.get_job_status(job_key) or "idle"
    return HttpResponse(
        json.dumps(
            {
                "jobKey": job_key,
                "status": status,
                "progress": progress.get_progress(job_key),
            }
        ),
        content_type="application/json",
    )
