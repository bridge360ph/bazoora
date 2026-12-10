import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "@/stores/auth-store";
import {
  getApiErrorMessage,
  getMySettings,
  updateMyProfile,
} from "@/features/settings/api";
import { useSavedAddress } from "@/features/settings/useSavedAddress";
import { useDriverIdentity } from "../shared/useDriverIdentity";

const inputClass =
  "w-full bg-white border rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 disabled:opacity-60";
const labelClass = "block text-xs font-bold opacity-60 mb-1.5";

// Same formats the main Settings page accepts.
const PH_MOBILE_PATTERN = /^09\d{9}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = "firstName" | "lastName" | "email" | "phone";
type FieldErrors = Partial<Record<Field, string>>;

/**
 * Profile form for driver Settings: name, email and phone, saved with the
 * same PATCH /settings/profile call as the main Settings page. Saving there
 * also replaces the address, so the saved address (which needs a map pin)
 * is shown read-only here and sent back unchanged.
 */
export function DriverProfileForm({ isMobile }: { isMobile: boolean }) {
  const queryClient = useQueryClient();
  const driver = useDriverIdentity();
  const {
    savedAddress,
    isLoading: isAddressLoading,
    isError: isAddressError,
  } = useSavedAddress();

  const settingsQuery = useQuery({
    queryKey: ["my-settings"],
    queryFn: getMySettings,
    staleTime: 60_000,
  });
  const profile = settingsQuery.data?.profile;

  const [firstName, setFirstName] = useState(driver.firstName);
  const [lastName, setLastName] = useState(driver.lastName);
  const [email, setEmail] = useState(driver.email);
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Fill the form from the server once the saved profile arrives. The
  // signed-in user is read here (not subscribed) so typing never resets it.
  useEffect(() => {
    if (!settingsQuery.data) return;
    const { user, profile: saved } = settingsQuery.data;
    const signedIn = useAuthStore.getState().user;
    setFirstName(saved.firstName ?? signedIn?.firstName ?? "");
    setLastName(saved.lastName ?? signedIn?.lastName ?? "");
    setEmail(user.email);
    setPhone(saved.phoneNumber ?? "");
  }, [settingsQuery.data]);

  function validate(): FieldErrors {
    const trimmedEmail = email.trim();
    return {
      firstName: firstName.trim() ? undefined : "First name is required.",
      lastName: lastName.trim() ? undefined : "Last name is required.",
      email: !trimmedEmail
        ? "Email is required."
        : EMAIL_PATTERN.test(trimmedEmail)
          ? undefined
          : "Enter a valid email address.",
      phone:
        !phone || PH_MOBILE_PATTERN.test(phone)
          ? undefined
          : "Use an 11-digit mobile number starting with 09.",
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Never save over data that was not loaded, or the blank fields
    // would wipe the driver's saved phone number and address.
    if (!settingsQuery.isSuccess) return;

    setSuccess("");
    setFormError("");

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setIsSaving(true);

    try {
      const saved = await updateMyProfile({
        firstName: firstName.trim().replace(/\s+/g, " "),
        lastName: lastName.trim().replace(/\s+/g, " "),
        email: email.trim().toLowerCase(),
        phoneNumber: phone,
        // Sent back exactly as saved so this form never changes the address.
        streetAddress: profile?.streetAddress ?? "",
        region: profile?.region ?? "",
        barangay: profile?.barangay ?? "",
        cityMunicipality: profile?.cityMunicipality ?? "",
        province: profile?.province ?? "",
        postalCode: profile?.postalCode ?? "",
        latitude: profile?.latitude ?? null,
        longitude: profile?.longitude ?? null,
      });

      queryClient.setQueryData(["my-settings"], saved);

      // Update the signed-in user so the header and sidebar show the new
      // name straight away.
      const { user, accessToken, rememberMeLoggedIn, setSession } =
        useAuthStore.getState();
      if (user && accessToken) {
        setSession(
          {
            ...user,
            firstName: saved.profile.firstName ?? user.firstName,
            lastName: saved.profile.lastName ?? user.lastName,
            email: saved.user.email,
          },
          accessToken,
          rememberMeLoggedIn,
        );
      }

      setSuccess("Profile information saved.");
    } catch (error) {
      const message = getApiErrorMessage(error, "Unable to save your profile information.");
      if (message === "That email address is already in use.") {
        setErrors({ email: message });
      } else {
        setFormError(message);
      }
    } finally {
      setIsSaving(false);
    }
  }

  function renderField(
    field: Field,
    label: string,
    value: string,
    onChange: (value: string) => void,
    inputProps: { type?: string; inputMode?: "numeric"; autoComplete: string; placeholder?: string; maxLength: number },
  ) {
    const error = errors[field];
    const errorId = `driver-profile-${field}-error`;

    return (
      <div>
        <label htmlFor={`driver-profile-${field}`} className={labelClass}>
          {label}
        </label>
        <input
          id={`driver-profile-${field}`}
          {...inputProps}
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            setSuccess("");
            if (error) setErrors((current) => ({ ...current, [field]: undefined }));
          }}
          disabled={isSaving || !settingsQuery.isSuccess}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`${inputClass} ${
            error
              ? "border-red-500 focus:ring-red-500/15"
              : "border-gray-200 focus:ring-[#0f2a1f]/15"
          }`}
        />
        {error && (
          <p id={errorId} className="mt-1 text-xs text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className={isMobile ? "flex flex-col gap-3" : "grid grid-cols-2 gap-3"}>
        {renderField("firstName", "First Name", firstName, setFirstName, { autoComplete: "given-name", maxLength: 100 })}
        {renderField("lastName", "Last Name", lastName, setLastName, { autoComplete: "family-name", maxLength: 100 })}
      </div>

      {renderField("email", "Email", email, setEmail, { type: "email", autoComplete: "email", maxLength: 254 })}

      {renderField(
        "phone",
        "Phone Number",
        phone,
        (value) => setPhone(value.replace(/\D/g, "").slice(0, 11)),
        { type: "tel", inputMode: "numeric", autoComplete: "tel", placeholder: "09XXXXXXXXX", maxLength: 11 },
      )}

      <div>
        <div className={labelClass}>Address</div>
        <p className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-slate-700">
          {isAddressError
            ? "Couldn't load your address."
            : isAddressLoading
              ? "Loading…"
              : (savedAddress?.label ?? "No address saved yet.")}
        </p>
      </div>

      {settingsQuery.isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
        >
          Couldn't load your profile. Check your connection and try again.
          <button
            type="button"
            onClick={() => settingsQuery.refetch()}
            disabled={settingsQuery.isFetching}
            className="font-bold underline cursor-pointer disabled:cursor-wait disabled:opacity-60"
          >
            {settingsQuery.isFetching ? "Retrying…" : "Retry"}
          </button>
        </div>
      )}
      {formError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          {formError}
        </p>
      )}
      {success && (
        <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={isSaving || !settingsQuery.isSuccess}
        aria-busy={isSaving || undefined}
        className="w-fit bg-[#0f2a1f] text-white border-none px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer disabled:cursor-wait disabled:opacity-60"
      >
        {isSaving ? "Saving…" : "Save Changes"}
      </button>
    </form>
  );
}
