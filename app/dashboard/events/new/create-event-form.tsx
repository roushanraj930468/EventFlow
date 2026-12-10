
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    Controller,
    useForm,
    useWatch,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    Check,
    Clock3,
    Globe2,
    Loader2,
    MapPin,
    Monitor,
    Sparkles,
} from "lucide-react";
import { CreateEventInput, createEventSchema } from "@/lib/validations/events";



const inputClass =
    "w-full rounded-xl border border-black/10 bg-white px-3.5 py-3 text-sm text-[#171717] outline-none transition placeholder:text-gray-400 focus:border-[#FF5A36] focus:ring-2 focus:ring-[#FF5A36]/10";

const labelClass =
    "mb-1.5 block text-xs font-bold text-[#333333]";

export default function CreateEventForm() {
    const router = useRouter();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [apiError, setApiError] = useState("");

    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<CreateEventInput>({
        resolver: zodResolver(createEventSchema),
        defaultValues: {
            title: "",
            description: "",
            category: "",
            eventDate: "",
            startTime: "",
            endTime: "",
            venue: "",
            location: "",
            isOnline: false,
        },
    });
    const values = useWatch({
        control,
    });

    const isOnline = values.isOnline;

    const onSubmit = async (data: CreateEventInput) => {
        try {
            setIsSubmitting(true);
            setApiError("");

            const response = await fetch("/api/events", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok) {
                setApiError(
                    result.message || "Unable to create your event."
                );
                return;
            }

            router.push(`/dashboard/events/${result.event.id}/builder`);
            router.refresh();
        } catch {
            setApiError(
                "Something went wrong. Please check your connection and try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_310px] lg:gap-6"
        >
            {/* Main Form */}
            <div className="space-y-5">

                {/* Basic Information */}
                <section className="rounded-2xl border border-black/5 bg-white p-4 sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DAF7EC]">
                            <Sparkles size={19} />
                        </div>

                        <div>
                            <h2 className="text-base font-bold">
                                Basic information
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Tell people what your event is about.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4">

                        {/* Event Name */}
                        <div>
                            <label htmlFor="title" className={labelClass}>
                                Event name <span className="text-[#FF5A36]">*</span>
                            </label>

                            <input
                                id="title"
                                {...register("title")}
                                placeholder="e.g. React Developer Conference 2026"
                                className={inputClass}
                            />

                            {errors.title && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.title.message}
                                </p>
                            )}
                        </div>

                        {/* Description */}
                        <div>
                            <label htmlFor="description" className={labelClass}>
                                Event description
                            </label>

                            <textarea
                                id="description"
                                {...register("description")}
                                rows={4}
                                maxLength={2000}
                                placeholder="Describe what attendees can expect from your event..."
                                className={`${inputClass} resize-y`}
                            />

                            <div className="mt-1 flex justify-between text-[11px] text-gray-400">
                                <span>
                                    A short introduction about your event.
                                </span>
                                <span>
                                    {values.description?.length || 0}/2000
                                </span>
                            </div>

                            {errors.description && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.description.message}
                                </p>
                            )}
                        </div>

                        {/* Category */}
                        <div>
                            <label htmlFor="category" className={labelClass}>
                                Event category
                            </label>

                            <select
                                id="category"
                                {...register("category")}
                                className={inputClass}
                            >
                                <option value="">Select a category</option>
                                <option value="Technology">Technology</option>
                                <option value="Business">Business</option>
                                <option value="Education">Education</option>
                                <option value="Workshop">Workshop</option>
                                <option value="Conference">Conference</option>
                                <option value="Networking">Networking</option>
                                <option value="Entertainment">Entertainment</option>
                                <option value="Other">Other</option>
                            </select>

                            {errors.category && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.category.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Date and Time */}
                <section className="rounded-2xl border border-black/5 bg-white p-4 sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8FF78]">
                            <CalendarDays size={19} />
                        </div>

                        <div>
                            <h2 className="text-base font-bold">
                                Date and time
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-500">
                                When will your event take place?
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        <div className="sm:col-span-2">
                            <label htmlFor="eventDate" className={labelClass}>
                                Event date <span className="text-[#FF5A36]">*</span>
                            </label>

                            <input
                                id="eventDate"
                                type="date"
                                {...register("eventDate")}
                                className={inputClass}
                            />

                            {errors.eventDate && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.eventDate.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="startTime" className={labelClass}>
                                Start time
                            </label>

                            <input
                                id="startTime"
                                type="time"
                                {...register("startTime")}
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label htmlFor="endTime" className={labelClass}>
                                End time
                            </label>

                            <input
                                id="endTime"
                                type="time"
                                {...register("endTime")}
                                className={inputClass}
                            />

                            {errors.endTime && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.endTime.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Location */}
                <section className="rounded-2xl border border-black/5 bg-white p-4 sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFE2D9]">
                            <MapPin size={19} />
                        </div>

                        <div>
                            <h2 className="text-base font-bold">
                                Event location
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Where will your event happen?
                            </p>
                        </div>
                    </div>

                    {/* Online / Offline Toggle */}
                    <Controller
                        name="isOnline"
                        control={control}
                        render={({ field }) => (
                            <div className="mb-4 grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => field.onChange(false)}
                                    className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${!field.value
                                        ? "border-[#FF5A36] bg-[#FFF1EC] text-[#171717]"
                                        : "border-black/10 bg-white text-gray-500 hover:bg-gray-50"
                                        }`}
                                >
                                    <MapPin size={17} />
                                    Offline
                                    {!field.value && <Check size={15} />}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => field.onChange(true)}
                                    className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${field.value
                                        ? "border-[#FF5A36] bg-[#FFF1EC] text-[#171717]"
                                        : "border-black/10 bg-white text-gray-500 hover:bg-gray-50"
                                        }`}
                                >
                                    <Globe2 size={17} />
                                    Online
                                    {field.value && <Check size={15} />}
                                </button>
                            </div>
                        )}
                    />

                    {isOnline ? (
                        <div className="flex items-start gap-3 rounded-xl bg-[#DAF7EC] p-4">
                            <Monitor size={20} className="mt-0.5 shrink-0" />
                            <div>
                                <p className="text-sm font-bold">
                                    Online event
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-gray-600">
                                    You can add your meeting or streaming link when
                                    configuring your event details.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="venue" className={labelClass}>
                                    Venue name <span className="text-[#FF5A36]">*</span>
                                </label>

                                <input
                                    id="venue"
                                    {...register("venue")}
                                    placeholder="e.g. India Expo Centre"
                                    className={inputClass}
                                />

                                {errors.venue && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.venue.message}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="location" className={labelClass}>
                                    Full location <span className="text-[#FF5A36]">*</span>
                                </label>

                                <input
                                    id="location"
                                    {...register("location")}
                                    placeholder="e.g. Greater Noida, Uttar Pradesh"
                                    className={inputClass}
                                />

                                {errors.location && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.location.message}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </section>

                {/* API Error */}
                {apiError && (
                    <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                    >
                        {apiError}
                    </div>
                )}

                {/* Form Actions */}
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-white"
                    >
                        <ArrowLeft size={16} />
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF5A36] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#e94a28] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 size={17} className="animate-spin" />
                                Creating event...
                            </>
                        ) : (
                            <>
                                Create event
                                <ArrowRight size={17} />
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Right Sidebar - Preview */}
            <aside className="space-y-4 lg:sticky lg:top-20">

                {/* Preview Card */}
                <section className="overflow-hidden rounded-2xl border border-black/5 bg-white">
                    <div className="flex items-center justify-between border-b border-black/5 px-4 py-3">
                        <h2 className="text-sm font-bold">Event preview</h2>

                        <span className="rounded-full bg-[#FFF2D5] px-2.5 py-1 text-[10px] font-bold text-[#946200]">
                            Draft
                        </span>
                    </div>

                    <div className="bg-[#DAF7EC] p-5">
                        <div className="mb-4 flex h-24 items-center justify-center rounded-xl border border-dashed border-black/15 bg-white/40">
                            <div className="text-center">
                                <CalendarDays
                                    size={23}
                                    className="mx-auto mb-1 text-gray-500"
                                />
                                <p className="text-[10px] text-gray-500">
                                    Event banner preview
                                </p>
                            </div>
                        </div>

                        <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                            Your upcoming event
                        </p>

                        <h3 className="wrap-break-word text-lg font-black leading-tight">
                            {values.title || "Your event name"}
                        </h3>

                        <p className="mt-2 line-clamp-3 wrap-break-word text-xs leading-relaxed text-gray-600">
                            {values.description || "Your event description will appear here."}
                        </p>
                    </div>

                    <div className="space-y-3 p-4">
                        <div className="flex items-center gap-3 text-xs text-gray-600">
                            <CalendarDays size={16} className="shrink-0 text-[#FF5A36]" />
                            <span>
                                {values.eventDate
                                    ? new Date(
                                        `${values.eventDate}T00:00:00`
                                    ).toLocaleDateString("en-IN", {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                    })
                                    : "Event date"}
                            </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-gray-600">
                            <Clock3 size={16} className="shrink-0 text-[#FF5A36]" />
                            <span>
                                {values.startTime || "Start time"}
                                {values.endTime ? ` – ${values.endTime}` : ""}
                            </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-gray-600">
                            {isOnline ? (
                                <Globe2 size={16} className="shrink-0 text-[#FF5A36]" />
                            ) : (
                                <MapPin size={16} className="shrink-0 text-[#FF5A36]" />
                            )}

                            <span className="wrap-break-word">
                                {isOnline
                                    ? "Online event"
                                    : values.location || "Event location"}
                            </span>
                        </div>

                        {values.category && (
                            <div>
                                <span className="inline-flex rounded-full bg-[#E8FF78] px-3 py-1 text-[10px] font-bold">
                                    {values.category}
                                </span>
                            </div>
                        )}
                    </div>
                </section>

                {/* Information Card */}
                <section className="rounded-2xl border border-black/5 bg-white p-4">
                    <div className="mb-2 flex items-center gap-2">
                        <Sparkles size={17} className="text-[#FF5A36]" />
                        <h3 className="text-sm font-bold">
                            What happens next?
                        </h3>
                    </div>

                    <div className="space-y-3">
                        {[
                            "Customize your event landing page",
                            "Build your registration form",
                            "Add ticket categories",
                            "Publish your event",
                        ].map((item, index) => (
                            <div key={item} className="flex items-start gap-2.5">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DAF7EC] text-[10px] font-bold">
                                    {index + 1}
                                </span>

                                <p className="text-xs leading-relaxed text-gray-600">
                                    {item}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            </aside>
        </form>
    );
}
