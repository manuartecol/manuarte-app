import { ENV } from '@/config/env';
import { axiosPrivate } from './axios';
import {
	ConversationMessage,
	ConversationStats,
	ConversationSummary,
	DateRange,
	FailedDelivery,
	StateFilter,
	UnansweredQuestion
} from '@/components/admin/gema/types';

const { API } = ENV;

/**
 * A diferencia de otros servicios, estos no atrapan los errores: el panel debe
 * distinguir "sin datos" de "no se pudo cargar", y con un `undefined` silencioso
 * un fallo se vería como un día sin conversaciones.
 */
export const gemaServices = {
	getStats: async (range: DateRange) => {
		const res = await axiosPrivate.get(`${API.WHATSAPP_CONVERSATIONS}/stats`, {
			params: range
		});
		return res.data.stats as ConversationStats;
	},

	getConversations: async (
		params: DateRange & {
			state: StateFilter;
			search: string;
			page: number;
			pageSize: number;
		}
	) => {
		const res = await axiosPrivate.get(API.WHATSAPP_CONVERSATIONS, {
			params
		});
		return res.data as {
			conversations: ConversationSummary[];
			total: number;
		};
	},

	getMessages: async (
		botPhoneNumberId: string,
		phoneNumber: string,
		before?: string
	) => {
		const res = await axiosPrivate.get(
			`${API.WHATSAPP_CONVERSATIONS}/${botPhoneNumberId}/${phoneNumber}`,
			{ params: before ? { before } : undefined }
		);
		return res.data as { messages: ConversationMessage[]; hasMore: boolean };
	},

	getUnansweredQuestions: async (range: DateRange) => {
		const res = await axiosPrivate.get(
			`${API.WHATSAPP_CONVERSATIONS}/unanswered-questions`,
			{ params: range }
		);
		return res.data.questions as UnansweredQuestion[];
	},

	getFailedDeliveries: async (range: DateRange) => {
		const res = await axiosPrivate.get(
			`${API.WHATSAPP_CONVERSATIONS}/failed-deliveries`,
			{ params: range }
		);
		return res.data.deliveries as FailedDelivery[];
	}
};

/** Mensaje para el usuario a partir de un error de la API. */
export const gemaErrorMessage = (error: unknown): string => {
	const res = (error as { response?: { status?: number; data?: any } })
		?.response;
	if (res?.data?.message) return res.data.message;
	if (res?.status === 403) return 'No tiene permisos para ver este panel';
	return 'No se pudieron cargar los datos. Intente de nuevo.';
};
