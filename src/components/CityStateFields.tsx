"use client";

import { useState } from "react";

export type StateOption = { sid: number; statename: string };
export type CityOption = { cid: number; cityname: string; stateid: number };

function resolveStateSid(value: string | null | undefined, states: StateOption[]): number | null {
  if (!value) return null;
  const asId = Number(value);
  if (Number.isInteger(asId) && states.some((s) => s.sid === asId)) return asId;
  return states.find((s) => s.statename === value)?.sid ?? null;
}

function resolveCityCid(value: string | null | undefined, cities: CityOption[]): number | null {
  if (!value) return null;
  const asId = Number(value);
  if (Number.isInteger(asId) && cities.some((c) => c.cid === asId)) return asId;
  return cities.find((c) => c.cityname === value)?.cid ?? null;
}

export default function CityStateFields({
  states,
  cities,
  defaultState,
  defaultCity,
  labelClassName,
  inputClassName,
}: {
  states: StateOption[];
  cities: CityOption[];
  defaultState?: string | null;
  defaultCity?: string | null;
  labelClassName: string;
  inputClassName: string;
}) {
  const [stateSid, setStateSid] = useState<number | null>(() => resolveStateSid(defaultState, states));
  const [cityCid, setCityCid] = useState<number | null>(() => resolveCityCid(defaultCity, cities));

  const filteredCities = stateSid ? cities.filter((c) => c.stateid === stateSid) : cities;

  function handleStateChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value ? Number(e.target.value) : null;
    setStateSid(value);
    const cityStillValid = value ? cities.some((c) => c.stateid === value && c.cid === cityCid) : false;
    if (!cityStillValid) setCityCid(null);
  }

  return (
    <>
      <label className={labelClassName}>
        State
        <select name="state" value={stateSid ?? ""} onChange={handleStateChange} className={inputClassName}>
          <option value="">Select State</option>
          {states.map((s) => (
            <option key={s.sid} value={s.sid}>
              {s.statename}
            </option>
          ))}
        </select>
      </label>
      <label className={labelClassName}>
        City
        <select
          name="city"
          value={cityCid ?? ""}
          onChange={(e) => setCityCid(e.target.value ? Number(e.target.value) : null)}
          className={inputClassName}
        >
          <option value="">Select City</option>
          {filteredCities.map((c) => (
            <option key={c.cid} value={c.cid}>
              {c.cityname}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
