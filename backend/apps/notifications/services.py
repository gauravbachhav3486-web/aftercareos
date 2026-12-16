from django.core.mail import send_mail

from .models import Notification


def notify(organization, email, ntype, message, user=None):
    """In-app notification + console email. WhatsApp is a future channel adapter."""
    n = Notification.objects.create(organization=organization, user=user, email=email or "", type=ntype, message=message)
    if email:
        send_mail(f"[AftercareOS] {ntype}", message, None, [email], fail_silently=True)
    return n
