import { useState } from "react";
import type { FormEvent } from "react";

import { useSignOut } from "@/features/auth/useSignOut";
import { changeMyPassword, getApiErrorMessage } from "@/features/settings/api";
import {
  PASSWORD_PATTERN,
  PASSWORD_RULE_MESSAGE,
} from "@/features/settings/passwordRules";

const inputClass =
  "w-full bg-white border rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:ring-2";
const labelClass = "text-xs font-bold opacity-60 mb-1.5";

type Field = "currentPassword" | "newPassword" | "confirmPassword";
type FieldErrors = Partial<Record<Field, string>>;

/**
 * Change-password form for driver Settings. Uses the same rule and endpoint
 * as the main Settings page. After a successful change the driver is signed
 * out so they log in again with the new password.
 */
export function DriverPasswordForm() {
  const signOut = useSignOut();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState("");

  function validate(): FieldErrors {
    return {
      currentPassword: currentPassword ? undefined : "Current password is required.",
      newPassword: !newPassword
        ? "New password is required."
        : !PASSWORD_PATTERN.test(newPassword)
          ? PASSWORD_RULE_MESSAGE
          : newPassword === currentPassword
            ? "New password must be different from the current password."
            : undefined,
      confirmPassword: !confirmPassword
        ? "Please confirm your new password."
        : confirmPassword !== newPassword
          ? "New passwords do not match."
          : undefined,
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccess("");

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setIsSaving(true);

    try {
      await changeMyPassword({ currentPassword, newPassword });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Password updated. Please log in again.");

      // Give the driver a moment to read the message, then sign out.
      window.setTimeout(() => {
        void signOut();
      }, 1500);
    } catch (error) {
      const message = getApiErrorMessage(error, "Unable to update your password.");
      setErrors(
        message === "Current password is incorrect."
          ? { currentPassword: message }
          : { newPassword: message },
      );
      setIsSaving(false);
    }
  }

  function renderField(
    field: Field,
    label: string,
    value: string,
    onChange: (value: string) => void,
    autoComplete: string,
  ) {
    const error = errors[field];
    const errorId = `driver-${field}-error`;

    return (
      <div>
        <label htmlFor={`driver-${field}`} className={`block ${labelClass}`}>
          {label}
        </label>
        <input
          id={`driver-${field}`}
          type="password"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            if (error) setErrors((current) => ({ ...current, [field]: undefined }));
          }}
          autoComplete={autoComplete}
          maxLength={128}
          disabled={isSaving}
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
      {renderField("currentPassword", "Current Password", currentPassword, setCurrentPassword, "current-password")}
      {renderField("newPassword", "New Password", newPassword, setNewPassword, "new-password")}
      {renderField("confirmPassword", "Confirm New Password", confirmPassword, setConfirmPassword, "new-password")}

      {success && (
        <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={isSaving}
        aria-busy={isSaving || undefined}
        className="w-fit bg-[#0f2a1f] text-white border-none px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer disabled:cursor-wait disabled:opacity-60"
      >
        {isSaving ? "Updating…" : "Update Password"}
      </button>
    </form>
  );
}
