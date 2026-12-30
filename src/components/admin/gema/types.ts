/** Quién lleva la conversación ahora. Cada una cae en un solo estado. */
export type ConversationState = 'ai' | 'handed_off' | 'human' | 'unanswered';

export type StateFilter = ConversationState | 'all';

export type MessageSource = 'customer' | 'ai' | 'human' | null;

export interface DateRange {
	from: string;
	to: string;
}

export interface ConversationSummary {
	botPhoneNumberId: string;
	lineIsoCode: 'CO' | 'EC' | null;
	phoneNumber: string;
	customerName: string | null;
	lastMessageAt: string;
	lastMessageText: string;
	lastMessageSource: MessageSource;
	customerCount: number;
	aiCount: number;
	humanCount: number;
	documentCount: number;
	/** Desde cuándo espera el cliente. Solo en `unanswered`. */
	waitingSince: string | null;
	state: ConversationState;
}

export interface ConversationMessage {
	id: string;
	direction: 'inbound' | 'outbound';
	source: MessageSource;
	text: string;
	intent: string | null;
	createdDate: string;
}

export interface ConversationStats {
	conversations: number;
	ai: number;
	handed_off: number;
	human: number;
	unanswered: number;
	unansweredQuestions: number;
	failedDeliveries: number;
}

export interface UnansweredQuestion {
	id: string;
	phoneNumber: string;
	rawText: string;
	queryType: 'product_search' | 'general_question';
	createdDate: string;
}

export interface FailedDelivery {
	id: string;
	phoneNumber: string | null;
	code: string;
	errorMessage: string;
	createdDate: string;
}

/** Texto y color de cada estado, compartidos por tarjetas, filtro y tabla. */
export const STATE_META: Record<
	ConversationState,
	{ label: string; tagColor: string }
> = {
	unanswered: { label: 'Esperando respuesta', tagColor: 'red' },
	ai: { label: 'Con Gema', tagColor: 'green' },
	handed_off: { label: 'Pasó a un vendedor', tagColor: 'purple' },
	human: { label: 'Con vendedor', tagColor: 'blue' }
};

/** Cada cuánto se actualiza el panel solo. */
export const REFRESH_MS = 60 * 1000;
