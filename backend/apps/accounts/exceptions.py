from rest_framework.views import exception_handler


def api_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        detail = response.data
        if isinstance(detail, dict) and "detail" in detail:
            message = str(detail["detail"])
        elif isinstance(detail, dict):
            message = "; ".join(f"{k}: {v}" for k, v in detail.items())
        else:
            message = str(detail)
        response.data = {"error": message, "details": detail}
    return response
