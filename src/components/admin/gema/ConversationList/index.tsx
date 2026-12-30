'use client';
import { Table, TableColumnsType, Tag, Tooltip } from 'antd';
import dayjs from 'dayjs';
import { ConversationSummary, MessageSource, STATE_META } from '../types';

const SOURCE_LABEL: Record<NonNullable<MessageSource>, string> = {
	customer: 'Cliente',
	ai: 'Gema',
	human: 'Vendedor'
};

/** Quita los `*` de la negrita de WhatsApp: en una línea truncada estorban. */
const plainText = (text: string) => text.replace(/\*([^*\n]+)\*/g, '$1');

/** "hace 25 min", "hace 3 h", "hace 2 días". */
const timeAgo = (date: string) => {
	const minutes = Math.max(0, dayjs().diff(date, 'minute'));
	if (minutes < 1) return 'hace un momento';
	if (minutes < 60) return `hace ${minutes} min`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `hace ${hours} h`;
	const days = Math.floor(hours / 24);
	return `hace ${days} ${days === 1 ? 'día' : 'días'}`;
};

interface ConversationListProps {
	conversations: ConversationSummary[];
	total: number;
	page: number;
	pageSize: number;
	isLoading: boolean;
	onPageChange: (page: number, pageSize: number) => void;
	onOpen: (conversation: ConversationSummary) => void;
}

const ConversationList = ({
	conversations,
	total,
	page,
	pageSize,
	isLoading,
	onPageChange,
	onOpen
}: ConversationListProps) => {
	const columns: TableColumnsType<ConversationSummary> = [
		{
			title: 'Cliente',
			key: 'customer',
			render: (_, c) => (
				<div className='flex flex-col'>
					<span className='font-medium'>
						{c.customerName ?? 'Sin registrar'}
					</span>
					<span className='text-gray-500 text-xs'>+{c.phoneNumber}</span>
				</div>
			)
		},
		{
			title: 'Línea',
			dataIndex: 'lineIsoCode',
			width: 90,
			render: (iso: ConversationSummary['lineIsoCode']) =>
				iso === 'CO' ? 'Colombia' : iso === 'EC' ? 'Ecuador' : '—'
		},
		{
			title: 'Último mensaje',
			key: 'last',
			render: (_, c) => (
				<Tooltip title={plainText(c.lastMessageText)}>
					<div className='max-w-[340px] truncate'>
						{c.lastMessageSource ? (
							<span className='text-gray-500'>
								{SOURCE_LABEL[c.lastMessageSource]}:{' '}
							</span>
						) : null}
						{plainText(c.lastMessageText)}
					</div>
				</Tooltip>
			)
		},
		{
			title: 'Fecha',
			dataIndex: 'lastMessageAt',
			width: 150,
			render: (date: string) => dayjs(date).format('DD/MM/YYYY HH:mm')
		},
		{
			title: 'Mensajes',
			key: 'counts',
			width: 230,
			render: (_, c) => (
				<span className='text-xs text-gray-600'>
					Cliente {c.customerCount} · Gema {c.aiCount} · Vendedor {c.humanCount}
					{c.documentCount > 0 ? ` · Documentos ${c.documentCount}` : ''}
				</span>
			)
		},
		{
			title: 'Estado',
			key: 'state',
			width: 180,
			render: (_, c) => {
				const meta = STATE_META[c.state];
				// Un estado que esta versión del panel no conoce
				if (!meta) return null;
				return (
					<div className='flex flex-col items-start gap-0.5'>
						<Tag color={meta.tagColor}>{meta.label}</Tag>
						{c.waitingSince ? (
							<span className='text-xs text-gray-500'>
								{timeAgo(c.waitingSince)}
							</span>
						) : null}
					</div>
				);
			}
		}
	];

	return (
		<Table
			rowKey={c => `${c.botPhoneNumberId}:${c.phoneNumber}`}
			columns={columns}
			dataSource={conversations}
			loading={isLoading}
			size='middle'
			scroll={{ x: 960 }}
			onRow={c => ({ onClick: () => onOpen(c), className: 'cursor-pointer' })}
			pagination={{
				current: page,
				pageSize,
				total,
				showSizeChanger: true,
				pageSizeOptions: [20, 50, 100],
				showTotal: t => `${t} conversaciones`,
				onChange: onPageChange
			}}
		/>
	);
};

export default ConversationList;
