from datetime import date

from dateutil.relativedelta import relativedelta


def add_months(d, months):
    return d + relativedelta(months=months)


def compute_entitlement(registration, on_date=None):
    """Deterministic warranty entitlement. Pure function, no side effects."""
    on_date = on_date or date.today()
    policy = registration.policy
    if not policy:
        return {"status": "no_policy", "expires_on": None, "components": []}
    basis = policy.start_basis
    if basis == "invoice_date":
        start = registration.invoice_date
    elif basis == "mfg_date":
        start = registration.product_unit.mfg_date
    else:
        start = registration.created_at.date() if registration.created_at else None
    if not start:
        return {"status": "unknown", "expires_on": None, "components": []}
    expires = add_months(start, policy.duration_months)
    components = []
    for rule in policy.rules.all():
        c_exp = add_months(start, rule.duration_months)
        components.append({
            "component": rule.component,
            "expires_on": c_exp.isoformat(),
            "status": "active" if on_date <= c_exp else "expired",
        })
    return {
        "status": "active" if on_date <= expires else "expired",
        "start_date": start.isoformat(),
        "expires_on": expires.isoformat(),
        "policy": policy.name,
        "components": components,
    }
