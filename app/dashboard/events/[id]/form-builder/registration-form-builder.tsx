
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowDown,
    ArrowLeft,
    ArrowUp,
    Check,
    ClipboardList,
    Loader2,
    Plus,
    Save,
    Trash2,
    X,
} from "lucide-react";

type FieldType =
    | "TEXT"
    | "EMAIL"
    | "NUMBER"
    | "DROPDOWN"
    | "TEXTAREA"
    | "CHECKBOX";

type FormField = {
    id: string;
    label: string;
    fieldType: FieldType;
    isRequired: boolean;
    options: string[] | null;
    sortOrder: number;
};

type FieldDraft = {
    label: string;
    fieldType: FieldType;
    isRequired: boolean;
    options: string[];
};

const emptyDraft: FieldDraft = {
    label: "",
    fieldType: "TEXT",
    isRequired: false,
    options: [],
};

const fieldTypes: { value: FieldType; label: string }[] = [
    { value: "TEXT", label: "Short text" },
    { value: "EMAIL", label: "Email" },
    { value: "NUMBER", label: "Number" },
    { value: "DROPDOWN", label: "Dropdown" },
    { value: "TEXTAREA", label: "Long text" },
    { value: "CHECKBOX", label: "Checkbox" },
];

export default function RegistrationFormBuilder({
    eventId,
}: {
    eventId: string;
}) {
    const [fields, setFields] = useState<FormField[]>([]);
    const [draft, setDraft] = useState<FieldDraft>(emptyDraft);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const baseUrl = `/api/events/${eventId}/form-fields`;


    const loadFields = useCallback(async () => {
        try {
            const response = await fetch(baseUrl, {
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to load fields.");
            }

            setFields(result.fields);
            setError("");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load fields."
            );
        }
    }, [baseUrl]);

    useEffect(() => {
        let active = true;

        async function fetchFields() {
            try {
                const response = await fetch(baseUrl, {
                    cache: "no-store",
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Unable to load fields.");
                }

                if (active) {
                    setFields(result.fields);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load fields."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        void fetchFields();

        return () => {
            active = false;
        };
    }, [baseUrl]);


    useEffect(() => {
        let active = true;

        const fetchFields = async () => {
            try {
                const response = await fetch(baseUrl, {
                    cache: "no-store",
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Unable to load fields."
                    );
                }

                if (active) {
                    setFields(result.fields);
                    setError("");
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load fields."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        void fetchFields();

        return () => {
            active = false;
        };
    }, [baseUrl]);

    const resetDraft = () => {
        setDraft(emptyDraft);
        setEditingId(null);
    };

    const startEditing = (field: FormField) => {
        setEditingId(field.id);
        setDraft({
            label: field.label,
            fieldType: field.fieldType,
            isRequired: field.isRequired,
            options: field.options ?? [],
        });
        setError("");
        setSuccess("");
    };

    const addOption = () => {
        setDraft((previous) => ({
            ...previous,
            options: [...previous.options, ""],
        }));
    };

    const updateOption = (index: number, value: string) => {
        setDraft((previous) => ({
            ...previous,
            options: previous.options.map((option, i) =>
                i === index ? value : option
            ),
        }));
    };

    const removeOption = (index: number) => {
        setDraft((previous) => ({
            ...previous,
            options: previous.options.filter((_, i) => i !== index),
        }));
    };

    const saveField = async () => {
        try {
            setError("");
            setSuccess("");

            const label = draft.label.trim();
            const options = draft.options.map((option) => option.trim());

            if (label.length < 2) {
                setError("Please enter a field label with at least 2 characters.");
                return;
            }

            if (draft.fieldType === "DROPDOWN") {
                if (options.length < 2 || options.some((option) => !option)) {
                    setError("Add at least two non-empty dropdown options.");
                    return;
                }

                if (options.length > 20) {
                    setError("You can add a maximum of 20 options.");
                    return;
                }
            }

            setSaving(true);

            const payload = {
                label,
                fieldType: draft.fieldType,
                isRequired: draft.isRequired,
                options: draft.fieldType === "DROPDOWN" ? options : [],
            };

            const response = await fetch(
                editingId ? `${baseUrl}/${editingId}` : baseUrl,
                {
                    method: editingId ? "PATCH" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to save field.");
            }

            resetDraft();
            await loadFields();
            setSuccess(
                editingId
                    ? "Field updated successfully."
                    : "Field added successfully."
            );
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to save field."
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteField = async (fieldId: string) => {
        if (!window.confirm("Are you sure you want to delete this field?")) {
            return;
        }

        try {
            setError("");
            setSuccess("");
            setDeletingId(fieldId);

            const response = await fetch(`${baseUrl}/${fieldId}`, {
                method: "DELETE",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to delete field.");
            }

            if (editingId === fieldId) resetDraft();

            await loadFields();
            setSuccess("Field deleted successfully.");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to delete field."
            );
        } finally {
            setDeletingId(null);
        }
    };

    const moveField = async (index: number, direction: -1 | 1) => {
        const nextIndex = index + direction;

        if (nextIndex < 0 || nextIndex >= fields.length) return;

        const reordered = [...fields];
        [reordered[index], reordered[nextIndex]] = [
            reordered[nextIndex],
            reordered[index],
        ];

        setFields(reordered);
        setError("");
        setSuccess("");

        try {
            // Persist order using the dedicated reorder endpoint added next.
            const response = await fetch(`${baseUrl}/reorder`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    fieldIds: reordered.map((field) => field.id),
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to reorder fields.");
            }
        } catch (err) {
            await loadFields();
            setError(
                err instanceof Error ? err.message : "Unable to reorder fields."
            );
        }
    };

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#F7F6F0]">
                <Loader2 className="animate-spin" size={22} />
                <span className="ml-2 text-sm text-gray-500">
                    Loading registration form...
                </span>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#F7F6F0] text-[#171717]">
            <header className="sticky top-0 z-30 border-b border-black/10 bg-white/95 backdrop-blur">
                <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/dashboard/events"
                            aria-label="Back to events"
                            className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                        >
                            <ArrowLeft size={18} />
                        </Link>
                        <div>
                            <p className="text-sm font-black">Registration Form Builder</p>
                            <p className="text-[11px] text-gray-500">
                                Design the information you collect from attendees.
                            </p>
                        </div>
                    </div>

                    <span className="rounded-full bg-[#DAF7EC] px-3 py-1.5 text-[10px] font-bold text-[#18734F]">
                        {fields.length} custom fields
                    </span>
                </div>
            </header>

            <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                {/* Field editor */}
                <section className="space-y-4">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">
                            Organizer workspace
                        </p>
                        <h1 className="mt-1 text-2xl font-black tracking-tight">
                            Build your form<span className="text-[#FF5A36]">.</span>
                        </h1>
                        <p className="mt-1 text-xs text-gray-500">
                            Add the details you need from your attendees.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-black/5 bg-white p-4 sm:p-5">
                        <div className="mb-4 flex items-center gap-3">
                            <div className="rounded-xl bg-[#DAF7EC] p-2.5">
                                <Plus size={18} />
                            </div>
                            <div>
                                <h2 className="text-sm font-bold">
                                    {editingId ? "Edit field" : "Add a field"}
                                </h2>
                                <p className="text-[11px] text-gray-500">
                                    Configure the field attendees will fill in.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-xs font-bold">
                                    Field label
                                </label>
                                <input
                                    value={draft.label}
                                    onChange={(e) =>
                                        setDraft((previous) => ({
                                            ...previous,
                                            label: e.target.value,
                                        }))
                                    }
                                    maxLength={100}
                                    placeholder="e.g. Company name"
                                    className="w-full rounded-xl border border-black/10 px-3.5 py-3 text-sm outline-none focus:border-[#FF5A36]"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-bold">
                                    Field type
                                </label>
                                <select
                                    value={draft.fieldType}
                                    onChange={(e) =>
                                        setDraft((previous) => ({
                                            ...previous,
                                            fieldType: e.target.value as FieldType,
                                            options:
                                                e.target.value === "DROPDOWN"
                                                    ? previous.options.length
                                                        ? previous.options
                                                        : ["", ""]
                                                    : [],
                                        }))
                                    }
                                    className="w-full rounded-xl border border-black/10 bg-white px-3.5 py-3 text-sm outline-none focus:border-[#FF5A36]"
                                >
                                    {fieldTypes.map((type) => (
                                        <option key={type.value} value={type.value}>
                                            {type.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {draft.fieldType === "DROPDOWN" && (
                                <div>
                                    <div className="mb-2 flex items-center justify-between">
                                        <label className="text-xs font-bold">
                                            Dropdown options
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addOption}
                                            disabled={draft.options.length >= 20}
                                            className="text-xs font-bold text-[#FF5A36] disabled:opacity-40"
                                        >
                                            + Add option
                                        </button>
                                    </div>

                                    <div className="space-y-2">
                                        {draft.options.map((option, index) => (
                                            <div key={index} className="flex gap-2">
                                                <input
                                                    value={option}
                                                    onChange={(e) =>
                                                        updateOption(index, e.target.value)
                                                    }
                                                    placeholder={`Option ${index + 1}`}
                                                    maxLength={100}
                                                    className="min-w-0 flex-1 rounded-xl border border-black/10 px-3 py-2.5 text-sm outline-none focus:border-[#FF5A36]"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => removeOption(index)}
                                                    aria-label={`Remove option ${index + 1}`}
                                                    className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#F7F6F0] p-3">
                                <input
                                    type="checkbox"
                                    checked={draft.isRequired}
                                    onChange={(e) =>
                                        setDraft((previous) => ({
                                            ...previous,
                                            isRequired: e.target.checked,
                                        }))
                                    }
                                    className="h-4 w-4 accent-[#FF5A36]"
                                />
                                <span>
                                    <span className="block text-xs font-bold">
                                        Required field
                                    </span>
                                    <span className="block text-[10px] text-gray-500">
                                        Attendees must fill in this field.
                                    </span>
                                </span>
                            </label>

                            {error && (
                                <p role="alert" className="text-xs text-red-600">
                                    {error}
                                </p>
                            )}

                            <div className="flex gap-2">
                                {editingId && (
                                    <button
                                        type="button"
                                        onClick={resetDraft}
                                        className="flex-1 rounded-full border border-black/10 px-4 py-3 text-xs font-bold"
                                    >
                                        Cancel
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={() => void saveField()}
                                    disabled={saving}
                                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#FF5A36] px-4 py-3 text-xs font-bold text-white disabled:opacity-60"
                                >
                                    {saving ? (
                                        <Loader2 size={15} className="animate-spin" />
                                    ) : (
                                        <Save size={15} />
                                    )}
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update field"
                                            : "Add field"}
                                </button>
                            </div>
                        </div>
                    </div>

                    {success && (
                        <div
                            role="status"
                            className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-xs text-green-700"
                        >
                            <Check size={15} />
                            {success}
                        </div>
                    )}

                    {/* Existing fields */}
                    <div className="rounded-2xl border border-black/5 bg-white p-4 sm:p-5">
                        <h2 className="mb-1 text-sm font-bold">Your form fields</h2>
                        <p className="mb-4 text-[11px] text-gray-500">
                            Use the arrows to change the order.
                        </p>

                        {fields.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-black/15 px-4 py-9 text-center">
                                <ClipboardList
                                    size={28}
                                    className="mx-auto mb-3 text-gray-400"
                                />
                                <p className="text-sm font-bold">No custom fields yet</p>
                                <p className="mt-1 text-xs text-gray-500">
                                    Add your first field using the editor above.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {fields.map((field, index) => (
                                    <div
                                        key={field.id}
                                        className={`flex items-center gap-2 rounded-xl border p-3 ${editingId === field.id
                                            ? "border-[#FF5A36] bg-[#FFF7F3]"
                                            : "border-black/5"
                                            }`}
                                    >
                                        <div className="flex flex-col">
                                            <button
                                                type="button"
                                                onClick={() => void moveField(index, -1)}
                                                disabled={index === 0}
                                                aria-label="Move field up"
                                                className="p-1 text-gray-400 hover:text-black disabled:opacity-20"
                                            >
                                                <ArrowUp size={14} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => void moveField(index, 1)}
                                                disabled={index === fields.length - 1}
                                                aria-label="Move field down"
                                                className="p-1 text-gray-400 hover:text-black disabled:opacity-20"
                                            >
                                                <ArrowDown size={14} />
                                            </button>
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-bold">
                                                {field.label}
                                                {field.isRequired && (
                                                    <span className="ml-1 text-red-500">*</span>
                                                )}
                                            </p>
                                            <p className="mt-1 text-[10px] text-gray-500">
                                                {fieldTypes.find(
                                                    (type) => type.value === field.fieldType
                                                )?.label}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => startEditing(field)}
                                            className="rounded-lg px-2.5 py-2 text-[10px] font-bold text-gray-600 hover:bg-[#DAF7EC]"
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => void deleteField(field.id)}
                                            disabled={deletingId === field.id}
                                            aria-label={`Delete ${field.label}`}
                                            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                        >
                                            {deletingId === field.id ? (
                                                <Loader2 size={15} className="animate-spin" />
                                            ) : (
                                                <Trash2 size={15} />
                                            )}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* Attendee preview */}
                <section className="lg:sticky lg:top-24">
                    <div className="mb-3">
                        <h2 className="text-sm font-bold">Attendee preview</h2>
                        <p className="mt-1 text-[11px] text-gray-500">
                            This is how your registration form will appear.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-6">
                            <span className="rounded-full bg-[#DAF7EC] px-3 py-1.5 text-[10px] font-bold text-[#18734F]">
                                EVENT REGISTRATION
                            </span>
                            <h2 className="mt-4 text-2xl font-black tracking-tight">
                                Complete your registration
                            </h2>
                            <p className="mt-2 text-xs leading-relaxed text-gray-500">
                                Please provide the following information to register for
                                this event.
                            </p>
                        </div>

                        {/* Default attendee fields */}
                        <div className="space-y-4">
                            <PreviewInput label="Full name" type="text" required />
                            <PreviewInput label="Email address" type="email" required />
                            <PreviewInput label="Phone number" type="tel" />
                        </div>

                        {fields.length > 0 && (
                            <div className="my-6 border-t border-black/5 pt-5">
                                <p className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                                    Additional information
                                </p>

                                <div className="space-y-4">
                                    {fields.map((field) => (
                                        <div key={field.id}>
                                            <label className="mb-1.5 block text-xs font-bold">
                                                {field.label}
                                                {field.isRequired && (
                                                    <span className="ml-1 text-red-500">*</span>
                                                )}
                                            </label>

                                            {field.fieldType === "TEXTAREA" ? (
                                                <textarea
                                                    disabled
                                                    rows={3}
                                                    placeholder={`Enter ${field.label.toLowerCase()}`}
                                                    className="w-full rounded-xl border border-black/10 bg-white px-3.5 py-3 text-xs"
                                                />
                                            ) : field.fieldType === "DROPDOWN" ? (
                                                <select
                                                    disabled
                                                    defaultValue=""
                                                    className="w-full rounded-xl border border-black/10 bg-white px-3.5 py-3 text-xs"
                                                >
                                                    <option value="">Select an option</option>
                                                    {(field.options ?? []).map((option, index) => (
                                                        <option key={index}>{option}</option>
                                                    ))}
                                                </select>
                                            ) : field.fieldType === "CHECKBOX" ? (
                                                <label className="flex items-center gap-2 text-xs text-gray-600">
                                                    <input type="checkbox" disabled />
                                                    {field.label}
                                                </label>
                                            ) : (
                                                <input
                                                    disabled
                                                    type={
                                                        field.fieldType === "EMAIL"
                                                            ? "email"
                                                            : field.fieldType === "NUMBER"
                                                                ? "number"
                                                                : "text"
                                                    }
                                                    placeholder={`Enter ${field.label.toLowerCase()}`}
                                                    className="w-full rounded-xl border border-black/10 bg-white px-3.5 py-3 text-xs"
                                                />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <button
                            type="button"
                            disabled
                            className="mt-6 w-full rounded-full bg-[#FF5A36] px-5 py-3.5 text-xs font-bold text-white opacity-90"
                        >
                            Complete registration
                        </button>

                        <p className="mt-4 text-center text-[10px] text-gray-400">
                            Powered by EventFlow
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}

function PreviewInput({
    label,
    type,
    required = false,
}: {
    label: string;
    type: string;
    required?: boolean;
}) {
    return (
        <div>
            <label className="mb-1.5 block text-xs font-bold">
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>
            <input
                disabled
                type={type}
                placeholder={`Enter your ${label.toLowerCase()}`}
                className="w-full rounded-xl border border-black/10 bg-white px-3.5 py-3 text-xs"
            />
        </div>
    );
}
