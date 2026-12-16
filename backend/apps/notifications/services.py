from django.core.mail import send_mail

from .models import Notification, NotificationPreference


def notify(organization, email, ntype, message, user=None):
    """In-app notification + console email. WhatsApp is a future channel adapter."""
    pref = NotificationPreference.objects.filter(user=user).first() if user else None
    if pref and not pref.in_app:
        return None
    n = Notification.objects.create(organization=organization, user=user, email=email or "", type=ntype, message=message)
    if email and (not pref or pref.email):
        send_mail(f"[AftercareOS] {ntype}", message, None, [email], fail_silently=True)
    return n
