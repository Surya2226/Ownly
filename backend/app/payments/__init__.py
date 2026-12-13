"""
Payment provider registry. Routers call get_payment_provider() and never
import RazorpayProvider or StripeProvider directly — this keeps the swap
to a single .env line: PAYMENT_PROVIDER=razorpay | stripe
"""
from functools import lru_cache

from app.payments.base import PaymentProvider
from app.payments.razorpay_provider import RazorpayProvider
from app.payments.stripe_provider import StripeProvider
from app.core.config import settings

PROVIDERS = {
    "razorpay": RazorpayProvider,
    "stripe": StripeProvider,
}


@lru_cache
def get_payment_provider() -> PaymentProvider:
    provider_name = (settings.payment_provider or "razorpay").lower()
    provider_cls = PROVIDERS.get(provider_name)
    if not provider_cls:
        raise ValueError(
            f"Unknown PAYMENT_PROVIDER '{provider_name}'. "
            f"Valid options: {', '.join(PROVIDERS.keys())}"
        )
    return provider_cls()
