import React, { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  Copy,
  Check,
  ExternalLink,
  FileText,
  Trash2,
} from 'lucide-react';
import './DataDeletionRequest.css';

const ACCOUNT_TYPES = [
  { value: 'patient', label: 'Patient / End-User' },
  { value: 'practitioner', label: 'Doctor / Practitioner' },
  { value: 'facility', label: 'Hospital / Diagnostic Center' },
];

const DATA_SCOPES = [
  { id: 'account_profile', label: 'Entire Care2Connect Account & Profile' },
  { id: 'appointments', label: 'Appointment & Consultation History' },
  { id: 'whatsapp_logs', label: 'WhatsApp Chatbot & Communication Logs' },
  { id: 'medical_docs', label: 'Uploaded Medical Documents / Reports' },
];

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  accountType: 'patient',
  scopes: ['account_profile'],
  reason: '',
  confirmed: false,
};

const DataDeletionRequest = () => {
  const headingId = useId();
  const formHeadingId = useId();
  const formRef = useRef(null);
  const announceTimerRef = useRef(null);
  const fieldInteractionRef = useRef(new WeakMap());

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [submittedRequest, setSubmittedRequest] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Data Deletion Request | Care2Connect';
    return () => {
      document.title = prevTitle;
      if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    };
  }, []);

  const getErrorMessage = (input) => {
    if (!input) return '';
    if (input.name === 'fullName') {
      if (input.validity.valueMissing) return 'Please enter your full name.';
      if (input.validity.tooShort) return 'Name must be at least 2 characters.';
    }
    if (input.name === 'email') {
      if (input.validity.valueMissing) return 'Please enter your registered email address.';
      return 'Enter an email address in the format you@example.com.';
    }
    if (input.name === 'phone') {
      if (input.validity.valueMissing) return 'Please enter your registered mobile number.';
      return 'Enter a valid 10 to 15 digit phone number (digits, +, spaces, or -).';
    }
    if (input.name === 'confirmed') {
      return 'Please confirm that you understand data deletion is permanent.';
    }
    return input.validationMessage || 'Please check this field.';
  };

  const announcePolite = (message) => {
    if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    setLiveAnnouncement('');
    announceTimerRef.current = setTimeout(() => {
      setLiveAnnouncement(message);
    }, 350);
  };

  const syncControlValidity = (input, shouldAnnounce = false) => {
    if (!input || !input.name) return;
    const isValid = input.validity.valid;
    const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports('selector(:user-invalid)');

    if (!supportsUserInvalid) {
      input.classList.toggle('user-invalid-fallback', !isValid);
    }

    if (!isValid) {
      const msg = getErrorMessage(input);
      setFieldErrors((prev) => ({ ...prev, [input.name]: msg }));
      if (shouldAnnounce) {
        announcePolite(msg);
      }
    } else {
      setFieldErrors((prev) => {
        if (!prev[input.name]) return prev;
        const next = { ...prev };
        delete next[input.name];
        return next;
      });
    }
  };

  const handleFieldBlur = (e) => {
    const input = e.target;
    const state = fieldInteractionRef.current.get(input) || { hasEdited: false, hasBlurred: false };
    state.hasBlurred = true;
    fieldInteractionRef.current.set(input, state);

    if (state.hasEdited || fieldErrors[input.name]) {
      syncControlValidity(input, true);
    }
  };

  const handleFieldChange = (field) => (e) => {
    const input = e.target;
    const value = input.type === 'checkbox' ? input.checked : input.value;
    setFormData((prev) => ({ ...prev, [field]: value }));

    const state = fieldInteractionRef.current.get(input) || { hasEdited: false, hasBlurred: false };
    state.hasEdited = true;
    fieldInteractionRef.current.set(input, state);

    if (input.type === 'checkbox') {
      syncControlValidity(input, true);
    } else if (fieldErrors[field]) {
      // Clear error immediately once fixed; avoid yelling while user is still typing
      if (input.validity.valid) {
        syncControlValidity(input, false);
      }
    } else if (state.hasBlurred) {
      syncControlValidity(input, false);
    }
  };

  const handleScopeToggle = (scopeId) => {
    setFormData((prev) => {
      const exists = prev.scopes.includes(scopeId);
      const nextScopes = exists
        ? prev.scopes.filter((id) => id !== scopeId)
        : [...prev.scopes, scopeId];
      return { ...prev, scopes: nextScopes };
    });
  };

  const buildRequestSummaryText = (req) => {
    const selectedScopeLabels = DATA_SCOPES
      .filter((s) => req.scopes.includes(s.id))
      .map((s) => s.label);
    const accountLabel = ACCOUNT_TYPES.find((t) => t.value === req.accountType)?.label || req.accountType;

    return [
      `Data Deletion Request - Care2Connect`,
      `Reference ID: ${req.referenceId}`,
      `Submitted At: ${req.submittedAt}`,
      `Full Name: ${req.fullName}`,
      `Registered Email: ${req.email}`,
      `Registered Phone: ${req.phone}`,
      `Account Type: ${accountLabel}`,
      `Requested Data Scopes: ${selectedScopeLabels.length ? selectedScopeLabels.join(', ') : 'Account & Personal Data'}`,
      `Additional Details: ${req.reason.trim() || 'None provided'}`,
    ].join('\n');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = formRef.current;
    if (!form) return;

    const controls = Array.from(form.querySelectorAll('input[name], textarea[name]'));
    let firstInvalid = null;

    controls.forEach((control) => {
      fieldInteractionRef.current.set(control, { hasEdited: true, hasBlurred: true });
      if (!control.validity.valid) {
        if (!firstInvalid) firstInvalid = control;
        syncControlValidity(control, false);
      } else {
        syncControlValidity(control, false);
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      announcePolite(`Form has errors. ${getErrorMessage(firstInvalid)}`);
      return;
    }

    const referenceId = `C2C-DEL-${Date.now().toString(36).toUpperCase()}`;
    const payload = {
      ...formData,
      referenceId,
      submittedAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    };

    setSubmittedRequest(payload);
    setCopied(false);
    announcePolite(`Data deletion request prepared. Reference ID ${referenceId}.`);
  };

  const handleCopySummary = async () => {
    if (!submittedRequest) return;
    try {
      await navigator.clipboard.writeText(buildRequestSummaryText(submittedRequest));
      setCopied(true);
      announcePolite('Request details copied to clipboard.');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      announcePolite('Unable to copy automatically. Please use the email button.');
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setFieldErrors({});
    setSubmittedRequest(null);
    setCopied(false);
    fieldInteractionRef.current = new WeakMap();
  };

  const mailtoHref = submittedRequest
    ? `mailto:privacy@care2connect.in?cc=support@care2connect.in&subject=${encodeURIComponent(
        `Data Deletion Request [${submittedRequest.referenceId}]`
      )}&body=${encodeURIComponent(buildRequestSummaryText(submittedRequest))}`
    : '';

  return (
    <main
      id="main-content"
      aria-labelledby={headingId}
      className="min-h-screen bg-[#f4f8ff] pt-[100px] pb-16 px-4 sm:px-6 lg:px-8 text-slate-800"
    >
      {/* Centralized polite live region */}
      <div aria-live="polite" className="ddr-visually-hidden">
        {liveAnnouncement}
      </div>

      <div className="max-w-4xl mx-auto space-y-8">
        {/* Hero Header Card */}
        <section className="bg-gradient-to-br from-[#002570] to-[#0052b4] text-white rounded-3xl p-6 sm:p-10 shadow-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold uppercase tracking-wider mb-4">
            <ShieldAlert size={15} aria-hidden="true" />
            <span>Privacy &amp; Data Rights</span>
          </div>
          <h1 id={headingId} className="text-2xl sm:text-4xl font-bold tracking-tight mb-3">
            Data Deletion Request
          </h1>
          <p className="text-sm sm:text-base text-blue-100 leading-relaxed max-w-2xl">
            At Care2Connect (operated by Duniyape Technologies Private Limited), you have the right to
            request permanent deletion of your personal data and account records across our Website,
            mobile application, and WhatsApp Chatbot services.
          </p>
        </section>

        {/* Key Info Cards */}
        <section aria-label="Deletion process overview" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#002570] flex items-center justify-center mb-3">
              <Trash2 size={20} aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-[#002570] mb-1.5">What Gets Deleted</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your profile details, contact information, saved addresses, uploaded files, and
              WhatsApp chatbot interaction records, unless retention is required by law.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#002570] flex items-center justify-center mb-3">
              <Clock size={20} aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-[#002570] mb-1.5">Processing Timeline</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Identity verification begins within 48 hours. Verified requests are processed and
              completed within 7 to 15 business days.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#002570] flex items-center justify-center mb-3">
              <FileText size={20} aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-[#002570] mb-1.5">Legal Exceptions</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Certain statutory billing, tax, or clinical records may be retained strictly as
              mandated under applicable Indian healthcare and IT regulations.
            </p>
          </div>
        </section>

        {/* Main Request Form or Confirmation Card */}
        <section
          aria-labelledby={formHeadingId}
          className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-md"
        >
          {submittedRequest ? (
            <div role="status" className="space-y-6">
              <div className="flex items-start gap-4 p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <CheckCircle2 className="text-emerald-700 shrink-0 mt-0.5" size={28} aria-hidden="true" />
                <div>
                  <h2 id={formHeadingId} className="text-xl font-bold text-emerald-950 mb-1">
                    Deletion Request Prepared
                  </h2>
                  <p className="text-sm text-emerald-900 leading-relaxed">
                    Your request details are ready with Reference ID{' '}
                    <strong className="font-mono">{submittedRequest.referenceId}</strong>. To
                    complete verification and dispatch your request to our Privacy Team, send the
                    pre-filled email below or copy the details to email{' '}
                    <span className="font-semibold">privacy@care2connect.in</span>.
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-sm space-y-2">
                <p>
                  <strong className="text-slate-900">Reference ID:</strong>{' '}
                  <span className="font-mono text-[#002570]">{submittedRequest.referenceId}</span>
                </p>
                <p>
                  <strong className="text-slate-900">Name:</strong> {submittedRequest.fullName}
                </p>
                <p>
                  <strong className="text-slate-900">Email:</strong> {submittedRequest.email}
                </p>
                <p>
                  <strong className="text-slate-900">Phone:</strong> {submittedRequest.phone}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={mailtoHref}
                  className="ddr-focus-ring inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-[#002570] hover:bg-[#00369e] text-white font-semibold text-sm transition-colors"
                >
                  <Mail size={18} aria-hidden="true" />
                  <span>Send via Email App</span>
                  <ExternalLink size={15} aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="ddr-focus-ring inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm cursor-pointer transition-colors"
                >
                  {copied ? (
                    <>
                      <Check size={18} className="text-emerald-700" aria-hidden="true" />
                      <span>Copied Details</span>
                    </>
                  ) : (
                    <>
                      <Copy size={18} aria-hidden="true" />
                      <span>Copy Request Details</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="ddr-focus-ring inline-flex items-center justify-center px-5 py-3 min-h-[48px] rounded-xl text-[#002570] hover:bg-blue-50 font-semibold text-sm cursor-pointer transition-colors"
                >
                  Submit Another Request
                </button>
              </div>
            </div>
          ) : (
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              aria-labelledby={formHeadingId}
              className="space-y-6"
            >
              <div>
                <h2 id={formHeadingId} className="text-xl sm:text-2xl font-bold text-[#002570]">
                  Submit a Data Deletion Request
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Fields marked with <span aria-hidden="true" className="text-red-700 font-bold">*</span>{' '}
                  <span className="sr-only">an asterisk</span> are required so we can locate and
                  verify your account.
                </p>
              </div>

              {/* Full Name */}
              <div className="flex flex-col">
                <label htmlFor="ddr-full-name" className="text-sm font-semibold text-slate-800 mb-1">
                  Full Name <span aria-hidden="true" className="text-red-700">*</span>
                </label>
                <span id="ddr-name-hint" className="text-xs text-slate-600 mb-1.5">
                  Enter the name associated with your Care2Connect profile.
                </span>
                <input
                  id="ddr-full-name"
                  name="fullName"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  enterKeyHint="next"
                  value={formData.fullName}
                  onChange={handleFieldChange('fullName')}
                  onBlur={handleFieldBlur}
                  aria-invalid={fieldErrors.fullName ? 'true' : 'false'}
                  aria-describedby={
                    fieldErrors.fullName ? 'ddr-name-hint ddr-name-error' : 'ddr-name-hint'
                  }
                  className="ddr-field-input w-full rounded-xl px-4 py-2.5 bg-white text-slate-900"
                />
                <div id="ddr-name-error" className="ddr-error-msg">
                  <span role="img" aria-label="Error">⚠️</span>
                  <span>{fieldErrors.fullName || 'Please enter your full name.'}</span>
                </div>
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex flex-col">
                  <label htmlFor="ddr-email" className="text-sm font-semibold text-slate-800 mb-1">
                    Registered Email Address <span aria-hidden="true" className="text-red-700">*</span>
                  </label>
                  <span id="ddr-email-hint" className="text-xs text-slate-600 mb-1.5">
                    Format: you@example.com
                  </span>
                  <input
                    id="ddr-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="next"
                    value={formData.email}
                    onChange={handleFieldChange('email')}
                    onBlur={handleFieldBlur}
                    aria-invalid={fieldErrors.email ? 'true' : 'false'}
                    aria-describedby={
                      fieldErrors.email ? 'ddr-email-hint ddr-email-error' : 'ddr-email-hint'
                    }
                    className="ddr-field-input w-full rounded-xl px-4 py-2.5 bg-white text-slate-900"
                  />
                  <div id="ddr-email-error" className="ddr-error-msg">
                    <span role="img" aria-label="Error">⚠️</span>
                    <span>
                      {fieldErrors.email || 'Enter an email address in the format you@example.com.'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <label htmlFor="ddr-phone" className="text-sm font-semibold text-slate-800 mb-1">
                    Registered Mobile Number <span aria-hidden="true" className="text-red-700">*</span>
                  </label>
                  <span id="ddr-phone-hint" className="text-xs text-slate-600 mb-1.5">
                    Include country code if outside India (e.g., +91 98765 43210).
                  </span>
                  <input
                    id="ddr-phone"
                    name="phone"
                    type="tel"
                    required
                    inputMode="tel"
                    autoComplete="tel"
                    pattern="^\+?[0-9\s\-]{10,15}$"
                    enterKeyHint="next"
                    value={formData.phone}
                    onChange={handleFieldChange('phone')}
                    onBlur={handleFieldBlur}
                    aria-invalid={fieldErrors.phone ? 'true' : 'false'}
                    aria-describedby={
                      fieldErrors.phone ? 'ddr-phone-hint ddr-phone-error' : 'ddr-phone-hint'
                    }
                    className="ddr-field-input w-full rounded-xl px-4 py-2.5 bg-white text-slate-900"
                  />
                  <div id="ddr-phone-error" className="ddr-error-msg">
                    <span role="img" aria-label="Error">⚠️</span>
                    <span>
                      {fieldErrors.phone || 'Enter a valid 10 to 15 digit phone number.'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Account Type (Radios for 3 mutually exclusive options) */}
              <fieldset className="space-y-2.5">
                <legend className="text-sm font-semibold text-slate-800 mb-1">
                  Account Type
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {ACCOUNT_TYPES.map((type) => (
                    <div
                      key={type.value}
                      className="flex items-center gap-3 px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-slate-50/70 hover:bg-blue-50/50"
                    >
                      <input
                        id={`ddr-type-${type.value}`}
                        type="radio"
                        name="accountType"
                        value={type.value}
                        checked={formData.accountType === type.value}
                        onChange={handleFieldChange('accountType')}
                        className="ddr-control-input"
                      />
                      <label
                        htmlFor={`ddr-type-${type.value}`}
                        className="text-sm font-medium text-slate-800 cursor-pointer flex-1"
                      >
                        {type.label}
                      </label>
                    </div>
                  ))}
                </div>
              </fieldset>

              {/* Data Scope (Checkboxes) */}
              <fieldset className="space-y-2.5">
                <legend className="text-sm font-semibold text-slate-800 mb-1">
                  Data Categories to Delete
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DATA_SCOPES.map((scope) => (
                    <div
                      key={scope.id}
                      className="flex items-center gap-3 px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-slate-50/70 hover:bg-blue-50/50"
                    >
                      <input
                        id={`ddr-scope-${scope.id}`}
                        type="checkbox"
                        checked={formData.scopes.includes(scope.id)}
                        onChange={() => handleScopeToggle(scope.id)}
                        className="ddr-control-input"
                      />
                      <label
                        htmlFor={`ddr-scope-${scope.id}`}
                        className="text-sm font-medium text-slate-800 cursor-pointer flex-1"
                      >
                        {scope.label}
                      </label>
                    </div>
                  ))}
                </div>
              </fieldset>

              {/* Additional Details */}
              <div className="flex flex-col">
                <label htmlFor="ddr-reason" className="text-sm font-semibold text-slate-800 mb-1">
                  Additional Details or Reason (Optional)
                </label>
                <span id="ddr-reason-hint" className="text-xs text-slate-600 mb-1.5">
                  Share any specific records or appointment IDs you want us to prioritize.
                </span>
                <textarea
                  id="ddr-reason"
                  name="reason"
                  maxLength={1000}
                  value={formData.reason}
                  onChange={handleFieldChange('reason')}
                  aria-describedby="ddr-reason-hint"
                  className="ddr-field-textarea w-full rounded-xl px-4 py-3 bg-white text-slate-900"
                />
              </div>

              {/* Permanent Confirmation Checkbox */}
              <div>
                <div className="ddr-checkbox-row flex items-start gap-3 p-4 rounded-xl bg-amber-50/70 border border-amber-200">
                  <input
                    id="ddr-confirm"
                    name="confirmed"
                    type="checkbox"
                    required
                    checked={formData.confirmed}
                    onChange={handleFieldChange('confirmed')}
                    onBlur={handleFieldBlur}
                    aria-invalid={fieldErrors.confirmed ? 'true' : 'false'}
                    aria-describedby={fieldErrors.confirmed ? 'ddr-confirm-error' : undefined}
                    className="ddr-control-input mt-0.5"
                  />
                  <label htmlFor="ddr-confirm" className="text-sm text-slate-800 leading-relaxed cursor-pointer">
                    I confirm that I am the account owner (or authorized representative) and understand
                    that permanent data deletion cannot be undone once processed.{' '}
                    <span aria-hidden="true" className="text-red-700 font-bold">*</span>
                  </label>
                </div>
                <div id="ddr-confirm-error" className="ddr-error-msg">
                  <span role="img" aria-label="Error">⚠️</span>
                  <span>
                    {fieldErrors.confirmed || 'Please confirm that you understand data deletion is permanent.'}
                  </span>
                </div>
              </div>

              {/* Submit Row */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                <button
                  type="submit"
                  className="ddr-focus-ring inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] rounded-xl bg-[#002570] hover:bg-[#007eff] text-white font-semibold text-base shadow-md cursor-pointer transition-colors"
                >
                  <Trash2 size={18} aria-hidden="true" />
                  <span>Submit Deletion Request</span>
                </button>

                <p className="text-xs text-slate-600">
                  Review our{' '}
                  <Link to="/privacy_policy" className="text-[#002570] font-semibold underline hover:text-[#007eff]">
                    Privacy Policy
                  </Link>{' '}
                  for full retention details.
                </p>
              </div>
            </form>
          )}
        </section>

        {/* Direct Privacy Contact Box */}
        <section
          aria-label="Direct privacy contact"
          className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h2 className="text-base font-bold text-[#002570]">Prefer Email or Phone?</h2>
            <p className="text-sm text-slate-600 mt-1">
              You can also reach our Grievance &amp; Privacy Officer directly for deletion or
              correction inquiries.
            </p>
          </div>
          <div className="flex flex-col sm:items-end gap-1.5 text-sm">
            <a
              href="mailto:privacy@care2connect.in"
              className="ddr-focus-ring inline-flex items-center gap-2 font-semibold text-[#002570] hover:text-[#007eff]"
            >
              <Mail size={16} aria-hidden="true" />
              <span>privacy@care2connect.in</span>
            </a>
            <a
              href="tel:+916265578975"
              className="ddr-focus-ring inline-flex items-center gap-2 font-semibold text-slate-700 hover:text-[#007eff]"
            >
              <Phone size={16} aria-hidden="true" />
              <span>+91 62655 78975</span>
            </a>
          </div>
        </section>
      </div>
    </main>
  );
};

export default DataDeletionRequest;
