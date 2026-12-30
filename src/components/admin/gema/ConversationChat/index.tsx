'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Alert, Button, Drawer, Empty, Spin, Tag } from 'antd';
import dayjs from 'dayjs';
import { useMediaQuery } from 'react-responsive';
import { gemaErrorMessage, gemaServices } from '@/services/gemaServices';
import useAutoRefresh from '@/hooks/useAutoRefresh';
import { ConversationMessage, ConversationSummary, REFRESH_MS } from '../types';

/**
 * Lo que entra es del cliente; lo que sale lo escribió Gema o una persona.
 * `source` falta en registros antiguos: se deduce por la dirección.
 */
const senderOf = (m: ConversationMessage) =>
	m.source ?? (m.direction === 'inbound' ? 'customer' : 'ai');

const BUBBLE: Record<
	'customer' | 'ai' | 'human',
	// tag: color de la etiqueta, igual al de los estados de la lista (Gema verde,
	// vendedor azul). El cliente no lleva etiqueta de color.
	{ label: string; side: string; color: string; tag?: string }
> = {
	customer: { label: 'Cliente', side: 'justify-start', color: 'bg-gray-100' },
	ai: {
		label: 'Gema',
		side: 'justify-end',
		color: 'bg-emerald-50',
		tag: 'green'
	},
	human: {
		label: 'Vendedor',
		side: 'justify-end',
		color: 'bg-sky-50',
		tag: 'blue'
	}
};

/** Notas para los mensajes que Gema no respondió a propósito. */
const INTENT_NOTE: Record<string, string> = {
	'skipped:paused': 'Gema en pausa: lo atiende un vendedor',
	'skipped:allowlist': 'Gema no activa para este número',
	'skipped:off_hours': 'Fuera de horario: Gema no responde',
	'skipped:no_reply': 'No espera respuesta',
	staff_pending: 'Queda para un vendedor',
	'test_command:resume': 'Comando de prueba: reactiva a Gema',
	human_document: 'Enviado desde el panel'
};

/** Distancia al final, en px, en la que se considera que se está leyendo lo último. */
const NEAR_BOTTOM_PX = 80;

/**
 * Suma los mensajes nuevos a los que ya se ven, sin quitar los anteriores que se
 * hayan cargado. Si llegaron tantos que no se tocan, quedan solo los recientes.
 */
const mergeLatest = (
	current: ConversationMessage[],
	latest: ConversationMessage[]
) => {
	const start = latest.length
		? current.findIndex(m => m.id === latest[0].id)
		: -1;
	return start === -1 ? null : [...current.slice(0, start), ...latest];
};

/**
 * Muestra en negrita el `*texto*` de WhatsApp, como lo ve el cliente. Se
 * construyen elementos de React, no HTML, así que el texto del cliente nunca se
 * interpreta como marcado.
 */
const renderWhatsAppText = (text: string) =>
	text
		.split(/(\*[^*\n]+\*)/g)
		.map((part, i) =>
			/^\*[^*\n]+\*$/.test(part) ? (
				<strong key={i}>{part.slice(1, -1)}</strong>
			) : (
				part
			)
		);

interface ConversationChatProps {
	conversation: ConversationSummary | null;
	onClose: () => void;
}

/**
 * Conversación completa, sin el filtro de fechas de la lista: un traspaso de
 * ayer es el contexto de lo que el cliente escribe hoy. Carga primero los
 * mensajes más recientes y deja pedir los anteriores.
 */
const ConversationChat = ({ conversation, onClose }: ConversationChatProps) => {
	const [messages, setMessages] = useState<ConversationMessage[]>([]);
	const [hasMore, setHasMore] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingMore, setIsLoadingMore] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const isMobile = useMediaQuery({ query: '(max-width: 640px)' });
	// Al abrir, el chat se ve desde el final, como en WhatsApp. Al cargar los
	// anteriores, se conserva lo que el usuario estaba leyendo.
	const bottomRef = useRef<HTMLDivElement>(null);
	const scrollAction = useRef<
		{ kind: 'bottom' } | { kind: 'keep'; prevHeight: number } | null
	>(null);

	// Para descartar una actualización que llega cuando ya se abrió otro chat.
	const openedRef = useRef(conversation);
	openedRef.current = conversation;

	const scrollBody = () =>
		bottomRef.current?.closest('.ant-drawer-body') as HTMLElement | null;

	useLayoutEffect(() => {
		const action = scrollAction.current;
		const body = scrollBody();
		if (!action || !body) return;
		scrollAction.current = null;
		body.scrollTop =
			action.kind === 'bottom'
				? body.scrollHeight
				: body.scrollHeight - action.prevHeight;
	}, [messages, isLoading]);

	useEffect(() => {
		if (!conversation) return;
		let cancelled = false;

		setIsLoading(true);
		setError(null);
		setMessages([]);
		setHasMore(false);
		gemaServices
			.getMessages(conversation.botPhoneNumberId, conversation.phoneNumber)
			.then(data => {
				if (cancelled) return;
				scrollAction.current = { kind: 'bottom' };
				setMessages(data.messages);
				setHasMore(data.hasMore);
			})
			.catch(err => !cancelled && setError(gemaErrorMessage(err)))
			.finally(() => !cancelled && setIsLoading(false));

		return () => {
			cancelled = true;
		};
	}, [conversation]);

	const refresh = async () => {
		if (!conversation || isLoading || isLoadingMore) return;
		const opened = conversation;
		try {
			const data = await gemaServices.getMessages(
				opened.botPhoneNumberId,
				opened.phoneNumber
			);
			if (openedRef.current !== opened) return;
			const body = scrollBody();
			// Quien lee mensajes de más arriba se queda donde está.
			if (
				body &&
				body.scrollHeight - body.scrollTop - body.clientHeight < NEAR_BOTTOM_PX
			) {
				scrollAction.current = { kind: 'bottom' };
			}
			if (!mergeLatest(messages, data.messages)) setHasMore(data.hasMore);
			setMessages(prev => mergeLatest(prev, data.messages) ?? data.messages);
			setError(null);
		} catch (err) {
			if (openedRef.current === opened) setError(gemaErrorMessage(err));
		}
	};
	useAutoRefresh(refresh, REFRESH_MS, !!conversation);

	const loadOlder = async () => {
		if (!conversation || messages.length === 0) return;
		setIsLoadingMore(true);
		try {
			const data = await gemaServices.getMessages(
				conversation.botPhoneNumberId,
				conversation.phoneNumber,
				messages[0].createdDate
			);
			scrollAction.current = {
				kind: 'keep',
				prevHeight: scrollBody()?.scrollHeight ?? 0
			};
			setMessages(prev => [...data.messages, ...prev]);
			setHasMore(data.hasMore);
		} catch (err) {
			setError(gemaErrorMessage(err));
		} finally {
			setIsLoadingMore(false);
		}
	};

	const title = conversation
		? `${conversation.customerName ?? 'Sin registrar'} · +${conversation.phoneNumber}`
		: '';

	return (
		<Drawer
			title={title}
			open={!!conversation}
			onClose={onClose}
			width={isMobile ? '100%' : 560}
			destroyOnClose
		>
			{error ? (
				<Alert
					type='error'
					message={error}
					showIcon
					style={{ marginBottom: 12 }}
				/>
			) : null}
			{isLoading ? (
				<div className='flex justify-center py-10'>
					<Spin />
				</div>
			) : messages.length === 0 && !error ? (
				<Empty description='Sin mensajes' />
			) : (
				<div className='flex flex-col gap-3'>
					{hasMore ? (
						<div className='flex justify-center'>
							<Button size='small' onClick={loadOlder} loading={isLoadingMore}>
								Ver mensajes anteriores
							</Button>
						</div>
					) : null}
					{messages.map(m => {
						const bubble = BUBBLE[senderOf(m)];
						const note = m.intent ? INTENT_NOTE[m.intent] : undefined;
						return (
							<div key={m.id} className={`flex ${bubble.side}`}>
								<div
									className={`max-w-[80%] rounded-lg px-3 py-2 ${bubble.color}`}
								>
									<div className='mb-1'>
										{bubble.tag ? (
											<Tag
												color={bubble.tag}
												bordered={false}
												style={{ marginInlineEnd: 0, fontWeight: 600 }}
											>
												{bubble.label}
											</Tag>
										) : (
											<span className='text-xs font-semibold text-gray-600'>
												{bubble.label}
											</span>
										)}
									</div>
									<div className='whitespace-pre-wrap break-words'>
										{renderWhatsAppText(m.text)}
									</div>
									<div className='text-[11px] text-gray-500 text-right'>
										{note ? `${note} · ` : ''}
										{dayjs(m.createdDate).format('DD/MM/YYYY HH:mm')}
									</div>
								</div>
							</div>
						);
					})}
					<div ref={bottomRef} />
				</div>
			)}
		</Drawer>
	);
};

export default ConversationChat;
