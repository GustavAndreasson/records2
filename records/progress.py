from django.core.cache import cache

current_job = None


def init(job_key, processes=None):
    global current_job
    current_job = job_key
    if current_job and processes:
        cache.set(__cache_key(current_job), {k: 0 for k in processes}, timeout=300)


def clear_processes(processes=None):
    global current_job
    if current_job:
        if processes:
            progress = get_progress(current_job)
            for process in processes:
                if process in progress:
                    del progress[process]
            if len(progress) > 0:
                cache.set(__cache_key(current_job), progress, timeout=300)
                return
        cache.delete(__cache_key(current_job))
        current_job = None


def update_progress(process, percent):
    if current_job:
        progress = get_progress(current_job)
        progress[process] = percent
        cache.set(__cache_key(current_job), progress, timeout=300)


def get_progress(job_key=None):
    key = job_key or current_job
    if key:
        return cache.get(__cache_key(key), {})
    return {}


def __cache_key(job_key):
    return f"progress-{job_key}"
