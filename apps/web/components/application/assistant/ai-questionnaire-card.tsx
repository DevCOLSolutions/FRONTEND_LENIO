"use client"

import type { FormEvent } from "react"
import { CircleHelp, CircleCheck, CircleX } from "lucide-react"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@workspace/ui/components/questionnaire"
import { Marker, MarkerContent, MarkerIcon } from "@workspace/ui/components/marker"
import { Spinner } from "@workspace/ui/components/spinner"
import { readQuestionnaireAnswer } from "@/lib/ai/questionnaire"
import type { AiQuestionnaire, AiQuestionnaireAnswer } from "@/types/ai"

interface Props {
  questionnaire: AiQuestionnaire
  /** Se está enviando la respuesta al servidor. */
  submitting?: boolean
  errorMessage?: string | null
  onSubmit: (answer: AiQuestionnaireAnswer) => void
}

/** Preguntas de IA de Lenio cuando le falta un dato: una a la vez, con opciones y, si hace falta, una respuesta escrita. */
export function AiQuestionnaireCard({ questionnaire, submitting, errorMessage, onSubmit }: Props) {
  const status = questionnaire.status ?? "pending"

  if (status !== "pending") {
    return (
      <div className="w-full rounded-lg border border-border bg-card p-3 text-sm">
        <Marker>
          <MarkerIcon>{status === "answered" ? <CircleCheck className="text-primary" /> : <CircleX />}</MarkerIcon>
          <MarkerContent>
            {status === "answered" && "Respondiste nuestras preguntas."}
            {status === "skipped" && "Saltaste las preguntas."}
            {status === "expired" && "Estas preguntas vencieron. Vuelve a pedírselo a IA de Lenio."}
          </MarkerContent>
        </Marker>
        {status === "answered" && questionnaire.answerSummary && questionnaire.answerSummary.length > 0 && (
          <ul className="mt-2 flex flex-col gap-0.5 pl-6 text-muted-foreground">
            {questionnaire.answerSummary.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(readQuestionnaireAnswer(questionnaire, new FormData(event.currentTarget)))
  }

  return (
    <div className="w-full rounded-lg border border-border bg-card p-3 text-sm">
      <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <CircleHelp className="size-4" aria-hidden />
        {questionnaire.title ?? "Necesitamos un dato"}
      </div>
      <Questionnaire className="gap-3" items={questionnaire.items.map((i) => ({ name: i.name, required: i.required, choices: i.choices.map((c) => ({ value: c.value })) }))} onSubmit={handleSubmit}>
        <QuestionnaireProgress render={(props, state) => <div {...props}>{state.total > 1 ? `Pregunta ${state.current} de ${state.total}` : null}</div>} />
        {questionnaire.items.map((item) => (
          <QuestionnaireItem key={item.name} name={item.name} required={item.required} multiple={item.multiple} className="gap-2.5">
            <QuestionnaireTitle>{item.prompt}</QuestionnaireTitle>
            {item.description && <QuestionnaireDescription>{item.description}</QuestionnaireDescription>}
            <QuestionnaireChoices>
              {item.choices.map((choice) => (
                <QuestionnaireChoice key={choice.value} value={choice.value} className="min-h-10 py-2">
                  <span className="font-medium">{choice.label}</span>
                  {choice.description && <span className="text-muted-foreground">{choice.description}</span>}
                </QuestionnaireChoice>
              ))}
              {item.input && <QuestionnaireInput aria-label={item.input.label} placeholder={item.input.placeholder ?? item.input.label} />}
            </QuestionnaireChoices>
            <QuestionnaireError>{item.required ? "Elige una respuesta para continuar." : "Elige una respuesta o salta esta pregunta."}</QuestionnaireError>
          </QuestionnaireItem>
        ))}
        {errorMessage && (
          <p role="alert" className="text-destructive">
            {errorMessage}
          </p>
        )}
        <QuestionnaireActions>
          <QuestionnairePrevious>Anterior</QuestionnairePrevious>
          <QuestionnaireSkip>Saltar</QuestionnaireSkip>
          <QuestionnaireNext>Siguiente</QuestionnaireNext>
          <QuestionnaireSubmit disabled={submitting}>
            {submitting && <Spinner />}
            Continuar
          </QuestionnaireSubmit>
        </QuestionnaireActions>
      </Questionnaire>
    </div>
  )
}
