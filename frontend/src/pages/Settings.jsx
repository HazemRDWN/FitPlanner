import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useAppData } from "../context/AppDataContext";
import { getStreak } from "../utils/stats";
import useLocalStorage from "../hooks/useLocalStorage";
import Button from "../components/ui/Button";
import TextField from "../components/ui/TextField";
import SelectField from "../components/ui/SelectField";
import { request } from "../services/api";

const DEFAULT_PROFILE = {

  height: 180,
  weight: 78,
  weeklyTarget: 4,
  goal: "Build muscle",
  units: "metric",
  restSeconds: 90,
  vibrate: false

};

const TARGET_OPTIONS = [3, 4, 5, 6].map((n) => ({ value: n, label: `${n} workouts` }));
const GOAL_OPTIONS = ["Build muscle", "Lose fat", "Maintain"].map((g) => ({ value: g, label: g }));
const REST_OPTIONS = [60, 75, 90, 120].map((s) => ({ value: s, label: `${s} s` }));

function toDraft(name, profile) {

  return {

    name,
    height: String(profile.height),
    weight: String(profile.weight),
    weeklyTarget: String(profile.weeklyTarget),
    goal: profile.goal

  };

}

function validate(values) {

  const errors = {};

  if (values.name.trim().length < 2) {

    errors.name = "Name must be at least 2 characters.";

  }

  const height = Number(values.height);
  if (values.height.trim() === "" || Number.isNaN(height)) {

    errors.height = "Enter a number.";

  } else if (height < 100 || height > 250) {
    
    errors.height = "Between 100 and 250 cm.";

  }

  const weight = Number(values.weight);

  if (values.weight.trim() === "" || Number.isNaN(weight)) {

    errors.weight = "Enter a number.";

  } else if (weight < 30 || weight > 300) {

    errors.weight = "Between 30 and 300 kg.";

  }

  return errors;

}

export default function Settings() {

  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { history } = useAppData();

  const [profile, setProfile] = useLocalStorage(`fitplanner:profile:${user?.email}`, DEFAULT_PROFILE);

  const [values, setValues] = useState(() => toDraft(user?.name ?? "", profile));
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const initials = (user?.name ?? "?").split(" ").map((word) => word[0]).slice(0, 2).join("").toUpperCase();

  function handleChange(event) {

    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setSaved(false);
    setToast(null);

  }

  async function handleSave(event) {

    event.preventDefault();

    const foundErrors = validate(values);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) return;

    setSaving(true);
    setToast(null);

    try {
      const normalizedEmail = encodeURIComponent(user.email.toLowerCase());
      const matches = await request(`/users?email=${normalizedEmail}`);
      if (matches.length === 0) {
        throw new Error("We couldn't find your profile on the server.");
      }

      await request(`/users/${matches[0].id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: values.name.trim(),
          height: Number(values.height),
          weight: Number(values.weight),
          weeklyTarget: Number(values.weeklyTarget),
          goal: values.goal,
        }),
      });

      setProfile((prev) => ({
        ...prev,
        height: Number(values.height),
        weight: Number(values.weight),
        weeklyTarget: Number(values.weeklyTarget),
        goal: values.goal,
      }));
      updateUser?.({ name: values.name.trim() });
      setSaved(true);
      setToast({ type: "success", message: "Profile saved." });
    } catch (error) {
      setToast({
        type: "error",
        message: error.message || "Couldn't save your profile.",
      });
    } finally {
      setSaving(false);
    }

  }

  function handleDiscard() {

    setValues(toDraft(user?.name ?? "", profile));
    setErrors({});
    setSaved(false);
    setToast(null);
    
  }

  function updatePref(changes) {

    setProfile((prev) => ({ ...prev, ...changes }));

  }

  function handleLogout() {

    logout();
    navigate("/login");

  }

  function handleClearData() {

    if (!window.confirm("Clear all local data? This removes your account, routines and history from this browser.")) {

      return;

    }

    Object.keys(localStorage).filter((key) => key.startsWith("fitplanner:")).forEach((key) => localStorage.removeItem(key));

    window.location.assign("/");

  }

  return (

    <div className="flex flex-col">

      <h1 className="font-display text-[30px] font-bold leading-[1.04] lg:text-[36px]">Profile &amp; Settings</h1>

      <div className="mt-5 flex flex-col gap-3 lg:gap-5">

        <div className="flex flex-row items-center gap-4 rounded-control bg-surface-1 p-4 lg:p-5">

          <div className="flex size-14 shrink-0 items-center justify-center rounded-control border-2 border-accent bg-surface-2 font-display text-lg font-bold shadow-glow lg:size-16 lg:text-xl">
            {initials}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 className="font-display text-[18px] font-bold leading-[1.2]">{user?.name}</h2>
            <p className="truncate font-mono text-muted text-[11px] leading-[1.3]">{user?.email}</p>
            <p className="font-mono text-muted text-[11px] lg:hidden">{history.length} workouts</p>
          </div>

          <div className="hidden flex-row items-center gap-6 lg:flex">
            <div className="flex flex-col gap-1">
              <p className="font-mono text-muted text-[10px] tracking-[2px]">WORKOUTS</p>
              <p className="font-display text-[20px] font-bold leading-[1]">{history.length}</p>
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-mono text-muted text-[10px] tracking-[2px]">STREAK</p>
              <p className="font-display text-[20px] font-bold leading-[1]">{getStreak(history)} d</p>
            </div>
          </div>

        </div>

        <div className="flex flex-col gap-3 lg:grid lg:grid-cols-12 lg:items-start lg:gap-5">

          <form onSubmit={handleSave} noValidate className="flex flex-col gap-4 rounded-control bg-surface-1 p-4 lg:col-span-7 lg:p-5">

            <h2 className="font-display text-[16px] font-bold">Personal details &amp; goals</h2>

            <TextField label="FULL NAME" name="name" type="text" value={values.name} onChange={handleChange} error={errors.name} />

            <div className="grid grid-cols-2 gap-3">
              <TextField label="HEIGHT (CM)" name="height" type="number" value={values.height} onChange={handleChange} error={errors.height} />
              <TextField label="WEIGHT (KG)" name="weight" type="number" value={values.weight} onChange={handleChange} error={errors.weight} />
              <SelectField label="WEEKLY TARGET" name="weeklyTarget" value={values.weeklyTarget} onChange={handleChange} options={TARGET_OPTIONS} />
              <SelectField label="MAIN GOAL" name="goal" value={values.goal} onChange={handleChange} options={GOAL_OPTIONS} />
            </div>

            <div className="flex flex-row items-center justify-end gap-3">

              {saved && <p role="status" className="mr-auto text-sm text-success">Changes saved.</p>}
              <Button type="button" variant="secondary" onClick={handleDiscard}>Discard</Button>
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>

            </div>

          </form>

          <div className="flex flex-col gap-3 lg:col-span-5 lg:gap-5">

            <div className="flex flex-col rounded-control bg-surface-1 p-4 lg:p-5">
              <h2 className="font-display text-[16px] font-bold">Preferences</h2>

              <PrefRow title="Dark mode" hint="Pure black saves battery on OLED screens">
                <Switch checked={theme === "dark"} onChange={() => toggleTheme()} label="Dark mode" />
              </PrefRow>

              <PrefRow title="Units">
                
                <div className="flex items-center rounded-xl bg-surface-2 p-1">
                  {[
                    { value: "metric", label: "kg / cm" },
                    { value: "imperial", label: "lb / in" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={profile.units === option.value}
                      onClick={() => updatePref({ units: option.value })}
                      className={`flex h-9 items-center justify-center rounded-lg px-3 text-xs font-semibold ${
                        profile.units === option.value ? "border-2 border-accent bg-surface-1" : "text-muted"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>

              </PrefRow>

              <PrefRow title="Default rest timer">
                <SelectField
                  aria-label="Default rest timer"
                  value={profile.restSeconds}
                  onChange={(event) => updatePref({ restSeconds: Number(event.target.value) })}
                  options={REST_OPTIONS}
                />
              </PrefRow>

              <PrefRow title="Vibrate when rest ends" hint="On supported phones">
                <Switch checked={profile.vibrate} onChange={(next) => updatePref({ vibrate: next })} label="Vibrate when rest ends" />
              </PrefRow>
            </div>

            {/* Data & account */}
            <div className="flex flex-col gap-3 rounded-control bg-surface-1 p-4 lg:p-5">
              <h2 className="font-display text-[16px] font-bold">Data &amp; account</h2>
              <p className="font-mono text-muted text-[12px] leading-[1.4]">Routines and history are stored in this browser.</p>

              <div className="flex flex-row flex-wrap gap-2">
                <Button type="button" variant="secondary" onClick={handleLogout}>Log out</Button>
                <button
                  type="button"
                  onClick={handleClearData}
                  className="flex min-h-10 items-center justify-center rounded-control border-2 border-danger bg-surface-1 px-4 text-sm font-semibold text-danger"
                >
                  Clear all local data…
                </button>
              </div>
            </div>

          </div>
        </div>
        {toast && (
          <button
            type="button"
            role="status"
            onClick={() => setToast(null)}
            className={`fixed bottom-4 right-4 z-[100] max-w-sm rounded-control border p-4 text-left text-sm font-semibold shadow-glow ${
              toast.type === "success"
                ? "border-success bg-surface-1 text-success"
                : "border-error bg-surface-1 text-error"
            }`}
          >
            {toast.message}
          </button>
        )}
      </div>
    </div>
  );
}

function PrefRow({ title, hint, children }) {

  return (
    <div className="flex flex-row items-center justify-between gap-3 border-t border-line py-3 first-of-type:border-t-0 first-of-type:pt-3">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold">{title}</p>
        {hint && <p className="font-mono text-muted text-[10px]">{hint}</p>}
      </div>
      {children}
    </div>
  );

}

function Switch({ checked, onChange, label }) {

  return (

    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`flex h-7 w-12 shrink-0 items-center rounded-full border-2 bg-surface-2 px-1 ${
        checked ? "justify-end border-accent" : "justify-start border-transparent"
      }`}
    >
      <span className={`size-4 rounded-full ${checked ? "bg-accent-soft" : "bg-muted"}`}></span>
    </button>

  );

}