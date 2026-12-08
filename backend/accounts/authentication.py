import jwt

from django.conf import settings
from django.contrib.auth.models import AnonymousUser

from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed

from doctors.models import Doctor


def verify_clerk_token(request):
    authorization = request.headers.get("Authorization", "")

    if not authorization.startswith("Bearer "):
        return None

    token = authorization.split(" ", 1)[1].strip()

    if not token:
        raise AuthenticationFailed("Missing Clerk token.")

    try:
        issuer = settings.CLERK_ISSUER.rstrip("/")

        jwks_client = jwt.PyJWKClient(
            f"{issuer}/.well-known/jwks.json"
        )

        signing_key = jwks_client.get_signing_key_from_jwt(token)

        payload = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            issuer=issuer,
            options={
                "require": ["exp", "iat", "sub"],
            },
        )

    except jwt.ExpiredSignatureError:
        raise AuthenticationFailed("Clerk token has expired.")

    except jwt.InvalidIssuerError:
        raise AuthenticationFailed("Clerk token issuer mismatch.")

    except jwt.InvalidSignatureError:
        raise AuthenticationFailed("Clerk token signature is invalid.")

    except Exception as e:
        print("CLERK AUTH ERROR:", type(e).__name__, str(e))
        raise AuthenticationFailed("Clerk token verification failed.")

    clerk_user_id = payload.get("sub")

    if not clerk_user_id:
        raise AuthenticationFailed("Clerk user ID is missing.")

    return clerk_user_id


class ClerkAuthentication(BaseAuthentication):

    def authenticate(self, request):

        clerk_user_id = verify_clerk_token(request)

        if not clerk_user_id:
            return None

        try:
            doctor = Doctor.objects.select_related("user").get(
                clerk_user_id=clerk_user_id
            )

        except Doctor.DoesNotExist:
            raise AuthenticationFailed(
                "Your Clerk account is not linked to a doctor profile."
            )

        user = doctor.user

        if not user.is_active:
            raise AuthenticationFailed(
                "Your Django account is inactive."
            )

        if doctor.status != "APPROVED" or not doctor.is_activated:
            raise AuthenticationFailed(
                "Your doctor account is not approved or activated."
            )

        print("CLERK AUTH SUCCESS: Doctor authenticated.")

        return user, doctor

    def authenticate_header(self, request):
        return "Bearer"


class ClerkIdentityAuthentication(BaseAuthentication):
    """
    Authentication only for the Clerk identity-linking endpoint.
    Does not grant access to doctor or patient records.
    """

    def authenticate(self, request):

        clerk_user_id = verify_clerk_token(request)

        if not clerk_user_id:
            return None

        return AnonymousUser(), clerk_user_id

    def authenticate_header(self, request):
        return "Bearer"