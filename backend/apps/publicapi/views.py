from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from apps.accounts.models import User
from apps.catalog.models import ProductUnit
from apps.service.models import Customer, RequestEvent, ServiceRequest
from apps.warranty.models import Registration
from apps.warranty.services import compute_entitlement


@api_view(["GET"])
@permission_classes([AllowAny])
def lookup(request, serial):
    unit = ProductUnit.objects.select_related("model", "organization").filter(serial_no__iexact=serial).first()
    if not unit:
        return Response({"error": "Product not found for this serial number."}, status=404)
    reg = Registration.objects.filter(product_unit=unit).select_related("policy").first()
    ent = compute_entitlement(reg) if reg else {"status": "not_registered", "expires_on": None, "components": []}
    return Response({
        "serial_no": unit.serial_no, "model": unit.model.name, "organization": unit.organization.name,
        "warranty": ent, "registered": bool(reg),
    })


@api_view(["POST"])
@permission_classes([AllowAny])
def public_service_request(request):
    serial = request.data.get("serial_no", "")
    unit = ProductUnit.objects.filter(serial_no__iexact=serial).first()
    if not unit:
        return Response({"error": "Unknown serial number."}, status=400)
    name = request.data.get("name", "").strip()
    phone = request.data.get("phone", "").strip()
    if not name or not phone:
        return Response({"error": "Name and phone are required."}, status=400)
    cust, _ = Customer.objects.get_or_create(organization=unit.organization, phone=phone, defaults={"name": name, "email": request.data.get("email", "")})
    last = ServiceRequest.objects.order_by("-id").first()
    ref = f"SR-{timezone.now().year}-{(last.id if last else 0) + 1:06d}"
    req = ServiceRequest.objects.create(
        organization=unit.organization, ref_no=ref, product_unit=unit, customer=cust,
        category=request.data.get("category", "General"), description=request.data.get("description", ""),
        preferred_contact=phone,
    )
    RequestEvent.objects.create(request=req, to_status="submitted", note="Submitted via public portal")
    return Response({"ref_no": req.ref_no, "status": req.status}, status=201)


@api_view(["GET"])
@permission_classes([AllowAny])
def track_request(request, ref):
    req = ServiceRequest.objects.filter(ref_no=ref).prefetch_related("events").first()
    if not req:
        return Response({"error": "Request not found."}, status=404)
    return Response({
        "ref_no": req.ref_no, "status": req.status, "serial_no": req.product_unit.serial_no,
        "events": [{"to_status": e.to_status, "note": e.note, "created_at": e.created_at} for e in req.events.all()],
    })


# ---- Logged-in customer portal ----

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_products(request):
    u = request.user
    if u.role != User.ROLE_CUSTOMER:
        return Response({"error": "Customer portal only."}, status=403)
    regs = Registration.objects.filter(organization_id=u.organization_id, customer__email__iexact=u.email).select_related("product_unit__model", "policy")
    out = []
    for r in regs:
        ent = compute_entitlement(r)
        out.append({
            "id": r.id, "product_unit": r.product_unit_id, "serial_no": r.product_unit.serial_no, "model": r.product_unit.model.name,
            "warranty_status": ent["status"], "expires_on": ent.get("expires_on"),
            "components": ent.get("components", []), "invoice_date": r.invoice_date,
        })
    return Response(out)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def register_product(request):
    u = request.user
    if u.role != User.ROLE_CUSTOMER:
        return Response({"error": "Customer portal only."}, status=403)
    serial = (request.data.get("serial_no") or "").strip()
    unit = ProductUnit.objects.filter(organization_id=u.organization_id, serial_no__iexact=serial).first()
    if not unit:
        return Response({"error": "Serial number not found for your organization."}, status=400)
    if Registration.objects.filter(product_unit=unit).exists():
        return Response({"error": "This serial number is already registered."}, status=400)
    cust = Customer.objects.filter(organization=u.organization, email__iexact=u.email).first()
    if not cust:
        cust = Customer.objects.create(organization=u.organization, name=u.first_name or u.email,
                                       email=u.email, phone=u.phone, user=u)
    policy = __import__("apps.warranty.models", fromlist=["WarrantyPolicy"]).WarrantyPolicy.objects.filter(
        organization_id=u.organization_id, is_active=True).first()
    reg = Registration.objects.create(
        organization=u.organization, product_unit=unit, customer=cust, policy=policy,
        invoice_date=request.data.get("invoice_date") or None,
    )
    unit.status = "registered"
    unit.save(update_fields=["status"])
    ent = compute_entitlement(reg)
    return Response({"id": reg.id, "serial_no": unit.serial_no, "warranty_status": ent["status"],
                     "expires_on": ent.get("expires_on")}, status=201)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_requests(request):
    u = request.user
    if u.role != User.ROLE_CUSTOMER:
        return Response({"error": "Customer portal only."}, status=403)
    reqs = ServiceRequest.objects.filter(organization_id=u.organization_id, customer__email__iexact=u.email).select_related("product_unit").prefetch_related("events")
    return Response([{
        "id": r.id, "ref_no": r.ref_no, "serial_no": r.product_unit.serial_no, "category": r.category,
        "description": r.description, "status": r.status, "created_at": r.created_at,
        "events": [{"to_status": e.to_status, "note": e.note, "created_at": e.created_at} for e in r.events.all()],
    } for r in reqs])
