from django.db import migrations

DOCTOR_INITIALS = {
    1: "XY",
    2: "TJ",
    3: "DT",
}

PATIENT_OWNERSHIP = {
    "PNEU-000001": 1,
    "PNEU-000002": 2,
    "PNEU-000003": 3,
    "PNEU-000005": 2,
}


def migrate_identifiers(apps, schema_editor):
    Doctor = apps.get_model("doctors", "Doctor")
    Patient = apps.get_model("patients", "Patient")

    for doctor_id in DOCTOR_INITIALS:
        if not Doctor.objects.filter(pk=doctor_id).exists():
            raise RuntimeError(
                f"Expected Doctor ID {doctor_id} was not found."
            )

    for doctor_id in DOCTOR_INITIALS:
        doctor = Doctor.objects.get(pk=doctor_id)
        registration_date = doctor.created_at.strftime("%Y%m%d")

        doctor.doctor_unique_id = (
            f"PG-DOC-{doctor.id:04d}-"
            f"{registration_date}-"
            f"{doctor.medical_registration_number}"
        )
        doctor.save(update_fields=["doctor_unique_id"])

    for old_patient_id in PATIENT_OWNERSHIP:
        if not Patient.objects.filter(
            patient_id=old_patient_id
        ).exists():
            raise RuntimeError(
                f"Expected patient {old_patient_id} was not found."
            )

    sequence_by_doctor = {
        doctor_id: 0 for doctor_id in DOCTOR_INITIALS
    }

    for old_patient_id, doctor_id in PATIENT_OWNERSHIP.items():
        patient = Patient.objects.get(patient_id=old_patient_id)

        sequence_by_doctor[doctor_id] += 1
        sequence = sequence_by_doctor[doctor_id]
        initials = DOCTOR_INITIALS[doctor_id]

        patient.doctor_id = doctor_id
        patient.patient_id = (
            f"PG-{doctor_id:04d}-{initials}-{sequence:06d}"
        )
        patient.save(update_fields=["doctor", "patient_id"])

    for doctor_id, sequence in sequence_by_doctor.items():
        Doctor.objects.filter(pk=doctor_id).update(
            patient_sequence=sequence
        )


class Migration(migrations.Migration):
    dependencies = [
        ("doctors", "0002_doctor_clerk_user_id_doctor_doctor_unique_id_and_more"),
        ("patients", "0005_patient_doctor"),
    ]

    operations = [
        migrations.RunPython(
            migrate_identifiers,
            migrations.RunPython.noop,
        ),
    ]