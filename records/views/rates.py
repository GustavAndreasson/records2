from django.http import HttpResponse, Http404
from django.views.decorators.http import require_GET
from django.utils.html import escape
import json
import records.services.rates as rates_service


@require_GET
def get_rate(request, currency):
    cur = escape(currency)
    if not (cur.isupper() and len(cur) == 3):
        raise Http404
    rate = rates_service.get_rate(cur)
    if not rate:
        raise Http404
    return HttpResponse(json.dumps({"currency": cur, "rate": rate}))
