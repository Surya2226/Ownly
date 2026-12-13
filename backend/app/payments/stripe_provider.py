import stripe

from app.payments.base import PaymentProvider, PaymentOrderResult, PaymentVerificationResult
from app.core.config import settings


class StripeProvider(PaymentProvider):
    """
    Stripe works differently from Razorpay: instead of order+signature verification,
    Stripe uses PaymentIntents (created server-side) and webhook signature checks.

    create_order() here creates a PaymentIntent and returns its client_secret as the
    "order_id" — the frontend Stripe.js widget uses that client_secret to confirm payment.
    verify_payment() re-fetches the PaymentIntent from Stripe's API and checks its status
    rather than verifying a signature, since Stripe.js confirms payment client-side and
    Stripe is the source of truth for whether it succeeded.
    """

    name = "stripe"

    def __init__(self):
        self._configured = bool(settings.stripe_secret_key)
        if self._configured:
            stripe.api_key = settings.stripe_secret_key

    def is_configured(self) -> bool:
        return self._configured

    def get_client_key(self) -> str:
        return settings.stripe_publishable_key or "pk_test_demo"

    def create_order(self, amount_rupees: float, notes: dict = None) -> PaymentOrderResult:
        # Stripe historically expects USD-style 2-decimal currencies in the smallest unit.
        # If you're charging in INR, Stripe does support it — smallest unit is paise, same as Razorpay.
        amount_paise = int(round(amount_rupees * 100))

        if not self.is_configured():
            return PaymentOrderResult(
                order_id=f"pi_demo_{amount_paise}_secret_demo",
                amount=amount_paise,
                currency="inr",
                client_key="pk_test_demo",
            )

        intent = stripe.PaymentIntent.create(
            amount=amount_paise,
            currency="inr",
            metadata=notes or {},
            automatic_payment_methods={"enabled": True},
        )
        return PaymentOrderResult(
            order_id=intent.client_secret,
            amount=amount_paise,
            currency="inr",
            client_key=self.get_client_key(),
            raw={"payment_intent_id": intent.id},
        )

    def verify_payment(self, payload: dict) -> PaymentVerificationResult:
        payment_intent_id = payload.get("payment_intent_id")

        if not self.is_configured():
            return PaymentVerificationResult(verified=True, payment_id=payment_intent_id, reason="demo_mode")

        try:
            intent = stripe.PaymentIntent.retrieve(payment_intent_id)
        except Exception as e:
            return PaymentVerificationResult(verified=False, payment_id=payment_intent_id, reason=str(e))

        if intent.status != "succeeded":
            return PaymentVerificationResult(verified=False, payment_id=payment_intent_id, reason=f"status={intent.status}")

        return PaymentVerificationResult(verified=True, payment_id=intent.id)
