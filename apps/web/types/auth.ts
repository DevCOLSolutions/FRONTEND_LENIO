/**
 * Respuesta devuelta tras autenticación exitosa (Login Password, Verify OTP, Refresh Token).
 */
export interface AuthResponse {
    accessToken: string
    refreshToken: string
    expiresAtUtc: string
    publicId: string
    email: string
    firstName: string
    lastName: string
    isOnboarded: boolean
    primaryWorkspaceId?: string | null
}

/**
 * Payload para iniciar sesión con contraseña.
 */
export interface LoginPasswordDto {
    email: string
    password: string
}

/**
 * Payload para solicitar código OTP (passwordless o registro).
 */
export interface RequestOtpDto {
    email: string
}

/**
 * Respuesta a la solicitud de código OTP.
 */
export interface RequestOtpResponse {
    message: string
    email: string
}

/**
 * Payload para verificar código OTP.
 */
export interface VerifyOtpDto {
    email: string
    code: string
}

/**
 * Payload para completar el onboarding del usuario.
 */
export interface CompleteOnboardingDto {
    firstName: string
    lastName: string
    country: string
    password?: string
}

/**
 * Respuesta al completar onboarding o actualizar perfil.
 */
export interface CompleteOnboardingResponse {
    publicId: string
    email: string
    firstName: string
    lastName: string
    isOnboarded: boolean
    primaryWorkspaceId?: string | null
}

/**
 * Representa un correo electrónico vinculado a la cuenta del usuario.
 */
export interface LinkedEmail {
    id: string
    email: string
    isPrimary: boolean
    isVerified: boolean
    createdAtUtc: string
}

/**
 * Payload para solicitar vinculación de correo secundario.
 */
export interface LinkEmailRequestDto {
    email: string
}

/**
 * Payload para verificar y confirmar la vinculación de correo secundario.
 */
export interface LinkEmailVerifyDto {
    email: string
    code: string
}

/**
 * Respuesta al cerrar sesión.
 */
export interface LogoutResponse {
    message: string
}
