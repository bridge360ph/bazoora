import { useState, type FormEvent, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import {
  createResidentHaulingRequest,
  uploadHaulingRequestPhoto,
} from "@/features/hauling-requests/api";
import { toHaulingRequestError } from "@/features/hauling-requests/haulingRequestError";
import { useAuthStore } from "@/stores/auth-store";
import { useSavedAddress } from "@/features/settings/useSavedAddress";

import { MAX_NOTE_LENGTH, WASTE_TYPES, WASTE_TYPE_LABELS } from "./constants";
import type { WasteType } from "./types";
import { FieldLabel } from "./FormUi";
import { getMaximumDateTime, getMinimumDateTime } from "./utils";
import PhotoAttachmentField from "./PhotoAttachmentField";
import PickupAddressList from "./PickupAddressList";
import PickupMap from "./PickupMap";
import { usePhotoAttachment } from "./usePhotoAttachment";
import { usePickupAddresses } from "./usePickupAddresses";
import {
  combineAddresses,
  getFilledAddresses,
  validateRequest,
} from "./validateRequest";

const inputClassName =
  "h-9 w-full rounded-md border border-surface-border bg-white px-3 text-xs text-gray-700 outline-none focus:border-brand-secondary";

export type SubmitResult = {
  /** False when a photo was chosen but could not be uploaded. */
  photoAttached: boolean;
};

export default function NewRequestForm({
  onSubmitted,
}: {
  onSubmitted: (result: SubmitResult) => void;
}): ReactNode {
  const userRole = useAuthStore((s) => s.user?.role);
  const [wasteType, setWasteType] = useState<WasteType | "">("");
  const [pickupDate, setPickupDate] = useState("");
  const [note, setNote] = useState("");
  // False lets the collection team plan the best order of the stops.
  const [keepStopOrder, setKeepStopOrder] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const pickups = usePickupAddresses({ onError: setError });
  const { savedAddress, isLoading: isSavedAddressLoading } = useSavedAddress();
  const photo = usePhotoAttachment({ onError: setError });

  function resetForm() {
    setWasteType("");
    setPickupDate("");
    setNote("");
    setKeepStopOrder(false);
    pickups.reset();
    photo.clear();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError(null);
    setSuccess(false);

    const validationError = validateRequest({
      wasteType,
      addresses: pickups.addresses,
      pickupDate,
    });

    if (validationError || !wasteType) {
      setError(validationError);
      return;
    }

    try {
      setIsSubmitting(true);

      // A failed photo upload must never discard an otherwise valid request,
      // so upload separately and submit without the photo if it fails.
      let imageUrl: string | undefined;
      let photoAttached = true;

      if (photo.file) {
        try {
          imageUrl = await uploadHaulingRequestPhoto(photo.file);
        } catch (uploadError) {
          console.error("Failed to upload hauling request photo:", uploadError);
          photoAttached = false;
        }
      }

      const trimmedNote = note.trim();
      const filledAddresses = getFilledAddresses(pickups.addresses);

      await createResidentHaulingRequest({
        requestAddress: combineAddresses(filledAddresses),
        pickupLocations: filledAddresses.map((item) => ({
          address: item.address.trim(),
          lat: item.position?.[0] ?? null,
          lng: item.position?.[1] ?? null,
        })),
        // Order only matters when there is more than one stop.
        keepStopOrder: filledAddresses.length > 1 && keepStopOrder,
        // The API also derives this from the account; sent for the shared type.
        senderType: userRole === "business" ? "BUSINESS" : "RESIDENT",
        wasteType,
        pickupDate: new Date(pickupDate).toISOString(),
        ...(imageUrl && { imageUrl }),
        ...(trimmedNote && { note: trimmedNote }),
      });

      setSuccess(true);
      resetForm();
      onSubmitted({ photoAttached });
    } catch (submitError) {
      console.error("Failed to submit hauling request:", submitError);
      // Show the server's reason (e.g. a rejected pickup date) when it sent one.
      setError(
        toHaulingRequestError(
          submitError,
          "Failed to submit your request. Please try again.",
        ).message,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full px-6 pb-6 pt-5">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Left column: request details */}
        <div className="min-w-0">
          <div>
            <FieldLabel>Request ID</FieldLabel>
            <div className="mt-1.5 flex h-9 items-center rounded-md border border-surface-border bg-[#f8fbf9] px-3 text-xs text-surface-muted">
              Generated automatically after submission
            </div>
          </div>

          <PhotoAttachmentField
            inputRef={photo.inputRef}
            file={photo.file}
            previewUrl={photo.previewUrl}
            onSelectFile={photo.selectFile}
            onRemove={photo.clear}
            onOpenPicker={photo.openPicker}
          />

          <div className="mt-4">
            <FieldLabel htmlFor="waste-type">Waste Type</FieldLabel>
            <div className="relative mt-1.5">
              <select
                id="waste-type"
                value={wasteType}
                onChange={(event) =>
                  setWasteType(event.target.value as WasteType | "")
                }
                className={`${inputClassName} appearance-none pr-9`}
              >
                <option value="">Select type...</option>
                {WASTE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {WASTE_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-muted" />
            </div>
          </div>

          <div className="mt-4">
            <FieldLabel htmlFor="pickup-date">Preferred Pickup Date</FieldLabel>
            <input
              id="pickup-date"
              type="datetime-local"
              value={pickupDate}
              onChange={(event) => setPickupDate(event.target.value)}
              min={getMinimumDateTime()}
              max={getMaximumDateTime()}
              className={`mt-1.5 ${inputClassName}`}
            />
          </div>

          <div className="mt-4">
            <FieldLabel htmlFor="request-details">Request Details (optional)</FieldLabel>
            <textarea
              id="request-details"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={MAX_NOTE_LENGTH}
              placeholder="Describe your request..."
              className="mt-1.5 h-25 w-full resize-none rounded-md border border-surface-border bg-white px-3 py-2 text-xs text-gray-700 outline-none placeholder:text-[#6d8b7b] focus:border-brand-secondary"
            />
            <p className="mt-1 text-right text-[8px] text-gray-400">
              {note.length}/{MAX_NOTE_LENGTH}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-md bg-red-50 px-3 py-2 text-[10px] text-red-700"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mt-4 rounded-md bg-green-50 px-3 py-2 text-[10px] text-green-700"
            >
              Request submitted successfully.
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-md bg-[#222] text-[10px] font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "SUBMITTING..." : "SUBMIT REQUEST"}
            {!isSubmitting && <span>→</span>}
          </button>
        </div>

        {/* Right column: pickup locations */}
        <div className="min-w-0">
          <PickupAddressList
            addresses={pickups.addresses}
            activeIndex={pickups.activeIndex}
            isResolving={pickups.isResolving}
            onSelect={pickups.setActiveIndex}
            canAdd={pickups.canAddAddress}
            onChange={pickups.changeAddress}
            onResolve={(index) => void pickups.resolveAddress(index)}
            onAdd={pickups.addAddress}
            onRemove={pickups.removeAddress}
            keepStopOrder={keepStopOrder}
            onKeepStopOrderChange={setKeepStopOrder}
            savedAddress={savedAddress?.label ?? null}
            isSavedAddressLoading={isSavedAddressLoading}
            onUseSavedAddress={() => {
              if (savedAddress) void pickups.applySavedAddress(savedAddress);
            }}
          />

          <PickupMap
            addresses={pickups.addresses}
            activeIndex={pickups.activeIndex}
            isResolving={pickups.isResolving}
            onMapClick={(position) => void pickups.selectMapPosition(position)}
          />
        </div>
      </div>
    </form>
  );
}
