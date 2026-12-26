from django.contrib import admin
from .models import PaymentAccount, PaymentAuditEvent, PaymentRequest, PaymentTransaction, Receipt

admin.site.register([PaymentAccount, PaymentRequest, PaymentTransaction, PaymentAuditEvent, Receipt])
