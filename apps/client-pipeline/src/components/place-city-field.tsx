import { useQuery } from "@tanstack/react-query";
import { FieldLabel } from "@/components/field-label";
import { usedBy } from "@/components/region-override-field";
import type { ComboboxOption } from "@/components/ui/combobox";
import { SingleCombobox } from "@/components/ui/single-combobox";
import { placesQuery, readEntries } from "@/queries/places";
import { useCombinedData } from "@/stores/combined-data";
import { locationNames } from "@/utils/location-names";
import { type CityRow, cityRows, regionKey } from "@/utils/place-cities";
import { shownPhotos } from "@/utils/place-seeds";
import { type Place } from "@shared/utils/place-entries";

/** What an option says under the city: its country, and how many places are in it or photos show it. */
function cityDetail(city: CityRow): string {
  return [city.country, usedBy(city)].filter(Boolean).join(" · ");
}

/** An option for each city, plus the typed one when it's new, so it doesn't show as unknown. */
function cityOptions(cities: CityRow[], value: string): ComboboxOption[] {
  const options = cities.map((city) => ({
    value: city.name,
    label: city.name,
    detail: cityDetail(city),
  }));
  const isNew = value.trim() && !cities.some((city) => city.name === value);
  return isNew ? [...options, { value, label: value }] : options;
}

interface PlaceCityFieldProps {
  value: string;
  places: Place[];
  disabled: boolean;
  /** How to fill the field in, shown beside its title. */
  help: string;
  /** The field's title; "City" when not given. */
  label?: string;
  /** Starts the field's IDs, so two on a page don't clash; "place-city" when not given. */
  id?: string;
  /** Called with the chosen city, and its country when one is known for it. */
  onChange: (city: string, country: string | undefined) => void;
}

/**
 * The place's city, chosen from the cities places are already in or the ones photos show (inferred),
 * or typed. Choosing a city whose country is known fills in the country too.
 */
export function PlaceCityField({
  id = "place-city",
  label = "City",
  value,
  places,
  disabled,
  help,
  onChange,
}: PlaceCityFieldProps) {
  const localizations = readEntries(useQuery(placesQuery).data?.localizations);
  const names = locationNames(localizations);
  const cities = cityRows(shownPhotos(useCombinedData().data), places, names, localizations);
  const choose = (city: string) => {
    const found = cities.find((c) => regionKey(c.name) === regionKey(city));
    onChange(found ? found.name : city, found?.country);
  };
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel id={`${id}-label`} help={help}>
        {label}
      </FieldLabel>
      <SingleCombobox
        id={id}
        aria-labelledby={`${id}-label`}
        options={cityOptions(cities, value)}
        value={value}
        onChange={choose}
        disabled={disabled}
        emptyText="No cities yet. Type one to use it."
        createLabel={(text) => `Use “${text}” as the city`}
        onCreate={choose}
      />
    </div>
  );
}
