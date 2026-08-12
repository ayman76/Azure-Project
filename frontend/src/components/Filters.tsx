export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterFieldConfig {
  key: string;
  label: string;
  options: FilterOption[];
}

interface FiltersProps {
  fields: FilterFieldConfig[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

export const ALL_VALUE = "__all__";

export default function Filters({ fields, values, onChange }: FiltersProps) {
  return (
    <div className="filters-bar" role="group" aria-label="Dashboard filters">
      {fields.map((field) => (
        <label key={field.key}>
          <span className="muted">{field.label}: </span>
          <select
            value={values[field.key] ?? ALL_VALUE}
            onChange={(e) => onChange(field.key, e.target.value)}
            aria-label={field.label}
          >
            <option value={ALL_VALUE}>All {field.label}</option>
            {field.options.map((option) => (
              <option value={option.value} key={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}
