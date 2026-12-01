import {
  MAX_ADDRESS_LENGTH,
  MAX_PICKUP_ADDRESSES,
  MIN_ADDRESS_LENGTH,
} from "./constants";
import type { PickupAddress, WasteType } from "./types";
import {
  DUPLICATE_PICKUP_MESSAGE,
  getMaximumDateTime,
  getMinimumDateTime,
  isDuplicatePickup,
  MAX_PICKUP_DAYS_AHEAD,
} from "./utils";

export function getFilledAddresses(addresses: PickupAddress[]): PickupAddress[] {
  return addresses.filter((item) => item.address.trim().length > 0);
}

/** Returns the first validation error, or null if the request is valid. */
export function validateRequest({
  wasteType,
  addresses,
  pickupDate,
}: {
  wasteType: WasteType | "";
  addresses: PickupAddress[];
  pickupDate: string;
}): string | null {
  if (!wasteType) {
    return "Please select a waste type.";
  }

  const filled = getFilledAddresses(addresses);

  if (filled.length === 0) {
    return "Please add at least one pickup address.";
  }

  if (filled.length > MAX_PICKUP_ADDRESSES) {
    return `You can add up to ${MAX_PICKUP_ADDRESSES} pickup addresses.`;
  }

  if (filled.some((item) => item.address.trim().length > MAX_ADDRESS_LENGTH)) {
    return `Each pickup address must be ${MAX_ADDRESS_LENGTH} characters or fewer.`;
  }

  if (
    filled.some((item) =>
      isDuplicatePickup(filled, item.id, item.address, item.position),
    )
  ) {
    return DUPLICATE_PICKUP_MESSAGE;
  }

  if (filled.some((item) => !item.position)) {
    return "Please locate every pickup address using the search or map.";
  }

  if (filled.some((item) => item.address.trim().length < MIN_ADDRESS_LENGTH)) {
    return `Each pickup address must be at least ${MIN_ADDRESS_LENGTH} characters.`;
  }

  if (!pickupDate) {
    return "Please select a pickup date.";
  }

  // The input's `min` and `max` are fixed when the form renders, so a form
  // left open can hold a time that has since passed. Re-check on submit using
  // the same helpers that render the bounds, so the two always agree.
  const pickupTime = new Date(pickupDate).getTime();

  if (Number.isNaN(pickupTime)) {
    return "Please select a valid pickup date.";
  }

  if (pickupTime < new Date(getMinimumDateTime()).getTime()) {
    return "Pickup date cannot be in the past. Please choose a later time.";
  }

  if (pickupTime > new Date(getMaximumDateTime()).getTime()) {
    return `Pickup date must be within the next ${MAX_PICKUP_DAYS_AHEAD} days.`;
  }

  return null;
}

/**
 * The backend still expects a single address string,
 * so multiple pickups are joined with line breaks.
 */
export function combineAddresses(addresses: PickupAddress[]): string {
  return addresses
    .map((item, index) => `Pickup ${index + 1}: ${item.address.trim()}`)
    .join("\n");
}
