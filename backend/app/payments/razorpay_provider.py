import hmac
import hashlib
import razorpay

from app.payments.base import PaymentProvider, PaymentOrderResult, PaymentVerificationResult
from app.core.config import settings


class RazorpayProvider(PaymentProvider):
    name = "razorpay"

    def __init__(self):
        self._client = (
            razorpay.Client(auth=(settings.razorpay_key_id, settings.razorpay_key_secret))
            if settings.razorpay_key_id and settings.razorpay_key_secret
            else None
        )

    def is_configured(self) -> bool:
        return self._client is not None

    def get_client_key(self) -> str:
        return settings.razorpay_key_id or "rzp_test_demo"

    def create_order(self, amount_rupees: float, notes: dict = None) -> PaymentOrderResult:
        amount_paise = int(round(amount_rupees * 100))

        if not self.is_configured():
            # Demo mode — lets the app run end-to-end before real keys are added
            return PaymentOrderResult(
                order_id=f"order_demo_{amount_paise}",
                amount=amount_paise,
                currency="INR",
                client_key="rzp_test_demo",
            )

        order = self._client.order.create({
            "amount": amount_paise,
            "currency": "INR",
            "payment_capture": 1,
            "notes": notes or {},
        })
        return PaymentOrderResult(
            order_id=order["id"],
            amount=order["amount"],
            currency=order["currency"],
            client_key=self.get_client_key(),
            raw=order,
        )

    def verify_payment(self, payload: dict) -> PaymentVerificationResult:
        order_id = payload.get("razorpay_order_id")
        payment_id = payload.get("razorpay_payment_id")
        signature = payload.get("razorpay_signature")

        if not self.is_configured():
            # Demo mode — accept without a real signature check
            return PaymentVerificationResult(verified=True, payment_id=payment_id, reason="demo_mode")

        generated_signature = hmac.new(
            settings.razorpay_key_secret.encode(),
            f"{order_id}|{payment_id}".encode(),
            hashlib.sha256,
        ).hexdigest()

        if not hmac.compare_digest(generated_signature, signature or ""):
            return PaymentVerificationResult(verified=False, payment_id=payment_id, reason="signature_mismatch")

        return PaymentVerificationResult(verified=True, payment_id=payment_id)
