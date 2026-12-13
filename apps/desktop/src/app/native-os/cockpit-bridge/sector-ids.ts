import inventory from "./preview-inventory.json";

/** Single source of sector identities for native navigation and Cockpit content. */
export const cockpitIds = new Set(inventory.items.map(item => item.id));
