import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import type { BillingInvoice, BillingPlan, PlanSummary } from "@/types/billing"

export function useSubscription() {
    return useQuery({ queryKey: ["billing", "subscription"], queryFn: () => apiClient.get<PlanSummary>("/billing/subscription") })
}

export function useBillingPlans() {
    return useQuery({ queryKey: ["billing", "plans"], queryFn: () => apiClient.get<BillingPlan[]>("/billing/plans") })
}

export function useBillingInvoices() {
    return useQuery({ queryKey: ["billing", "invoices"], queryFn: () => apiClient.get<BillingInvoice[]>("/billing/invoices") })
}
