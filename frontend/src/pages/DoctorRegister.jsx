import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function DoctorRegister() {
  const navigate = useNavigate();
  const doctorFileRef = useRef(null);
  const clinicFileRef = useRef(null);
  const authorizationFileRef = useRef(null);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    medical_registration_number: "",
    medical_council: "",
    clinic_name: "",
    clinic_address: "",
    clinic_license_number: "",
    clinic_phone: "",
  });
  const [doctorLicense, setDoctorLicense] = useState(null);
  const [clinicLicense, setClinicLicense] = useState(null);
  const [authorizationDocument, setAuthorizationDocument] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    if (!doctorLicense || !clinicLicense) {
      setError("Doctor license and clinic license are required.");
      setLoading(false);
      return;
    }

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => data.append(key, value));
    data.append("doctor_license", doctorLicense);
    data.append("clinic_license", clinicLicense);
    if (authorizationDocument) data.append("authorization_document", authorizationDocument);

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/doctors/register/", data);
      setMessage(response.data.message || "Registration submitted successfully.");
      setFormData({
        full_name: "", email: "", phone: "", medical_registration_number: "",
        medical_council: "", clinic_name: "", clinic_address: "",
        clinic_license_number: "", clinic_phone: "",
      });
      setDoctorLicense(null);
      setClinicLicense(null);
      setAuthorizationDocument(null);
      [doctorFileRef, clinicFileRef, authorizationFileRef].forEach((ref) => {
        if (ref.current) ref.current.value = "";
      });
    } catch (err) {
      console.error(err);
      if (err.response?.data) {
        setError(typeof err.response.data === "object" ? JSON.stringify(err.response.data) : err.response.data);
      } else {
        setError("Unable to connect to the server. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fileName = (file) => file?.name || "No file selected";

  return (
    <main className="dr-page">
      <div className="dr-shell">
        <header className="dr-topbar">
          <div className="dr-brand-mark">PG</div>
          <div className="dr-brand-copy"><span>PNEUMOGUARD</span><strong>Clinical decision support</strong></div>
          <div className="dr-secure-pill"><span /> Secure registration</div>
        </header>

        <section className="dr-intro">
          <div>
            <div className="dr-eyebrow">PRACTITIONER ONBOARDING</div>
            <h1>Doctor registration</h1>
            <p>Register your medical practice to request access to the PneumoGuard clinical workflow.</p>
          </div>
          <div className="dr-intro-side"><span className="dr-intro-icon">✦</span><div><strong>Verification required</strong><small>Your details and documents are reviewed by an administrator.</small></div></div>
        </section>

        {message && <div className="dr-alert dr-alert-success" role="status"><span>✓</span><div><strong>Registration submitted</strong><p>{message}</p></div></div>}
        {error && <div className="dr-alert dr-alert-error" role="alert"><span>!</span><div><strong>Unable to submit registration</strong><p>{error}</p></div></div>}

        <form className="dr-form" onSubmit={handleSubmit}>
          <section className="dr-panel">
            <div className="dr-section-head"><div className="dr-step">01</div><div><h2>Doctor information</h2><p>Enter your professional and contact details.</p></div><span className="dr-section-tag">Practitioner</span></div>
            <div className="dr-fields">
              <div className="dr-field dr-span-2"><label htmlFor="dr-full-name">Full name <i>*</i></label><input id="dr-full-name" type="text" name="full_name" value={formData.full_name} onChange={handleChange} placeholder="Dr. John Smith" required /></div>
              <div className="dr-field"><label htmlFor="dr-email">Email address <i>*</i></label><input id="dr-email" type="email" name="email" value={formData.email} onChange={handleChange} placeholder="doctor@example.com" required /><small>Use an email address you can access.</small></div>
              <div className="dr-field"><label htmlFor="dr-phone">Phone number <i>*</i></label><input id="dr-phone" type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="9876543210" required /></div>
              <div className="dr-field"><label htmlFor="dr-reg-no">Medical registration number <i>*</i></label><input id="dr-reg-no" type="text" name="medical_registration_number" value={formData.medical_registration_number} onChange={handleChange} placeholder="Registration number" required /></div>
              <div className="dr-field"><label htmlFor="dr-council">Medical council <i>*</i></label><input id="dr-council" type="text" name="medical_council" value={formData.medical_council} onChange={handleChange} placeholder="e.g. Maharashtra Medical Council" required /></div>
            </div>
          </section>

          <section className="dr-panel">
            <div className="dr-section-head"><div className="dr-step">02</div><div><h2>Clinic information</h2><p>Provide the details of the medical practice associated with this registration.</p></div><span className="dr-section-tag">Practice</span></div>
            <div className="dr-fields">
              <div className="dr-field"><label htmlFor="dr-clinic-name">Clinic name <i>*</i></label><input id="dr-clinic-name" type="text" name="clinic_name" value={formData.clinic_name} onChange={handleChange} placeholder="ABC Healthcare Clinic" required /></div>
              <div className="dr-field"><label htmlFor="dr-clinic-license">Clinic license number <i>*</i></label><input id="dr-clinic-license" type="text" name="clinic_license_number" value={formData.clinic_license_number} onChange={handleChange} placeholder="Clinic license number" required /></div>
              <div className="dr-field dr-span-2"><label htmlFor="dr-clinic-address">Clinic address <i>*</i></label><textarea id="dr-clinic-address" name="clinic_address" value={formData.clinic_address} onChange={handleChange} placeholder="Enter complete clinic address" rows={3} required /></div>
              <div className="dr-field"><label htmlFor="dr-clinic-phone">Clinic phone</label><input id="dr-clinic-phone" type="tel" name="clinic_phone" value={formData.clinic_phone} onChange={handleChange} placeholder="Clinic contact number" /></div>
            </div>
          </section>

          <section className="dr-panel">
            <div className="dr-section-head"><div className="dr-step">03</div><div><h2>Verification documents</h2><p>Upload supporting documents for administrator review.</p></div><span className="dr-section-tag">Documents</span></div>
            <div className="dr-upload-grid">
              <div className="dr-upload-card"><div className="dr-upload-icon">▤</div><label htmlFor="dr-doctor-file">Doctor registration certificate <i>*</i></label><p>Proof of your professional medical registration.</p><input ref={doctorFileRef} id="dr-doctor-file" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(event) => setDoctorLicense(event.target.files[0] || null)} required /><div className="dr-file-status">{doctorLicense ? <><span>✓</span>{fileName(doctorLicense)}</> : "Choose a file · PDF, JPG or PNG"}</div></div>
              <div className="dr-upload-card"><div className="dr-upload-icon">▤</div><label htmlFor="dr-clinic-file">Clinic license <i>*</i></label><p>Proof of the clinic or practice license.</p><input ref={clinicFileRef} id="dr-clinic-file" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(event) => setClinicLicense(event.target.files[0] || null)} required /><div className="dr-file-status">{clinicLicense ? <><span>✓</span>{fileName(clinicLicense)}</> : "Choose a file · PDF, JPG or PNG"}</div></div>
              <div className="dr-upload-card dr-upload-optional"><div className="dr-upload-icon">＋</div><label htmlFor="dr-auth-file">Authorization document</label><p>Additional authorization evidence, if applicable.</p><input ref={authorizationFileRef} id="dr-auth-file" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(event) => setAuthorizationDocument(event.target.files[0] || null)} /><div className="dr-file-status">{authorizationDocument ? <><span>✓</span>{fileName(authorizationDocument)}</> : "Optional · PDF, JPG or PNG"}</div></div>
            </div>
          </section>

          <footer className="dr-submit-panel"><div className="dr-review-note"><span>⌑</span><div><strong>Administrator verification</strong><p>Your submitted details and required documents will be reviewed before access is approved.</p></div></div><button className="dr-submit-button" type="submit" disabled={loading}>{loading ? <><span className="dr-spinner" />Submitting registration…</> : <>Submit registration <span>→</span></>}</button></footer>
        </form>
        <div className="dr-bottom-note">PneumoGuard · Secure practitioner onboarding</div>
      </div>
    </main>
  );
}

export default DoctorRegister;
