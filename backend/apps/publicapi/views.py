from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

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
    ref = f"SR-{__import__('django.utils.timezone', fromlist=['now']).now().year}-{(last.id if last else 0) + 1:06d}"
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
