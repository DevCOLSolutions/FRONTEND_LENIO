"use client"

import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@workspace/ui/components/input-otp"

const SLOT_CLASS = "*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl"

interface OtpCodeInputProps {
    id?: string
    value: string
    onChange: (value: string) => void
    autoFocus?: boolean
}

/** Campo de código de 6 dígitos (3 + 3) usado en los pasos de verificación. */
export function OtpCodeInput({ id, value, onChange, autoFocus }: OtpCodeInputProps) {
    return (
        <div className="flex w-full items-center justify-center">
            <InputOTP id={id} maxLength={6} value={value} onChange={onChange} autoFocus={autoFocus}>
                <InputOTPGroup className={SLOT_CLASS}>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                </InputOTPGroup>
                <InputOTPSeparator className="mx-2" />
                <InputOTPGroup className={SLOT_CLASS}>
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                </InputOTPGroup>
            </InputOTP>
        </div>
    )
}
