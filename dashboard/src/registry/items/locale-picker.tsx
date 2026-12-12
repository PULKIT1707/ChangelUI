import { LocalePicker, type LocalePickerProps } from "changelui";
import * as React from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type DemoProps = { displayLocale: string; currency: string; preview: boolean };
const defaults: DemoProps = { displayLocale: "en", currency: "EUR", preview: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "displayLocale", label: "Display locale", options: ["en", "fr", "es", "ja"] },
  { type: "select", prop: "currency", label: "Currency", options: ["USD", "EUR", "JPY", "INR", "GBP"] },
  { type: "boolean", prop: "preview", label: "Format preview" },
];

const all = [
  "en-US",
  "en-GB",
  "de-DE",
  "fr-FR",
  "es-ES",
  "es-MX",
  "pt-BR",
  "it-IT",
  "nl-NL",
  "sv-SE",
  "pl-PL",
  "tr-TR",
  "ru-RU",
  "ar-EG",
  "he-IL",
  "hi-IN",
  "ja-JP",
  "ko-KR",
  "zh-CN",
  "zh-TW",
];

function Preview({ props }: { props: DemoProps }) {
  const [value, setValue] = React.useState("de-DE");
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <LocalePicker
        locales={all}
        value={value}
        onValueChange={setValue}
        displayLocale={props.displayLocale}
        currency={props.currency}
        preview={props.preview}
      />
      <p className="m-0 text-xs text-pui-muted-foreground">
        Selected: <code className="font-mono">{value}</code>. Try typing “japan”, “日本” or “pt”.
      </p>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-56">
      <LocalePicker locales={["fr-FR", "ja-JP", "ar-EG"]} defaultValue="ja-JP" preview={false} />
    </div>
  );
}

/** Settings row: a compact list without the preview, in a narrow card. */
function SettingsDemo() {
  const [value, setValue] = React.useState("en-GB");
  return (
    <div className="flex w-full flex-col gap-3 rounded-pui-lg border border-pui-border p-4">
      <div>
        <p className="m-0 text-sm font-semibold text-pui-foreground">Language</p>
        <p className="m-0 text-xs text-pui-muted-foreground">Used for emails, invoices and the app.</p>
      </div>
      <LocalePicker
        label="App language"
        locales={["en-US", "en-GB", "fr-CA", "fr-FR", "de-CH"]}
        value={value}
        onValueChange={setValue}
        preview={false}
        className="shadow-none"
      />
    </div>
  );
}

/** Checkout region: the money preview shows what customers will be charged in. */
function CheckoutDemo() {
  return (
    <LocalePicker
      label="Store region"
      searchPlaceholder="Search regions"
      locales={["en-IN", "hi-IN", "ta-IN", "bn-IN"]}
      defaultValue="hi-IN"
      currency="INR"
    />
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: (props) =>
    `<LocalePicker\n  locales={["en-US", "de-DE", "ja-JP", "ar-EG"]}\n  value={locale}\n  onValueChange={setLocale}${props.displayLocale !== "en" ? `\n  displayLocale="${props.displayLocale}"` : ""}${props.currency !== "USD" ? `\n  currency="${props.currency}"` : ""}${props.preview ? "" : "\n  preview={false}"}\n/>`,
  propsTable: propDocs<LocalePickerProps>()([
    { name: "locales", type: "string[]", required: true, description: "BCP 47 tags to offer." },
    { name: "value", type: "string", description: "Selected tag (controlled)." },
    { name: "defaultValue", type: "string", description: "Initial tag when uncontrolled; default the first locale." },
    { name: "onValueChange", type: "(locale: string) => void", description: "Called when a locale is chosen." },
    { name: "displayLocale", type: "string", default: '"en"', description: "Language of the secondary names." },
    { name: "preview", type: "boolean", default: "true", description: "Live date, number and money preview of the selection." },
    { name: "currency", type: "string", default: '"USD"', description: "Currency for the money preview." },
    { name: "sampleDate", type: "Date | string | number", description: "Instant shown in the date preview; fixed so SSR matches." },
    { name: "label", type: "string", default: '"Language and region"', description: "Accessible name of the list." },
    { name: "searchPlaceholder", type: "string", default: '"Search languages"', description: "Filter field placeholder." },
    { name: "emptyText", type: "string", description: "Shown when the filter matches nothing." },
  ]),
  keyboard: [
    { keys: "ArrowDown / ArrowUp", action: "Move the active option" },
    { keys: "PageDown / PageUp", action: "Move by five" },
    { keys: "Enter", action: "Choose the active option" },
    { keys: "Escape", action: "Clear the filter" },
  ],
  a11y: [
    "The filter is a combobox that points at the active option with aria-activedescendant, so focus never leaves the field.",
    "Native names carry lang and dir, so screen readers pronounce them correctly and Arabic or Hebrew read right to left.",
    "The preview is a polite live region and announces the new formats after a choice.",
  ],
  reducedMotion: "The check mark and preview swap without scaling or sliding.",
  examples: [
    { title: "Settings row", description: "Without the preview inside a settings card.", Demo: SettingsDemo },
    { title: "Store region", description: "Money preview in rupees for a checkout region.", Demo: CheckoutDemo },
  ],
};

export default item;
