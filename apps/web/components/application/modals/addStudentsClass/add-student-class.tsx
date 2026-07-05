"use client"

import { useState } from "react"
import Link from "next/link"
import {
    Sparkles,
    UserPlus,
    ArrowLeft,
    Send,
} from "lucide-react"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Field, FieldLabel } from "@workspace/ui/components/field"

import { useModalStore } from "@/store/modal-store"
import { externalLinks } from "@/lib/links"
import MethodChoice from "./MethodChoice"
import ManualMethod from "./manual-method"
import AgentMethod from "./agent-method"

type Step = "method" | "manual" | "agent"

export function AddStudentClassModal() {
    const { type, data, close } = useModalStore()

    const [step, setStep] = useState<Step>("method")

    return (
        <Dialog
            open={type === "add-student-class"}
            onOpenChange={(open) => {
                if (!open) {
                    setStep("method")
                    close()
                }
            }}
        >
            <DialogContent className="sm:max-w-xl">

                {step === "method" && (
                    <MethodChoice
                        setStep={setStep}
                        data={{
                            className: data?.className || ""
                        }}
                    />
                )}

                {step === "manual" && (
                    <ManualMethod setStep={setStep} />
                )}

                {step === "agent" && (
                    <AgentMethod setStep={setStep} />
                )}

            </DialogContent>
        </Dialog>
    )
}