"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Sparkles, Check } from "lucide-react";
import { MobileShell } from "@/components/ui/mobile-shell";
import { PageHeader } from "@/components/ui/page-header";
import { PhotoUpload } from "@/components/host/photo-upload";
import { ListingForm } from "@/components/host/listing-form";
import { ListingPreview } from "@/components/host/listing-preview";
import type { PropertyType } from "@/domains/accommodation/schema";
import { cn } from "@/lib/utils";

type Step = "photos" | "details" | "generate" | "preview" | "published";

const STEPS: { key: Step; label: string }[] = [
  { key: "photos", label: "Photos" },
  { key: "details", label: "Details" },
  { key: "generate", label: "Generate" },
  { key: "preview", label: "Preview" },
];

export default function HostPage() {
  const [step, setStep] = useState<Step>("photos");
  const [photos, setPhotos] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    neighborhood: "",
    propertyType: "apartment" as PropertyType,
    bedrooms: 1,
    bathrooms: 1,
    maxGuests: 2,
    amenities: ["WiFi"],
    basePrice: 150,
  });
  const [generated, setGenerated] = useState<{
    title: string;
    description: string;
    suggestedAmenities: string[];
    suggestedPrice: number;
  } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const stepIndex = STEPS.findIndex((s) => s.key === step);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, photoCount: photos.length }),
      });
      const result = await res.json();
      if (result.data) {
        setGenerated(result.data);
        setStep("preview");
      }
    } catch (error) {
      console.error("Generate failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePublish = () => {
    // In a full implementation, this would POST to the SQLite DB
    setStep("published");
  };

  const canProceed = () => {
    switch (step) {
      case "photos": return true; // photos optional
      case "details": return formData.neighborhood && formData.basePrice > 0;
      case "generate": return true;
      case "preview": return generated !== null;
      default: return false;
    }
  };

  const goNext = () => {
    if (step === "details") {
      handleGenerate();
      setStep("generate");
      return;
    }
    const nextStep = STEPS[stepIndex + 1];
    if (nextStep) setStep(nextStep.key);
  };

  const goBack = () => {
    const prevStep = STEPS[stepIndex - 1];
    if (prevStep) setStep(prevStep.key);
  };

  return (
    <MobileShell>
      <PageHeader title="List Your Space" showBack />

      <div className="px-4 py-4 space-y-6">
        {/* Progress */}
        {step !== "published" && (
          <div className="flex items-center gap-1">
            {STEPS.map((s, i) => (
              <div key={s.key} className="flex-1 flex items-center gap-1">
                <div
                  className={cn(
                    "h-1 flex-1 rounded-full transition-colors",
                    i <= stepIndex ? "bg-moss" : "bg-sand"
                  )}
                />
              </div>
            ))}
          </div>
        )}

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {step === "photos" && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-charcoal">Add Photos</h2>
                  <p className="text-sm text-stone">Show off your space. Photos help guests choose.</p>
                </div>
                <PhotoUpload photos={photos} onPhotosChange={setPhotos} />
              </div>
            )}

            {step === "details" && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-charcoal">Property Details</h2>
                  <p className="text-sm text-stone">Tell us about your space.</p>
                </div>
                <ListingForm data={formData} onChange={setFormData} />
              </div>
            )}

            {step === "generate" && (
              <div className="flex flex-col items-center justify-center py-16 space-y-4">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="h-10 w-10 text-moss" />
                </motion.div>
                <p className="text-sm text-stone">
                  {isGenerating ? "AI is crafting your listing..." : "Ready to generate!"}
                </p>
              </div>
            )}

            {step === "preview" && generated && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-charcoal">Preview Your Listing</h2>
                  <p className="text-sm text-stone">Review and edit before publishing.</p>
                </div>
                <ListingPreview
                  title={generated.title}
                  description={generated.description}
                  propertyType={formData.propertyType}
                  bedrooms={formData.bedrooms}
                  bathrooms={formData.bathrooms}
                  maxGuests={formData.maxGuests}
                  amenities={generated.suggestedAmenities}
                  basePrice={generated.suggestedPrice}
                  neighborhood={formData.neighborhood}
                  photos={photos}
                />
              </div>
            )}

            {step === "published" && (
              <div className="flex flex-col items-center justify-center py-16 space-y-4 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", damping: 10 }}
                  className="w-16 h-16 rounded-full bg-sage/20 flex items-center justify-center"
                >
                  <Check className="h-8 w-8 text-moss" />
                </motion.div>
                <h2 className="text-xl font-semibold text-charcoal">Listing Published!</h2>
                <p className="text-sm text-stone max-w-[240px]">
                  Your space is now visible to World Cup guests. You&apos;ll receive inquiries via the app.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation buttons */}
        {step !== "published" && step !== "generate" && (
          <div className="flex items-center gap-3 pt-4">
            {stepIndex > 0 && (
              <button
                onClick={goBack}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-sand text-sm text-charcoal hover:bg-cream transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            )}
            <button
              onClick={step === "preview" ? handlePublish : goNext}
              disabled={!canProceed()}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
                canProceed()
                  ? "bg-moss text-white hover:bg-moss/90"
                  : "bg-sand text-stone cursor-not-allowed"
              )}
            >
              {step === "preview" ? "Publish Listing" : "Continue"}
              {step !== "preview" && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        )}
      </div>
    </MobileShell>
  );
}
