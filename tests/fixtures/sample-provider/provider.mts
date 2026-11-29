/**
 * The sample provider the packaging check compiles: a consumer of the published contract under
 * flags this repository does not use. It writes both channel literals as a provider does, declares
 * a boolean and a number field, declares its variables once at the registration level, registers one
 * instrument with one variable and no default label, and a second that uses every other member the
 * contract offers, and reports `false`.
 *
 * Every name a default format writes carries the extension's own namespace, because a format may
 * name its own variables and Jefferson's and no other extension's (design D5). The extension's name
 * is `sample_provider`: `sample-provider` is no namespace a format can spell (T14, M31).
 */
import type {
  FieldType,
  Registration,
  RegistrationChannel,
  UpdateChannel,
  Report,
} from "pi-jefferson/instruments";

const REGISTRATION_CHANNEL: RegistrationChannel = "jefferson:registration";
const UPDATE_CHANNEL: UpdateChannel = "jefferson:update";

export const channels: Readonly<Record<string, string>> = {
  registration: REGISTRATION_CHANNEL,
  update: UPDATE_CHANNEL,
};

const fields: Readonly<Record<string, FieldType>> = { saved: "number", working: "boolean" };

export const registration: Registration<"sample_provider"> = {
  extension: "sample_provider",
  fields,
  variables: {
    saved: {
      text: (readings) => {
        // Bracket access, so the sample compiles under `noPropertyAccessFromIndexSignature` too: a
        // readings view is an index signature, and authors copy this file.
        const value = readings["saved"];
        return typeof value === "number" ? `$${value.toFixed(2)}` : undefined;
      },
      forms: {
        cents: (readings) => {
          const value = readings["saved"];
          return typeof value === "number" ? `${Math.round(value * 100)}¢` : undefined;
        },
      },
      number: (readings) => {
        const value = readings["saved"];
        return typeof value === "number" ? value : null;
      },
    },
    state: {
      composed: {
        select: (readings) => {
          const working = readings["working"];
          return working === true ? "busy" : working === false ? "idle" : undefined;
        },
        values: {
          saved: (readings) => {
            const value = readings["saved"];
            return typeof value === "number" ? `$${value.toFixed(2)}` : undefined;
          },
        },
        formats: { busy: "Saving $saved", idle: "Idle" },
      },
      foreground: (value) => value === "busy" ? "accent" : undefined,
    },
  },
  instruments: [
    { name: "savings", defaultFormat: "Savings: $sample_provider.saved" },
    {
      name: "progress",
      fills: true,
      options: ["formats", "thresholds", "fill"],
      defaultFormat: "$sample_provider.state $bar(sample_provider.saved)",
    },
  ],
};

export const report: Report = { extension: "sample_provider", field: "working", value: false };
