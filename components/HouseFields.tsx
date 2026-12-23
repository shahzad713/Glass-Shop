import { houseFields, scopeOptions } from "@/config/quotation.js";

const inputStyle = "mt-1.5 block w-full min-w-0 rounded-xl border border-graphite-200 bg-white px-3 py-3 text-base font-normal text-graphite-900";

export function HouseFields({ active }: { active: boolean }) {
  // Disabled controls stay out of the payload if someone changes service.
  return (
    <fieldset hidden={!active} disabled={!active} className="min-w-0 rounded-xl border border-graphite-200 bg-surface p-4">
      <legend className="px-1 text-sm font-semibold">House details (optional)</legend>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        {Object.entries(houseFields).map(([name, field]) => (
          <label key={name} className="min-w-0 text-sm font-medium text-graphite-700">
            {field.label}
            <select name={name} className={inputStyle} defaultValue="">
              <option value="">Select if known</option>
              {field.options.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
        ))}
      </div>
      <fieldset className="mt-4 min-w-0">
        <legend className="mb-1 text-sm font-medium">Work needed (select all that apply)</legend>
        <div className="grid sm:grid-cols-2">
          {scopeOptions.map((option) => (
            <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" name="scope" value={option} className="h-5 w-5 shrink-0 accent-graphite-900" />
              {option}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-3 block text-sm font-medium text-graphite-700">
        Number of units (for multiple homes)
        <input name="units" inputMode="numeric" pattern="[1-9][0-9]{0,5}" maxLength={6} title="Enter a whole number from 1 to 999999" placeholder="e.g. 4" className={inputStyle} />
      </label>
      <p className="mt-3 text-sm text-graphite-600">Keep drawings private. We’ll discuss how to share the relevant details when we call.</p>
    </fieldset>
  );
}
