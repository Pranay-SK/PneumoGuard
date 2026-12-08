
import requests
from django.db import transaction, IntegrityError

from django.conf import settings
from django.contrib.auth.models import User
from django.db import transaction, IntegrityError

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.exceptions import AuthenticationFailed

from accounts.authentication import ClerkIdentityAuthentication

from .models import Doctor, Clinic, VerificationDocument
from .serializers import DoctorRegistrationSerializer


class DoctorRegistrationView(APIView):

    permission_classes = [AllowAny]
    authentication_classes = []
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):

        serializer = DoctorRegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        try:
            with transaction.atomic():

                user = User.objects.create_user(
                    username=data["email"],
                    email=data["email"],
                    first_name=data["full_name"],
                    is_active=False,
                )

                doctor = Doctor.objects.create(
                    user=user,
                    full_name=data["full_name"],
                    email=data["email"],
                    phone=data["phone"],
                    medical_registration_number=data[
                        "medical_registration_number"
                    ],
                    medical_council=data["medical_council"],
                    status="PENDING",
                    is_activated=False,
                )

                Clinic.objects.create(
                    doctor=doctor,
                    clinic_name=data["clinic_name"],
                    address=data["clinic_address"],
                    license_number=data["clinic_license_number"],
                    clinic_phone=data.get("clinic_phone", ""),
                )

                VerificationDocument.objects.create(
                    doctor=doctor,
                    document_type="DOCTOR_LICENSE",
                    file=data["doctor_license"],
                )

                VerificationDocument.objects.create(
                    doctor=doctor,
                    document_type="CLINIC_LICENSE",
                    file=data["clinic_license"],
                )

                if data.get("authorization_document"):
                    VerificationDocument.objects.create(
                        doctor=doctor,
                        document_type="AUTHORIZATION",
                        file=data["authorization_document"],
                    )

        except IntegrityError:
            return Response(
                {
                    "error": (
                        "An account with these registration details "
                        "already exists."
                    )
                },
                status=status.HTTP_409_CONFLICT,
            )

        return Response(
            {
                "message": (
                    "Registration submitted successfully. "
                    "Please wait for administrator document verification."
                ),
                "doctor_id": doctor.id,
                "doctor_unique_id": doctor.doctor_unique_id,
                "status": doctor.status,
                "is_activated": doctor.is_activated,
            },
            status=status.HTTP_201_CREATED,
        )



class ClerkIdentityLinkView(APIView):

    authentication_classes = [ClerkIdentityAuthentication]
    permission_classes = [AllowAny]

    def post(self, request):

        clerk_user_id = request.auth

        if not clerk_user_id:
            raise AuthenticationFailed("Clerk identity is missing.")

        # Retrieve the Clerk account using the backend Secret Key.
        try:
            response = requests.get(
                f"https://api.clerk.com/v1/users/{clerk_user_id}",
                headers={
                    "Authorization": f"Bearer {settings.CLERK_SECRET_KEY}",
                },
                timeout=10,
            )
            response.raise_for_status()
            clerk_data = response.json()

        except requests.RequestException:
            return Response(
                {"error": "Unable to verify your Clerk account."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        # Confirm the API returned the same identity as the JWT.
        if clerk_data.get("id") != clerk_user_id:
            raise AuthenticationFailed("Clerk identity mismatch.")

        primary_email_id = clerk_data.get("primary_email_address_id")

        primary_email = next(
            (
                item for item in clerk_data.get("email_addresses", [])
                if item.get("id") == primary_email_id
            ),
            None,
        )

        if not primary_email:
            return Response(
                {"error": "No primary email is configured."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if primary_email.get("verification", {}).get("status") != "verified":
            return Response(
                {"error": "Please verify your Clerk email first."},
                status=status.HTTP_403_FORBIDDEN,
            )

        verified_email = (
            primary_email.get("email_address", "").strip().lower()
        )

        try:
            with transaction.atomic():

                doctor = Doctor.objects.select_for_update().select_related(
                    "user"
                ).get(email__iexact=verified_email)

                if doctor.status != "APPROVED":
                    return Response(
                        {"error": "Your doctor application is not approved."},
                        status=status.HTTP_403_FORBIDDEN,
                    )

                if (
                    doctor.clerk_user_id
                    and doctor.clerk_user_id != clerk_user_id
                ):
                    return Response(
                        {"error": "A different Clerk account is already linked."},
                        status=status.HTTP_409_CONFLICT,
                    )

                if Doctor.objects.filter(
                    clerk_user_id=clerk_user_id
                ).exclude(pk=doctor.pk).exists():
                    return Response(
                        {"error": "This Clerk account is linked to another doctor."},
                        status=status.HTTP_409_CONFLICT,
                    )

                doctor.clerk_user_id = clerk_user_id
                doctor.is_activated = True
                doctor.save(
                    update_fields=[
                        "clerk_user_id",
                        "is_activated",
                        "updated_at",
                    ]
                )

                doctor.user.is_active = True
                doctor.user.save(update_fields=["is_active"])

        except Doctor.DoesNotExist:
            return Response(
                {"error": "No doctor registration matches your verified email."},
                status=status.HTTP_404_NOT_FOUND,
            )

        except IntegrityError:
            return Response(
                {"error": "Identity linking conflict. Please contact the administrator."},
                status=status.HTTP_409_CONFLICT,
            )

        return Response(
            {
                "message": "Doctor account activated successfully.",
                "doctor_id": doctor.id,
                "doctor_unique_id": doctor.doctor_unique_id,
                "status": doctor.status,
                "is_activated": doctor.is_activated,
            },
            status=status.HTTP_200_OK,
        )

