import json
from django.http import HttpResponse
from .. import progress
from records.services import queue as queueService


def getProgress(request):
    job_key = request.GET.get("jobKey")
    return HttpResponse(
        json.dumps(progress.getProgress(job_key) if job_key else {}),
        content_type="application/json",
    )


def getSyncStatus(request, job_type, target):
    job_key = queueService.make_job_key(job_type, target)
    status = queueService.get_job_status(job_key) or "idle"
    return HttpResponse(
        json.dumps(
            {
                "jobKey": job_key,
                "status": status,
                "progress": progress.getProgress(job_key),
            }
        ),
        content_type="application/json",
    )
