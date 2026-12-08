
from django.urls import path

from .views import (
    DoctorRegistrationView,
    ClerkIdentityLinkView,
)


urlpatterns = [
    path(
        "register/",
        DoctorRegistrationView.as_view(),
        name="doctor-register"
    ),
    path(
        "link-clerk/",
        ClerkIdentityLinkView.as_view(),
        name="doctor-link-clerk"
    ),
]
