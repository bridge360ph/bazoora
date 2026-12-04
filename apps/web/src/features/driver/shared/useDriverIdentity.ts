import { useAuthStore } from "@/stores/auth-store";

/**
 * The signed-in driver's name and initials for the header avatar, the
 * sidebar and Settings, so every driver sees their own details.
 */
export function useDriverIdentity() {
  const user = useAuthStore((s) => s.user);

  const firstName = user?.firstName?.trim() ?? "";
  const lastName = user?.lastName?.trim() ?? "";
  const fullName = `${firstName} ${lastName}`.trim();
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  return {
    firstName,
    lastName,
    email: user?.email ?? "",
    fullName: fullName || "Driver",
    initials: initials || "D",
  };
}
