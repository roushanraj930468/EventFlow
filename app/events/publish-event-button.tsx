
"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Loader2, Globe, EyeOff } from "lucide-react";

export default function PublishEventButton({
    eventId,
    initialPublished,
    slug,
}: {
    eventId: string;
    initialPublished: boolean;
    slug: string;
}) {
    const [isPublished, setIsPublished] = useState(initialPublished);
    const [loading, setLoading] = useState(false);
    const [publicUrl, setPublicUrl] = useState(
        initialPublished ? `/events/${slug}` : ""
    );
    const [error, setError] = useState("");

    const togglePublish = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `/api/events/${eventId}/publish`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        isPublished: !isPublished,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to update event.");
            }

            setIsPublished(result.event.isPublished);
            setPublicUrl(result.publicUrl || "");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-start gap-2">
            <button
                type="button"
                onClick={() => void togglePublish()}
                disabled={loading}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold disabled:opacity-50 ${isPublished
                        ? "bg-red-50 text-red-600 hover:bg-red-100"
                        : "bg-[#DAF7EC] text-[#18734F] hover:bg-[#c4efdf]"
                    }`}
            >
                {loading ? (
                    <Loader2 size={14} className="animate-spin" />
                ) : isPublished ? (
                    <EyeOff size={14} />
                ) : (
                    <Globe size={14} />
                )}

                {loading
                    ? "Please wait..."
                    : isPublished
                        ? "Unpublish"
                        : "Publish"}
            </button>

            {isPublished && publicUrl && (
                <Link
                    href={publicUrl}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 hover:underline"
                >
                    View public page
                    <ExternalLink size={11} />
                </Link>
            )}

            {error && (
                <p role="alert" className="max-w-48 text-[10px] text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
}
