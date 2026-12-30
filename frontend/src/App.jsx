import { useCallback, useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  FilePlus2,
  ClipboardList,
  LogOut,
  Download,
  Eye,
  X,
  Send,
  Search,
  Inbox,
  Clock,
  CheckCircle2,
  AlertTriangle,
  UserX,
  Layers,
  RefreshCw,
  ShieldCheck,
  Menu,
  Building2,
  CalendarDays,
  MapPin,
  UserRound,
  Camera,
  FileText,
  Activity,
  ChevronRight,
  Filter,
  ImagePlus,
  History,
  ArrowUpRight,
} from "lucide-react";

import { api, download } from "./api";
import Auth, { Brand } from "./Auth";
import { Loader, Spinner, useToast } from "./ui";

/* ================= HELPERS ================= */

const when = (d) =>
  new Date(d).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const cn = (...classes) => classes.filter(Boolean).join(" ");

/* ================= BADGE ================= */

function Badge({ status }) {
  const styles = {
    Open: "bg-red-50 text-red-700 border-red-200",
    "In progress": "bg-amber-50 text-amber-700 border-amber-200",
    Closed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    High: "bg-red-50 text-red-700 border-red-200",
    Medium: "bg-amber-50 text-amber-700 border-amber-200",
    Low: "bg-sky-50 text-sky-700 border-sky-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold",
        styles[status] || "border-slate-200 bg-slate-100 text-slate-600",
      )}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

/* ================= COMMON BUTTON ================= */

function Button({
  icon: Icon = CheckCircle2,
  busy,
  children,
  className = "",
  variant = "primary",
  ...props
}) {
  const variants = {
    primary: "bg-[#102b46] text-white hover:bg-[#193f60] shadow-sm",
    secondary:
      "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
    yellow: "bg-[#ffc20e] text-[#102b46] hover:bg-[#f0b500]",
    danger: "bg-red-50 text-red-700 hover:bg-red-100",
  };

  return (
    <button
      {...props}
      disabled={busy || props.disabled}
      className={cn(
        "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className,
      )}
    >
      {busy ? <Spinner /> : <Icon size={16} />}
      {children}
    </button>
  );
}

/* ================= ACTION HOOK ================= */

function useAction() {
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const run = async (fn, done) => {
    setBusy(true);

    try {
      await fn();
      if (done) toast(done);
    } catch (e) {
      toast(e.message || "Something went wrong", "error");
    } finally {
      setBusy(false);
    }
  };

  return [busy, run];
}

/* ================= INPUT ================= */

function Field({ label, icon: Icon, className = "", ...props }) {
  return (
    <label className={cn("block min-w-0 space-y-2", className)}>
      <span className="text-xs font-bold text-slate-600">{label}</span>

      <div className="relative">
        {Icon && (
          <Icon
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
        )}

        <input
          {...props}
          className={cn(
            "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#102b46] focus:ring-4 focus:ring-[#102b46]/10",
            Icon && "pl-10",
          )}
        />
      </div>
    </label>
  );
}

/* ================= SELECT ================= */

function Select({ label, options = [], className = "", ...props }) {
  return (
    <label className={cn("block min-w-0 space-y-2", className)}>
      <span className="text-xs font-bold text-slate-600">{label}</span>

      <select
        {...props}
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-700 outline-none transition focus:border-[#102b46] focus:ring-4 focus:ring-[#102b46]/10"
      >
        <option value="">{props.required ? "Select an option" : "All"}</option>

        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

/* ================= SECTION HEADER ================= */

function SectionHeader({ title, description, icon: Icon }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#102b46] text-[#ffc20e]">
        <Icon size={21} />
      </div>

      <div>
        <h2 className="text-lg font-extrabold text-[#102b46]">{title}</h2>

        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
    </div>
  );
}

/* ================= NEW ISSUE ================= */

function NewIssue({ meta, onDone }) {
  const [busy, run] = useAction();
  const toast = useToast();
  const [photoNames, setPhotoNames] = useState([]);

  function submit(e) {
    e.preventDefault();

    const form = e.target;
    const body = new FormData(form);
    const files = [...form.elements.images.files];

    if (files.length > 3 || files.some((f) => f.size > 5 * 1024 * 1024)) {
      return toast("Attach up to 3 photos, 5 MB each.", "error");
    }

    const date = new Date(body.get("occurredAt"));

    if (Number.isNaN(date.getTime())) {
      return toast("Please select a valid date and time.", "error");
    }

    body.set("occurredAt", date.toISOString());

    run(async () => {
      await api("/issues", {
        method: "POST",
        body,
      });

      form.reset();
      setPhotoNames([]);
      onDone();
    }, "Issue successfully sent to Plant Head");
  }

  return (
    <div className="mx-auto max-w-5xl">
      <SectionHeader
        icon={FilePlus2}
        title="Raise a New Issue"
        description="Submit a safety or conduct issue with all necessary details."
      />

      <form
        onSubmit={submit}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-7">
          <h3 className="text-sm font-extrabold text-[#102b46]">
            Issue Information
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Fields marked with * are mandatory.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
          <Field
            label="Person Name *"
            name="personName"
            placeholder="Enter person name"
            icon={UserRound}
            maxLength="80"
            required
          />

          <Field
            label="Employee ID"
            name="employeeId"
            placeholder="Enter employee ID"
            icon={UserRound}
            maxLength="30"
          />

          <Select
            label="Person's Department *"
            name="personDepartment"
            options={meta.DEPARTMENTS}
            required
          />

          <Select
            label="Issue Type *"
            name="type"
            options={meta.TYPES}
            required
          />

          <Select
            label="Severity *"
            name="severity"
            options={meta.SEVERITY}
            required
          />

          <Field
            label="Location / Production Line *"
            name="location"
            placeholder="Enter location or line"
            icon={MapPin}
            maxLength="120"
            required
          />

          <Field
            label="Date and Time *"
            name="occurredAt"
            type="datetime-local"
            icon={CalendarDays}
            required
          />

          {/* PHOTO UPLOAD */}

          <div className="min-w-0 space-y-2">
            <span className="text-xs font-bold text-slate-600">
              Photo Evidence (Max 3)
            </span>

            <label className="flex h-11 cursor-pointer items-center gap-3 overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 hover:border-[#102b46] hover:bg-slate-50">
              <ImagePlus size={19} className="shrink-0 text-[#102b46]" />

              <span className="truncate text-xs font-semibold text-slate-500">
                {photoNames.length
                  ? `${photoNames.length} photo(s) selected`
                  : "Choose JPG / PNG images"}
              </span>

              <input
                type="file"
                name="images"
                accept="image/jpeg,image/png"
                multiple
                className="hidden"
                onChange={(e) =>
                  setPhotoNames([...e.target.files].map((f) => f.name))
                }
              />
            </label>

            <p className="text-[10px] text-slate-400">
              Maximum 5 MB per image.
            </p>
          </div>

          {/* DESCRIPTION */}

          <label className="block space-y-2 sm:col-span-2">
            <span className="text-xs font-bold text-slate-600">
              Issue Description *
            </span>

            <textarea
              name="description"
              rows="4"
              maxLength="2000"
              required
              placeholder="Describe the incident, unsafe condition or conduct issue..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-white p-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#102b46] focus:ring-4 focus:ring-[#102b46]/10"
            />
          </label>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p className="text-[11px] text-slate-400">
            <ShieldCheck size={14} className="mr-1 inline text-emerald-600" />
            Your report will be forwarded to the Plant Head.
          </p>

          <Button icon={Send} busy={busy} type="submit" className="sm:min-w-48">
            Submit Issue
          </Button>
        </div>
      </form>
    </div>
  );
}

/* ================= PHOTO ================= */

function Photo({ path }) {
  const [url, setUrl] = useState();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let objectUrl;

    api(path, { blob: true })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => setFailed(true));

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path]);

  if (failed) {
    return (
      <p className="text-xs font-semibold text-red-600">
        Photo could not be loaded.
      </p>
    );
  }

  if (!url) {
    return (
      <div className="flex h-28 w-28 items-center justify-center rounded-xl bg-slate-100">
        <Spinner />
      </div>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="block overflow-hidden rounded-xl border border-slate-200"
    >
      <img
        src={url}
        alt="Issue evidence"
        className="h-28 w-28 object-cover transition hover:scale-105"
      />
    </a>
  );
}

/* ================= DETAIL MODAL ================= */

function Detail({ issue: i, meta, head, onDone, onClose }) {
  const [busy, run] = useAction();
  const [pdfBusy, runPdf] = useAction();
  const ref = useRef();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  function act(e) {
    e.preventDefault();

    const body = Object.fromEntries(new FormData(e.target));

    run(async () => {
      await api(`/issues/${i._id}`, {
        method: "PATCH",
        body,
      });

      onDone();
    }, "Action successfully saved");
  }

  const rows = {
    Unit: i.unit,
    "Raised By": `${i.raisedBy?.name || "Unknown"} (${i.department})`,
    Person: `${i.personName} ${i.employeeId || ""}`,
    "Person Department": i.personDepartment,
    "Issue Type": i.type,
    Severity: i.severity,
    Location: i.location,
    "Date and Time": when(i.occurredAt),
    Description: i.description,
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-auto max-h-[92dvh] w-[calc(100%-24px)] max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-[#102b46]/60"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Issue Details
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold text-[#102b46]">
              {i.number}
            </h2>
            <Badge status={i.status} />
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
        >
          <X size={19} />
        </button>
      </div>

      <div className="space-y-6 p-5 sm:p-7">
        <section>
          <h3 className="mb-4 text-sm font-extrabold text-[#102b46]">
            General Information
          </h3>

          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {Object.entries(rows).map(([k, v]) => (
              <div key={k} className="min-w-0 rounded-xl bg-slate-50 p-3">
                <dt className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  {k}
                </dt>

                <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold text-slate-700">
                  {v || "—"}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* PHOTOS */}

        {i.images?.length > 0 && (
          <section>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#102b46]">
              <Camera size={17} />
              Photo Evidence
            </h3>

            <div className="flex flex-wrap gap-3">
              {i.images.map((f, n) => (
                <Photo key={f} path={`/issues/${i._id}/image/${n}`} />
              ))}
            </div>
          </section>
        )}

        {/* HISTORY */}

        <section>
          <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[#102b46]">
            <History size={17} />
            Action History
          </h3>

          {i.history?.length ? (
            <div className="space-y-4 border-l-2 border-[#ffc20e] pl-4">
              {i.history.map((h) => (
                <div key={h._id} className="relative">
                  <span className="absolute -left-[23px] top-1 h-3 w-3 rounded-full border-2 border-[#ffc20e] bg-white" />

                  <Badge status={h.status} />

                  <p className="mt-2 text-sm text-slate-700">{h.remark}</p>

                  <p className="mt-1 text-[11px] text-slate-400">
                    {h.by}, {when(h.at)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              No action history available.
            </p>
          )}
        </section>

        {/* PLANT HEAD ACTION */}

        {head && (
          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
            <h3 className="mb-4 text-sm font-extrabold text-[#102b46]">
              Update Issue Action
            </h3>

            <form onSubmit={act} className="space-y-4">
              <Select
                label="Update Status"
                name="status"
                options={meta.STATUS}
                defaultValue={i.status}
                required
              />

              <label className="block space-y-2">
                <span className="text-xs font-bold text-slate-600">
                  Action Taken / Remarks
                </span>

                <textarea
                  name="remark"
                  rows="3"
                  required
                  placeholder="Describe corrective action taken..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-[#102b46] focus:ring-4 focus:ring-[#102b46]/10"
                />
              </label>

              <Button icon={CheckCircle2} busy={busy} type="submit">
                Save Action
              </Button>
            </form>
          </section>
        )}

        {/* PDF */}

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <Button
            icon={Download}
            variant="secondary"
            busy={pdfBusy}
            onClick={() =>
              runPdf(
                () => download(`/issues/${i._id}/pdf`, `${i.number}.pdf`),
                "PDF downloaded",
              )
            }
          >
            Download PDF
          </Button>
        </div>
      </div>
    </dialog>
  );
}

/* ================= STAT CARD ================= */

function StatCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-slate-500">{title}</p>

        <div className={cn("rounded-xl p-2.5", color)}>
          <Icon size={20} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-extrabold tracking-tight text-[#102b46]">
        {value}
      </p>

      <p className="mt-1 text-[10px] font-medium text-slate-400">{subtitle}</p>
    </div>
  );
}

/* ================= CHART CARD ================= */

function ChartCard({ title, icon: Icon, list, count }) {
  const total = list.reduce(
    (sum, item) =>
      sum +
      count(
        (i) =>
          i[
            title === "By department"
              ? "department"
              : title === "By issue type"
                ? "type"
                : "unit"
          ] === item,
      ),
    0,
  );

  const key =
    title === "By department"
      ? "department"
      : title === "By issue type"
        ? "type"
        : "unit";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="text-sm font-extrabold text-[#102b46]">{title}</h3>

        <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
          <Icon size={17} />
        </div>
      </div>

      <div className="space-y-4">
        {list.map((item) => {
          const value = count((i) => i[key] === item);
          const percentage = total ? (value / total) * 100 : 0;

          return (
            <div key={item}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-slate-600">
                  {item}
                </span>

                <span className="text-xs font-extrabold text-[#102b46]">
                  {value}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#ffc20e] transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}

        {!list.length && (
          <p className="text-xs text-slate-400">No data available.</p>
        )}
      </div>
    </div>
  );
}

/* ================= DASHBOARD ================= */

function Dashboard({ user, logout }) {
  const head = user.role === "plant_head";
  const toast = useToast();

  const [meta, setMeta] = useState();
  const [issues, setIssues] = useState([]);
  const [filter, setFilter] = useState({});
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState();
  const [view, setView] = useState("home");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [csvBusy, runCsv] = useAction();

  const query = new URLSearchParams(
    Object.entries(filter).filter(([, v]) => v),
  ).toString();

  const latest = useRef(query);
  latest.current = query;

  const load = useCallback(
    async (quiet = false) => {
      if (!quiet) setLoading(true);

      try {
        const [m, d] = await Promise.all([
          api("/meta"),
          api(`/issues?${query}`),
        ]);

        if (latest.current !== query) return;

        setMeta(m);
        setIssues(d);
        setError("");
      } catch (e) {
        setError(e.message);

        if (!quiet) {
          toast(e.message, "error");
        }
      } finally {
        setLoading(false);
      }
    },
    [query, toast],
  );

  useEffect(() => {
    load();

    const timer = setInterval(() => load(true), 30000);

    return () => clearInterval(timer);
  }, [load]);

  if (!meta) {
    return loading ? (
      <Loader text="Loading Amber Safety Dashboard..." />
    ) : (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <AlertTriangle size={35} className="text-red-500" />
        <p className="font-semibold text-slate-600">{error}</p>

        <Button icon={RefreshCw} onClick={() => load()}>
          Try Again
        </Button>

        <button
          onClick={logout}
          className="text-sm font-bold text-[#102b46] underline"
        >
          Sign Out
        </button>
      </div>
    );
  }

  const set = (k) => ({
    value: filter[k] || "",
    onChange: (e) =>
      setFilter((old) => ({
        ...old,
        [k]: e.target.value,
      })),
  });

  const count = (fn) => issues.filter(fn).length;

  const shown = issues.filter((i) =>
    `${i.number} ${i.personName} ${i.employeeId}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const tabs = [
    ["home", "Dashboard", LayoutDashboard],
    !head && ["new", "Raise Issue", FilePlus2],
    ["list", "Issues & Reports", ClipboardList],
  ].filter(Boolean);

  const activeTab = tabs.find((t) => t[0] === view) || tabs[0];

  const stats = [
    {
      title: "Total Issues",
      icon: Layers,
      value: count(() => true),
      color: "bg-blue-50 text-blue-700",
      subtitle: "All reported issues",
    },
    {
      title: "Open Issues",
      icon: AlertTriangle,
      value: count((i) => i.status === "Open"),
      color: "bg-red-50 text-red-600",
      subtitle: "Require attention",
    },
    {
      title: "In Progress",
      icon: Clock,
      value: count((i) => i.status === "In progress"),
      color: "bg-amber-50 text-amber-700",
      subtitle: "Actions ongoing",
    },
    {
      title: "Closed Issues",
      icon: CheckCircle2,
      value: count((i) => i.status === "Closed"),
      color: "bg-emerald-50 text-emerald-700",
      subtitle: "Successfully resolved",
    },
    {
      title: "Misbehaviour",
      icon: UserX,
      value: count((i) => i.type === "Misbehaviour"),
      color: "bg-purple-50 text-purple-700",
      subtitle: "Conduct related reports",
    },
  ];

  const goTo = (key) => {
    setView(key);
    setMobileMenu(false);
  };

  return (
    <div className="min-h-screen bg-[#f3f6fa] lg:flex">
      {/* ================= DESKTOP SIDEBAR ================= */}

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[255px] flex-col bg-[#102b46] text-white lg:flex">
        <div className="border-b border-white/10 px-6 py-6">
          <Brand />
        </div>

        <div className="px-5 pt-7">
          <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[2px] text-slate-400">
            Main Menu
          </p>

          <nav className="space-y-2">
            {tabs.map(([key, name, Icon]) => (
              <button
                key={key}
                onClick={() => goTo(key)}
                aria-current={view === key}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition",
                  view === key
                    ? "bg-[#ffc20e] text-[#102b46] shadow-lg shadow-black/10"
                    : "text-slate-300 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon size={19} />
                {name}

                {view === key && <ChevronRight size={17} className="ml-auto" />}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-5">
          <div className="mb-4 flex items-center gap-3 rounded-xl bg-white/[0.06] p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ffc20e] text-[#102b46]">
              <UserRound size={20} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{user.name}</p>

              <p className="truncate text-[10px] text-slate-400">
                {head ? "Plant Head" : `HOD · ${user.department || ""}`}
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-slate-300 transition hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={18} />
            Sign Out
          </button>

          <p className="mt-4 text-center text-[10px] text-slate-500">
            Amber Group India © {new Date().getFullYear()}
          </p>
        </div>
      </aside>

      {/* ================= MOBILE HEADER ================= */}

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-[#102b46] px-4 py-3 text-white lg:hidden">
        <Brand />

        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="rounded-xl bg-white/10 p-2.5"
          aria-label="Toggle navigation"
        >
          {mobileMenu ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      {/* MOBILE NAVIGATION */}

      {mobileMenu && (
        <div className="fixed inset-x-0 top-[65px] z-40 border-b border-slate-200 bg-[#102b46] p-4 shadow-xl lg:hidden">
          <nav className="space-y-2">
            {tabs.map(([key, name, Icon]) => (
              <button
                key={key}
                onClick={() => goTo(key)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold",
                  view === key
                    ? "bg-[#ffc20e] text-[#102b46]"
                    : "text-white hover:bg-white/10",
                )}
              >
                <Icon size={19} />
                {name}
              </button>
            ))}

            <div className="my-2 border-t border-white/10" />

            <div className="px-3 py-2 text-xs text-slate-300">
              {user.name} · {head ? "Plant Head" : "HOD"}
            </div>

            <button
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-red-300 hover:bg-red-500/10"
            >
              <LogOut size={19} />
              Sign Out
            </button>
          </nav>
        </div>
      )}

      {/* ================= MAIN CONTENT ================= */}

      <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-7 lg:ml-[255px] lg:px-8 xl:px-10">
        {/* TOP BAR */}

        <div className="mb-7 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[2px] text-slate-400">
              <span>Amber Safety</span>
              <ChevronRight size={12} />
              <span className="text-[#b18a00]">{activeTab[1]}</span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#102b46] sm:text-3xl">
              {view === "home" ? "Welcome to Dashboard" : activeTab[1]}
            </h1>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {view === "home"
                ? "Monitor workplace safety and issue performance."
                : view === "new"
                  ? "Submit and report workplace safety concerns."
                  : "View, search and manage all safety reports."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-bold text-slate-600">
                Live Updates
              </span>
            </div>

            <button
              onClick={() => load()}
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50"
              aria-label="Refresh dashboard"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
            <AlertTriangle size={17} />
            {error}
          </div>
        )}

        {/* LOADING */}

        {loading && <Loader text="Updating safety records..." />}

        {/* ================= DASHBOARD HOME ================= */}

        {!loading && view === "home" && (
          <div className="space-y-7">
            {/* STATS */}

            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#102b46]">
                  Safety Overview
                </h2>

                <span className="text-[10px] font-semibold text-slate-400">
                  Current Records
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
                {stats.map((stat) => (
                  <StatCard key={stat.title} {...stat} />
                ))}
              </div>
            </section>

            {/* CHARTS */}

            <section>
              <div className="mb-4">
                <h2 className="text-sm font-extrabold text-[#102b46]">
                  Issue Analytics
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Distribution of reported issues.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <ChartCard
                  title="By department"
                  icon={Building2}
                  list={meta.DEPARTMENTS}
                  count={count}
                />

                <ChartCard
                  title="By issue type"
                  icon={Activity}
                  list={meta.TYPES}
                  count={count}
                />

                {head && (
                  <ChartCard
                    title="By unit"
                    icon={Layers}
                    list={meta.UNITS}
                    count={count}
                  />
                )}
              </div>
            </section>

            {/* RECENT ISSUES */}

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                <div>
                  <h2 className="text-sm font-extrabold text-[#102b46]">
                    Recent Issues
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Latest reported safety concerns.
                  </p>
                </div>

                <button
                  onClick={() => goTo("list")}
                  className="flex items-center gap-1 text-xs font-bold text-[#102b46] hover:text-amber-700"
                >
                  View All
                  <ArrowUpRight size={15} />
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {issues.slice(0, 5).map((i) => (
                  <button
                    key={i._id}
                    onClick={() => setOpen(i)}
                    className="flex w-full flex-col items-start justify-between gap-3 p-4 text-left transition hover:bg-slate-50 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#102b46]">
                        {i.number}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {i.personName} · {i.type}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge status={i.status} />
                      <ChevronRight size={16} className="text-slate-400" />
                    </div>
                  </button>
                ))}

                {!issues.length && (
                  <div className="p-8 text-center">
                    <Inbox size={30} className="mx-auto text-slate-300" />
                    <p className="mt-3 text-sm font-semibold text-slate-500">
                      No issues reported yet.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* ================= NEW ISSUE ================= */}

        {!loading && view === "new" && !head && (
          <NewIssue
            meta={meta}
            onDone={() => {
              load(true);
              setView("list");
            }}
          />
        )}

        {/* ================= REPORTS ================= */}

        {!loading && view === "list" && (
          <div className="space-y-5">
            {/* FILTER PANEL */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <div className="rounded-lg bg-[#102b46]/5 p-2 text-[#102b46]">
                  <Filter size={18} />
                </div>

                <div>
                  <h2 className="text-sm font-extrabold text-[#102b46]">
                    Search & Filters
                  </h2>

                  <p className="text-[10px] text-slate-400">
                    Refine your safety reports.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <Field
                  label="Search Issues"
                  icon={Search}
                  placeholder="Issue number, name or ID"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {head && (
                  <>
                    <Select
                      label="Unit"
                      options={meta.UNITS}
                      {...set("unit")}
                    />

                    <Select
                      label="Raised By Department"
                      options={meta.DEPARTMENTS}
                      {...set("department")}
                    />
                  </>
                )}

                <Select
                  label="Issue Type"
                  options={meta.TYPES}
                  {...set("type")}
                />

                <Select
                  label="Status"
                  options={meta.STATUS}
                  {...set("status")}
                />

                <Field
                  label="From Date"
                  type="date"
                  icon={CalendarDays}
                  {...set("from")}
                />

                <Field
                  label="To Date"
                  type="date"
                  icon={CalendarDays}
                  {...set("to")}
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <button
                  onClick={() => {
                    setFilter({});
                    setSearch("");
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-red-600"
                >
                  Clear all filters
                </button>

                <Button
                  icon={Download}
                  busy={csvBusy}
                  onClick={() =>
                    runCsv(
                      () =>
                        download(`/report.csv?${query}`, "safety-report.csv"),
                      "Report downloaded",
                    )
                  }
                >
                  Export CSV
                </Button>
              </div>
            </section>

            {/* TABLE */}

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                <div>
                  <h2 className="text-sm font-extrabold text-[#102b46]">
                    Issue Records
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    {shown.length} matching record(s)
                  </p>
                </div>

                <div className="rounded-lg bg-slate-100 px-3 py-1.5 text-[10px] font-bold text-slate-600">
                  {shown.length} RECORDS
                </div>
              </div>

              {shown.length ? (
                <>
                  {/* MOBILE CARDS */}

                  <div className="divide-y divide-slate-100 md:hidden">
                    {shown.map((i) => (
                      <div key={i._id} className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-extrabold text-[#102b46]">
                              {i.number}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {i.personName}
                            </p>
                          </div>

                          <Badge status={i.status} />
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <p className="text-slate-400">Unit</p>
                            <p className="mt-1 font-bold text-slate-700">
                              {i.unit}
                            </p>
                          </div>

                          <div>
                            <p className="text-slate-400">Department</p>
                            <p className="mt-1 font-bold text-slate-700">
                              {i.department}
                            </p>
                          </div>

                          <div>
                            <p className="text-slate-400">Issue Type</p>
                            <p className="mt-1 font-bold text-slate-700">
                              {i.type}
                            </p>
                          </div>

                          <div>
                            <p className="text-slate-400">Severity</p>
                            <div className="mt-1">
                              <Badge status={i.severity} />
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => setOpen(i)}
                          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#102b46]/5 py-2.5 text-xs font-bold text-[#102b46] hover:bg-[#102b46]/10"
                        >
                          <Eye size={15} />
                          View Details
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* DESKTOP TABLE */}

                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full border-collapse text-left">
                      <thead className="bg-slate-50">
                        <tr>
                          {[
                            "Issue ID",
                            "Unit",
                            "Raised By",
                            "Person",
                            "Issue Type",
                            "Severity",
                            "Status",
                            "Action",
                          ].map((h) => (
                            <th
                              key={h}
                              className="whitespace-nowrap px-4 py-4 text-[10px] font-extrabold uppercase tracking-wide text-slate-500"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {shown.map((i) => (
                          <tr
                            key={i._id}
                            className="transition hover:bg-slate-50"
                          >
                            <td className="whitespace-nowrap px-4 py-4 text-xs font-extrabold text-[#102b46]">
                              {i.number}
                            </td>

                            <td className="px-4 py-4 text-xs text-slate-600">
                              {i.unit}
                            </td>

                            <td className="px-4 py-4 text-xs text-slate-600">
                              {i.department}
                            </td>

                            <td className="px-4 py-4 text-xs font-semibold text-slate-700">
                              {i.personName}
                            </td>

                            <td className="px-4 py-4 text-xs text-slate-600">
                              {i.type}
                            </td>

                            <td className="px-4 py-4">
                              <Badge status={i.severity} />
                            </td>

                            <td className="px-4 py-4">
                              <Badge status={i.status} />
                            </td>

                            <td className="px-4 py-4">
                              <button
                                onClick={() => setOpen(i)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#102b46]/5 px-3 py-2 text-xs font-bold text-[#102b46] hover:bg-[#102b46]/10"
                              >
                                <Eye size={14} />
                                View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <Inbox size={29} />
                  </div>

                  <h3 className="mt-4 text-sm font-extrabold text-[#102b46]">
                    No Issues Found
                  </h3>

                  <p className="mt-1 max-w-xs text-xs text-slate-500">
                    No records match your search or filters. Try changing your
                    filters.
                  </p>

                  <button
                    onClick={() => {
                      setFilter({});
                      setSearch("");
                    }}
                    className="mt-4 text-xs font-bold text-[#102b46] underline"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </section>
          </div>
        )}

        {/* ================= DETAIL ================= */}

        {open && (
          <Detail
            key={open._id}
            issue={open}
            meta={meta}
            head={head}
            onClose={() => setOpen(undefined)}
            onDone={() => {
              setOpen(undefined);
              load(true);
            }}
          />
        )}
      </main>
    </div>
  );
}

/* ================= ROOT APP ================= */

export default function App() {
  const toast = useToast();

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  function logout() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    setUser(null);
    toast("Signed out successfully");
  }

  return user ? (
    <Dashboard user={user} logout={logout} />
  ) : (
    <Auth onLogin={setUser} />
  );
}
