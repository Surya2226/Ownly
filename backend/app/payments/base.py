"""
Abstract payment provider interface.

Every payment gateway (Razorpay, Stripe, future ones) implements this
exact shape. Routers and the frontend never import a specific provider —
they only ever call get_payment_provider() and use these four methods.

To add a new gateway:
  1. Create app/payments/<name>_provider.py implementing PaymentProvider
  2. Register it in app/payments/__init__.py's PROVIDERS dict
  3. Set PAYMENT_PROVIDER=<name> in .env

Nothing else in the codebase changes.
"""
from abc import ABC, abstractmethod
from typing import Optional


class PaymentOrderResult:
    """Normalized response shape returned by create_order(), regardless of gateway."""
    def __init__(self, order_id: str, amount: float, currency: str, client_key: str, raw: dict = None):
        self.order_id = order_id
        self.amount = amount
        self.currency = currency
        self.client_key = client_key  # the publishable/public key the frontend widget needs
        self.raw = raw or {}

    def to_dict(self):
        return {
            "id": self.order_id,
            "amount": self.amount,
            "currency": self.currency,
            "key": self.client_key,
            **self.raw,
        }


class PaymentVerificationResult:
    def __init__(self, verified: bool, payment_id: Optional[str] = None, reason: Optional[str] = None):
        self.verified = verified
        self.payment_id = payment_id
        self.reason = reason


class PaymentProvider(ABC):
    """Every payment gateway integration must implement this interface."""

    name: str = "base"

    @abstractmethod
    def create_order(self, amount_rupees: float, notes: dict = None) -> PaymentOrderResult:
        """Create a payment order/intent with the gateway. Amount is in rupees (not paise/cents)."""
        ...

    @abstractmethod
    def verify_payment(self, payload: dict) -> PaymentVerificationResult:
        """Verify a completed payment's signature/status server-side. Never trust the frontend alone."""
        ...

    @abstractmethod
    def get_client_key(self) -> str:
        """The public/publishable key the frontend checkout widget needs to open."""
        ...

    @abstractmethod
    def is_configured(self) -> bool:
        """Whether real API keys are set, or this provider is running in demo/fallback mode."""
        ...
