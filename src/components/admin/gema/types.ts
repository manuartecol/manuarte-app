/** Estado de una conversación. Cada una cae en uno solo. */
export type ConversationState = 'ai' | 'human' | 'unanswered' | 'inactive';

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
	human: number;
	unanswered: number;
	inactive: number;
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
	ai: { label: 'Resuelta por Gema', tagColor: 'green' },
	human: { label: 'Pasó a un vendedor', tagColor: 'blue' },
	unanswered: { label: 'Sin responder', tagColor: 'red' },
	inactive: { label: 'Gema no activa', tagColor: 'default' }
};
