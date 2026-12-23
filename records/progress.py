from django.core.cache import cache

current_job = None


def init(job_key, processes=None):
    global current_job
    current_job = job_key
    if current_job and processes:
        cache.set(__cacheKey(current_job), {k: 0 for k in processes}, timeout=300)


def clearProcesses(processes=None):
    global current_job
    if current_job:
        if processes:
            progress = getProgress(current_job)
            for process in processes:
                if process in progress:
                    del progress[process]
            if len(progress) > 0:
                cache.set(__cacheKey(current_job), progress, timeout=300)
                return
        cache.delete(__cacheKey(current_job))
        current_job = None


def updateProgress(process, percent):
    if current_job:
        progress = getProgress(current_job)
        progress[process] = percent
        cache.set(__cacheKey(current_job), progress, timeout=300)


def getProgress(job_key=None):
    key = job_key or current_job
    if key:
        return cache.get(__cacheKey(key), {})
    return {}


def __cacheKey(job_key):
    return f"progress-{job_key}"
